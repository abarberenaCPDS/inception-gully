const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const labels=['Baseline','A · Quiet rooftop','B · Night court']
const branches={dash:replay(true),hold:replay(false)}
const views=labels.map((name,i)=>{
 const el=document.createElement('canvas')
 el.width=1800;el.height=990
 const cell=document.createElement('section')
 cell.innerHTML='<label class="shot">'+name+'</label><canvas width="900" height="495"></canvas><canvas class="cut" width="900" height="510"></canvas>'
 $('#gallery').append(cell)
 return {el,thumb:$$('.option canvas')[i],full:cell.querySelector('canvas'),detail:cell.querySelector('.cut')}
})
// Detail stays in the same location across styles and both input branches.
const focusArea=[54,185,990,561]
let selected=1,route='dash',compareAll=false,zoom=false,at=0,rate=1,playing=false,lastUpdate=0
function copyFrame(from,to,region=null){
 const ctx=to.getContext('2d')
 ctx.imageSmoothingEnabled=!region
 ctx.drawImage(from,...(region||[0,0,from.width,from.height]),0,0,to.width,to.height)
}
function press(el,value){el.setAttribute('aria-pressed',String(value))}
function showFrame(){
 const f=Math.min(duration,Math.floor(at))
 const g=branches[route][f]
 views.forEach(({el,thumb,full,detail},i)=>{
  drawVersion(el,g,i)
  if(compareAll){copyFrame(el,full);copyFrame(el,detail,focusArea)}
  else{
   copyFrame(el,thumb)
   if(i===selected)copyFrame(el,$('#main'),zoom?[54,185,1000,550]:null)
  }
 })
 $('#scrub').value=f;$('#scrub').style.setProperty('--at',100*f/duration+'%')
 $('#elapsed').textContent=(f/60).toFixed(2)
 for(const el of $$('[data-frame]'))press(el,!playing&&Number(el.dataset.frame)===f)
}
function play(on){
 playing=on;lastUpdate=performance.now()
 press($('#toggle'),on);$('#toggle').setAttribute('aria-label',on?'Pause':'Play')
}
function seek(frame){play(false);at=clamp(frame,0,duration);showFrame()}
function layout(all){
 compareAll=all; document.body.classList.toggle('all',all)
 $('#main').hidden=all;$('#gallery').hidden=!all
 $('#compare').textContent=all?'Single view ↙':'Compare all ↗'
 press($('#compare'),all);showFrame()
}
function choose(i){
 selected=i
 for(const el of $$('[data-view]'))press(el,+el.dataset.view===i)
 $('#main').setAttribute('aria-label',labels[i]+', five-second rally')
 layout(false)
}
function setRoute(name){
 route=name
 for(const el of $$('[data-route]'))press(el,el.dataset.route===route)
 $('#action').textContent=route==='dash'?'Dash':'Hold'
 showFrame()
}
function setupUI(){
 $('#toggle').onclick=()=>{play(!playing);showFrame()}
 $('#scrub').oninput=e=>seek(+e.target.value)
 $('#crop').onclick=()=>{zoom=!zoom;press($('#crop'),zoom);$('#crop span').textContent=zoom?'Full court':'Detail';showFrame()}
 $('#compare').onclick=()=>layout(!compareAll)
 for(const el of $$('[data-view]'))el.onclick=()=>choose(+el.dataset.view)
 for(const el of $$('[data-speed]'))el.onclick=()=>{
  rate=+el.dataset.speed
  for(const b of $$('[data-speed]'))press(b,b===el)
 }
 for(const el of $$('[data-route]'))el.onclick=()=>setRoute(el.dataset.route)
 for(const el of $$('[data-frame]')){
  el.onclick=()=>seek(+el.dataset.frame)
  const mark=document.createElement('i')
  mark.style.left=(100*el.dataset.frame/duration)+'%';$('.track').append(mark)
 }
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  if(e.code==='Space'&&!(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))){
   e.preventDefault();play(!playing);showFrame()
  }else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
   e.preventDefault();seek(Math.floor(at)+(e.code==='ArrowLeft'?-1:1))
  }else if(['1','2','3'].includes(e.key))choose(+e.key-1)
 })
}
function animate(t){
 if(playing){
  const prev=Math.floor(at)
  at=(at+clamp(t-lastUpdate,0,100)*.06*rate)%duration
  if(Math.floor(at)!==prev)showFrame()
 }
 lastUpdate=t;requestAnimationFrame(animate)
}
await Promise.all([document.fonts.load('24px Display'),document.fonts.load('16px Barlow'),document.fonts.load('700 16px Barlow')])
setupUI()
if(matchMedia('(prefers-reduced-motion: reduce)').matches)seek(151)
else {play(true);showFrame()}
requestAnimationFrame(animate)
