const {rate,families,groups,cues,render}=stormAudio
const $=id=>document.getElementById(id)
const key='gully-storm.sfx.1'
const picks={}
const sounds=new Map()
const letters='ABC'
const descriptions=['Wood, air and drums','Bright retro pulses','FM tones and delay']
const paths={
  star:'M12 2l3.1 6.4 7.1 1-5.1 5 .9 7-6-3.3-6.2 3.3 1.1-7-5-5 7-1Z',
  play:'M6 4L20 12 6 20Z',stop:'M5 5H19V19H5Z',
  compare:'M3 5l9 7-9 7zM13 5l9 7-9 7z',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6l-6 6',
  close:'M5 5l14 14M19 5 5 19'
}
function icon(name){
  const fill=['play','stop'].includes(name)?'currentColor':'none'
  return '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="'+fill+'"><path d="'+paths[name]+'"/></svg>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
function temporary(){
  $('storage').textContent='Storage unavailable. Export your picks before leaving.'
}
try{
  const saved=JSON.parse(localStorage.getItem(key)||'{}')
  for(const [id] of cues)if([0,1,2].includes(saved[id]))picks[id]=saved[id]
}catch{temporary()}

let context,master,source,animation,sequence=0,muted=false
function volume(){
  const level=muted?0:Number($('volume').value)
  $('level').value=level+'%'
  $('mute').innerHTML=icon(level?'sound':'mute')
  $('mute').ariaLabel=level?'Mute':'Unmute'
  if(master)master.gain.setTargetAtTime(level/100,context.currentTime,.008)
}
$('volume').oninput=()=>{muted=false;volume()}
$('mute').onclick=()=>{
  if(Number($('volume').value)===0){$('volume').value=40;muted=false}
  else muted=!muted
  volume()
}
volume()
function stop(){
  sequence++
  if(source){
    source.onended=null
    source.stop()
    source=null
  }
  cancelAnimationFrame(animation)
  for(const el of document.querySelectorAll('.playing')){
    el.classList.remove('playing')
    el.querySelector('.disc').innerHTML=icon('play')
  }
  $('stop').disabled=true
}
$('stop').onclick=stop
document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
async function play(id,styles){
  stop()
  const token=sequence
  $('notice').textContent=''
  $('stop').disabled=false
  try{
    if(!context){
      context=new (window.AudioContext||window.webkitAudioContext)()
      master=context.createGain()
      master.connect(context.destination)
      volume()
    }
    if(context.state!=='running')await context.resume()
    if(token!==sequence)return
    const parts=styles.map(n=>sounds.get(id+n))
    const gap=Math.round(.32*rate)
    const size=parts.reduce((sum,part)=>sum+part.length+gap,0)-gap
    const buffer=context.createBuffer(1,size,rate)
    let offset=0
    const spans=parts.map((pcm,i)=>{
      buffer.copyToChannel(pcm,0,offset)
      const start=offset/rate
      offset+=pcm.length+gap
      return {start,duration:pcm.length/rate,el:$(id+styles[i])}
    })
    source=context.createBufferSource()
    source.buffer=buffer
    source.connect(master)
    source.onended=()=>{if(token===sequence)stop()}
    const at=context.currentTime+.012
    source.start(at)
    function draw(){
      for(const {start,duration,el} of spans){
        const progress=(context.currentTime-at-start)/duration
        const playing=progress>=0&&progress<1
        if(playing!==el.classList.contains('playing')){
          el.classList.toggle('playing',playing)
          el.querySelector('.disc').innerHTML=icon(playing?'stop':'play')
        }
        if(playing)el.style.setProperty('--pos',progress*100+'%')
      }
      animation=requestAnimationFrame(draw)
    }
    draw()
  }catch{
    stop()
    $('notice').textContent='Playback failed. Enable sound in your browser and try again.'
  }
}

function waveform(pcm){
  let d=''
  for(let i=0;i<54;i++){
    let peak=0
    for(let j=Math.floor(i*pcm.length/54);j<(i+1)*pcm.length/54;j++)peak=Math.max(peak,Math.abs(pcm[j]))
    const h=Math.max(.8,Math.sqrt(peak)*18)
    d+='M'+(i*3+1)+' '+(17-h)+'v'+2*h
  }
  return '<svg aria-hidden="true" viewBox="0 0 162 34" preserveAspectRatio="none"><path stroke="currentColor" stroke-width="1.9" d="'+d+'"/></svg>'
}
function refresh(){
  $('total').textContent=Object.keys(picks).length
  for(const el of document.querySelectorAll('.star')){
    el.setAttribute('aria-pressed',String(picks[el.dataset.id]===Number(el.dataset.style)))
  }
}
function clip([id,name],n){
  const k=id+n
  if(!sounds.has(k))sounds.set(k,render(id,n))
  const pcm=sounds.get(k)
  const time='<span class="time">'+(pcm.length/rate).toFixed(2)+'s</span>'
  const el=document.createElement('div')
  el.className='clip '+'abc'[n]
  el.id=k
  const label=name+', '+families[n]
  el.innerHTML='<button class="play" aria-label="Play '+label+'"><span class="disc">'+icon('play')+
    '</span><span class="mobile">'+families[n]+'</span><span class="trace">'+waveform(pcm)+
    '<span class="meta">'+time+'</span></span>'+time+'</button>'+
    '<button class="star" data-id="'+id+'" data-style="'+n+'" aria-label="Pick '+label+'">'+icon('star')+'</button>'
  el.querySelector('.play').onclick=()=>el.classList.contains('playing')?stop():play(id,[n])
  el.querySelector('.star').onclick=()=>{
    if(picks[id]===n)delete picks[id]
    else picks[id]=n
    try{localStorage.setItem(key,JSON.stringify(picks))}catch{temporary()}
    refresh()
  }
  return el
}
function show(group){
  stop()
  for(const button of $('tabs').children)button.setAttribute('aria-pressed',String(button.textContent===group))
  $('columns').innerHTML='<div class="num">'+groups[group].length+' CUES</div>'+families.map((f,n)=>
    '<div class="head '+'abc'[n]+'"><span class="letter">'+letters[n]+'</span><div>'+f+'<small>'+descriptions[n]+'</small></div></div>').join('')
  $('rows').replaceChildren()
  for(const cue of groups[group]){
    const [id,name,hint]=cue
    const row=document.createElement('div')
    row.className='row'
    row.innerHTML='<div class="label"><div><strong>'+name+'</strong><small>'+hint+'</small></div>'+
      '<button class="compare" aria-label="Compare '+name+'" title="Play all three takes">'+icon('compare')+'A/B/C</button></div>'
    row.querySelector('button').onclick=()=>play(id,[0,1,2])
    row.append(...families.map((_,n)=>clip(cue,n)))
    $('rows').append(row)
  }
  refresh()
}
for(const group of Object.keys(groups)){
  const button=document.createElement('button')
  button.textContent=group
  button.onclick=()=>{
    show(group)
    if(window.scrollY>$('columns').offsetTop-$('tabs').offsetHeight)document.querySelector('.tools').parentElement.scrollIntoView()
  }
  $('tabs').append(button)
}
show('Combat')
$('review').onclick=()=>{
  stop()
  const count=Object.keys(picks).length
  $('summary').textContent=count+' of '+cues.length+' chosen. '+(count?'Send your picks back in chat.':'Star a take to save it here.')
  $('feedback').textContent=''
  const lines=['Gully Storm SFX v1.4.1']
  for(const [id,name] of cues)if(id in picks)lines.push(name+' · '+letters[picks[id]]+' / '+families[picks[id]])
  $('choices').value=count?lines.join('\n'):''
  $('copy').disabled=$('save').disabled=!count
  $('picks').showModal()
}
$('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('choices').value)
    $('feedback').textContent='Copied to clipboard.'
  }catch{
    $('choices').select()
    $('feedback').textContent='Use your device’s Copy command.'
  }
}
$('save').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([$('choices').value],{type:'text/plain;charset=utf-8'}))
  a.download='gully-storm-sfx-v1.4.1.txt'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
