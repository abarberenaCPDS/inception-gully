import {summarize} from './stats.js'
const $=id=>document.getElementById(id)
const progress=document.querySelector('progress')
let active=false
function region(name,url){
  const socket=new WebSocket(url)
  const box=document.createElement('article')
  $('results').append(box)
  const sent=new Map(),received=new Map()
  let state='Connecting',count=0
  socket.onopen=()=>{state='Connected'}
  socket.onclose=()=>{state='Disconnected'}
  socket.onerror=()=>{state='Unavailable'}
  socket.onmessage=e=>{
    const n=Number(e.data)
    if(sent.has(n)&&!received.has(n))received.set(n,performance.now()-sent.get(n))
  }
  function display(final=false){
    const samples=Array.from({length:count},(_,i)=>received.get(i)).filter(Number.isFinite)
    const {median,p95,jitter,unanswered}=summarize(samples,count)
    const ms=x=>x==null?'N/A':x+' ms'
    const metrics={'Median':ms(median),'P95':ms(p95),'Jitter':ms(jitter),'Unanswered':unanswered+'/'+count}
    const points=samples.map((x,i)=>i*10+','+(54-52*x/Math.max(100,...samples))).join(' ')
    const label=final&&state==='Connected'?(count===80&&samples.length===80?'Complete':'Partial'):state
    box.innerHTML='<h2></h2>'+Object.entries(metrics).map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+
      '<svg viewBox="0 0 800 56" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#9ee9da" stroke-width="3" points="'+points+'"/></svg>'
    box.querySelector('h2').textContent=name+' · '+label
    return name+' ('+label+') '+Object.entries(metrics).map(([k,v])=>k+' '+v).join(', ')
  }
  return {
    connecting:()=>socket.readyState===WebSocket.CONNECTING,
    sample(){
      if(socket.readyState===WebSocket.OPEN){
        sent.set(count,performance.now())
        socket.send(String(count++))
      }
      display()
    },
    finish(){
      const line=display(true)
      socket.close()
      return line
    }
  }
}
$('start').onclick=async()=>{
  if(active)return
  active=true
  for(const id of ['start','place','call'])$(id).disabled=true
  $('export').hidden=true
  $('results').replaceChildren()
  $('status').textContent='Connecting…'
  progress.value=0
  let hidden=document.hidden,frames=0
  const probes=[]
  const visibility=()=>{hidden ||= document.hidden}
  document.addEventListener('visibilitychange',visibility)
  try{
    const config=await (await fetch('regions.json',{signal:AbortSignal.timeout(10000)})).json()
    for(const [name,url] of Object.entries(config)){
      probes.push(region(name,url||location.origin.replace(/^http/,'ws')+'/probe'))
    }
    // Allow cold regional probes to wake up within the 30-second socket window.
    for(let i=0;i<24&&probes.some(p=>p.connecting());i++){
      $('status').textContent='Connecting to regions… '+Math.ceil((24-i)/4)+' s'
      await new Promise(resolve=>setTimeout(resolve,250))
    }
    const start=performance.now()
    function frame(){if(active){frames++;requestAnimationFrame(frame)}}
    frame()
    for(let i=0;i<80;i++){
      for(const probe of probes)probe.sample()
      progress.value=i+1
      $('status').textContent='Measuring · '+Math.ceil((80-i)/4)+' seconds left'
      await new Promise(resolve=>setTimeout(resolve,250))
    }
    await new Promise(resolve=>setTimeout(resolve,1200))
    const fps=Math.round(frames*1000/(performance.now()-start))
    const lines=probes.map(p=>p.finish())
    $('report').value=['Gully Storm · '+new Date().toISOString(),$('place').value+' · Teams '+($('call').checked?'on':'off'),
      innerWidth+'×'+innerHeight+' · Browser refresh '+fps+' fps',...lines,hidden?'Tab hidden during test. Retest required.':''].join('\n').trim()
    $('status').textContent=hidden?'Keep the tab visible and try again.':'Test finished. Share the report with your host.'
    $('export').hidden=false
    $('copy').textContent='Copy report'
  }catch{
    probes.forEach(p=>p.finish())
    $('status').textContent='Unable to start the test. Check your connection and retry.'
  }finally{
    active=false
    document.removeEventListener('visibilitychange',visibility)
    for(const id of ['start','place','call'])$(id).disabled=false
  }
}
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('report').value);$('copy').textContent='Copied'}
  catch{$('report').select();$('copy').textContent='Select Copy on your device'}
}
