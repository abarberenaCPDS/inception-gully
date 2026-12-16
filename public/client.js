import {make,tick,move,cooldown,heroes,rules,bounds,paint,clamp,points,sides} from './game.js'
import {render,portrait} from './art.js'
const $=s=>document.querySelector(s)
const court=$('#court'),menu=$('dialog'),online=/^#(host|join)=/.test(location.hash)&&location.protocol!=='file:'
let mode='duo',rule='time',chosen=0,g,me=0,room,socket,playing=false,ended=false,wait=0,paused=false
let keys=new Set(),touch={x:0,y:0},pin=-1,jump=false,tap=false,fire=false,frameTime=0,balance=0
const tell=msg=>{$('#note').textContent=msg;$('#note').hidden=!msg}
function send(m){if(socket?.readyState===1)socket.send(JSON.stringify(m))}
const buttons=heroes.map(h=>{
 const b=document.createElement('button')
 b.className='hero';b.append(portrait(h.id),h.name)
 b.setAttribute('aria-label',h.name)
 b.onclick=()=>{if(online)send({t:'pick',id:h.id});else{chosen=h.id;setup()}}
 $('#roster').append(b);return b
})
function lineup(){
 const ids=[null,null,null,null]
 if(room)room.members.forEach((w,i)=>{if(w)ids[i]=w.id})
 ids[me]=chosen
 return ids.map(id=>{
  if(id!==null)return id
  const next=[2,4,1,0,5,7,6,3].find(j=>!ids.includes(j))
  ids[ids.indexOf(null)]=next
  return next
 })
}
function setup(){
 const h=heroes[chosen]
 for(const b of document.querySelectorAll('.seg button')){
   const active=b.dataset.mode===mode||b.dataset.rule===rule
   b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)
   b.disabled=online&&me!==0
 }
 buttons.forEach((b,i)=>{
   b.classList.toggle('active',i===chosen);b.setAttribute('aria-pressed',i===chosen)
   b.disabled=!!room?.members.some((w,n)=>n!==me&&w?.id===i)
 })
 $('#name').textContent=h.name;$('#skill').textContent=h.move
 $('#power').textContent=h.power;$('#counter').textContent='Counter • '+h.counter
 $('#target').textContent=(mode==='duo'?'Share a half. ':'Defend your quarter. ')+(rule==='time'?'Three hits send a rival out for one point. Most points wins.':'Three hits and you’re out. No returns. Last '+(mode==='duo'?'team':'hero')+' wins.')
 $('#picktext').textContent=buttons.filter(b=>!b.disabled).length+' available'
 if(room){
  const host=me===0
  $('#lobby').hidden=false;$('#copy').hidden=!host
  $('#rotate').hidden=!host||mode!=='duo';$('#rotate').disabled=room.members.includes(null)
  $('#invite').hidden=true;$('#copy').textContent=room.invite?(room.local?'Copy local test link':'Copy team invite'):'Waiting for tunnel…'
  $('#copy').disabled=!room.invite
  $('#badge').textContent=(room.local?'LOCAL TEST':'LIVE ROOM')+' / '+room.members.filter(Boolean).length+' OF 4'
  $('#players').replaceChildren()
  room.members.forEach((m,i)=>{
    const d=document.createElement('div')
    d.textContent=(mode==='duo'?sides[Math.floor(i/2)]:'P'+(i+1))+' · '+(m?heroes[m.id].name+(me===i?' (you)':'')+' · '+(i===0?'Host':m.ready?'Ready':'Picking'):'Open')
    if(i===me)d.style.fontWeight=700
    $('#players').append(d)
  })
  const ok=room.members.every((m,i)=>m&&(i===0||m.ready))
  $('#go').disabled=host&&!ok
  $('#go').textContent=host?(ok?'Start match':'Waiting for players'):room.members[me].ready?'Cancel ready':'Ready up'
 }
 g=make(mode,rule,lineup())
 // A frozen rally previews the selected court. A new game starts at 0–0.
 g.shots=[{x:528,y:247,o:0,r:13,a:-.08,id:g.p[0].id,age:1},{x:726,y:470,o:3,r:16,a:3.07,id:g.p[3].id,age:1}]
 render(court,g,me,true)
}
for(const b of document.querySelectorAll('.seg button'))b.onclick=()=>{
 const m=b.dataset.mode||mode,r=b.dataset.rule||rule
 if(online)send({t:'options',mode:m,rule:r})
 else{mode=m;rule=r;setup()}
}
$('#rotate').onclick=()=>send({t:'options',mode,rule,rotate:true})
$('#copy').onclick=async()=>{
 const n=$('#invite');n.hidden=false
 try{await navigator.clipboard.writeText(room.invite);n.textContent=room.local?'Copied. Works on this computer only.':'Copied. Anyone with this link can take an open seat.'}
 catch{n.textContent=room.invite}
}
function wipe(){
 keys.clear();fire=tap=jump=false;touch={x:0,y:0};$('#thumb').style.transform=''
}
function view(on){
 wipe();playing=on;ended=paused=false;pin=-1;balance=0
 document.body.classList.toggle('playing',on)
 for(const id of ['help','choose','panel','tips'])$('#'+id).hidden=on
 $('#controls').hidden=$('#leave').hidden=!on
 $('.message').hidden=$('#out').hidden=true
 $('#leave').textContent=online?(me===0?'End round':'Leave room'):'Exit'
 tell('');window.scrollTo(0,0)
}
function begin(){
 view(true);g=make(mode,rule,lineup());wait=1250
 court.focus({preventScroll:true});frameTime=performance.now()
}
function back(){
 if(online){
  if(me===0)send({t:'back'})
  else{location.hash='';location.reload()}
 }else{view(false);setup()}
}
$('#help').onclick=()=>menu.showModal()
$('#close').onclick=()=>menu.close()
$('#leave').onclick=$('#reset').onclick=back
$('#replay').onclick=()=>{if(paused){paused=false;$('.message').hidden=true;frameTime=performance.now()}else begin()}
$('#go').onclick=()=>online?send({t:me===0?'start':'ready'}):begin()
function end(){
 if(ended)return
 ended=true;wipe()
 const teamName=g.winner===-1?'Draw':mode==='duo'?sides[g.winner]+' wins':heroes[g.p[g.winner].id].name+' wins'
 $('#headline').textContent=teamName
 $('#summary').textContent=rule==='time'?(mode==='duo'?('Tide '+points(g,0)+'  /  '+points(g,1)+' Blaze'):g.p.map(p=>heroes[p.id].name+' '+p.score).join(' · ')):'Last standing · '+Math.ceil(g.time)+' seconds'
 $('#out').hidden=true;$('.message').hidden=false;$('#replay').hidden=online
 $('#reset').hidden=online&&me!==0;$('#replay').textContent='Rematch'
 $('#reset').textContent=online?'Return to room':'Change setup'
 if(online&&me!==0)$('#summary').textContent+=' · Waiting for host'
}
function pause(){
 if(!playing||ended||online)return
 if(paused){$('#replay').click();return}
 paused=true;wipe();$('#headline').textContent='Paused';$('#summary').textContent='Take a breather.'
 $('#replay').textContent='Resume';$('.message').hidden=false
}
window.addEventListener('blur',()=>{wipe();if(!online&&playing&&!ended&&!paused)pause()})
window.addEventListener('keydown',e=>{
 if(!playing||ended)return
 if(e.code==='Escape'&&!e.repeat)pause()
 if(paused||!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space'].includes(e.code))return
 e.preventDefault();keys.add(e.code)
 if(!e.repeat&&e.code.startsWith('Shift'))jump=true
 if(!e.repeat&&e.code==='Space')tap=true
})
window.addEventListener('keyup',e=>keys.delete(e.code))
const held=(...a)=>a.some(k=>keys.has(k))?1:0
function input(){
 return {x:clamp(touch.x+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),-1,1),
 y:clamp(touch.y+held('KeyS','ArrowDown')-held('KeyW','ArrowUp'),-1,1),
 fire:fire||tap||keys.has('Space'),tap,dash:jump,pin}
}
for(const id of ['fire','dash','stick']){
 const el=$('#'+id)
 function steer(e){
   const r=el.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,k=Math.max(25,Math.hypot(x,y))
   touch={x:x/k,y:y/k}
   $('#thumb').style.transform='translate('+touch.x*25+'px,'+touch.y*25+'px)'
 }
 el.onpointerdown=e=>{
   e.preventDefault();el.setPointerCapture(e.pointerId)
   if(id==='fire')fire=tap=true
   if(id==='dash')jump=true
   if(id==='stick')steer(e)
 }
 el.onpointermove=e=>{if(id==='stick'&&el.hasPointerCapture(e.pointerId))steer(e)}
 el.onlostpointercapture=()=>{if(id==='fire')fire=false;if(id==='stick'){touch={x:0,y:0};$('#thumb').style.transform=''}}
 el.oncontextmenu=e=>e.preventDefault()
}
court.onpointerdown=e=>{
 if(!playing||paused||ended)return
 const r=court.getBoundingClientRect(),x=(e.clientX-r.x)*1200/r.width,y=(e.clientY-r.y)*660/r.height
 const d=p=>Math.hypot(x-p.x,y-p.y)
 const q=g.p.filter(p=>p.team!==g.p[me].team&&!p.out&&d(p)<85).sort((a,b)=>d(a)-d(b))[0]
 pin=q&&pin!==q.i?q.i:-1
}
let prevSend=0,lastPayload='',history=[],serial=0,ack=0,since=0,pingTime=0
function predicted(t){
 const p=g.p[me]
 if(wait>0||p.out||g.winner!==null)return g
 const copy={...p}
 // Reapply only movement the latest snapshot has not accounted for.
 const index=history.findIndex(h=>h.seq===ack)
 if(index>0)history.splice(0,index)
 for(let i=0;i<history.length;i++){
   const h=history[i]
   const duration=Math.max(0,((history[i+1]?.at??t)-h.at)/1000-(ack===h.seq?since:0))
   if(duration>0)move(g,copy,{...h,dash:h.seq!==ack&&h.dash},Math.min(.16,duration),true)
 }
 return {...g,p:g.p.map(q=>q===p?copy:q)}
}
function draw(t){
 requestAnimationFrame(draw)
 if(!playing||paused||ended)return
 const dt=Math.max(0,Math.min(.1,(t-frameTime)/1000));frameTime=t
 if(online){
   const m={t:'input',...input()},v=JSON.stringify(m)
   if(t-prevSend>=80||v!==lastPayload||m.dash||m.tap){
     m.seq=++serial;send(m);prevSend=t;lastPayload=v
     if(!wait){history.push({...m,at:t});if(history.length>30)history.shift()}
   }
   if(t-pingTime>1500){pingTime=t;send({t:'ping',at:t})}
   tap=jump=false
 }else if(wait>0)wait-=dt*1000
 else{
   balance+=dt
   while(balance>=1/60){tick(g,[input()]);tap=jump=false;balance-=1/60}
 }
 const p=g.p[me]
 render(court,online?predicted(t):g,me)
 $('#out').hidden=!(p.out||wait>0)
 $('#out').textContent=wait>0?'Ready · '+Math.ceil(wait/1000):p.out<0?'Out · Watching the round':'Back in '+Math.ceil(p.out)
 $('#dash').style.setProperty('--cd',p.dash/rules.dashCooldown*100+'%')
 $('#fire').style.setProperty('--cd',p.cd/cooldown[p.id]*100+'%')
 $('#status').textContent=p.out?'':p.dash?'Dash '+p.dash.toFixed(1)+'s':'Dash ready'
 if(g.winner!==null)end()
}
if(online){
 $('#go').disabled=true;tell('Joining the room…')
 socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/game')
 socket.onopen=()=>send({t:'join',key:location.hash.split('=')[1]})
 socket.onmessage=e=>{
  const m=JSON.parse(e.data)
  if(m.t==='lobby'){
    if(playing)view(false)
    room=m;me=m.i;mode=m.mode;rule=m.rule;chosen=m.members[me].id;tell(m.message);setup()
  }
  if(m.t==='start'){history=[];ack=since=0;view(true);g=m.g;wait=2500;frameTime=performance.now()}
  if(m.t==='pong')$('#badge').textContent='ROOM  /  '+Math.max(0,Math.round(performance.now()-m.at))+' ms'
  if(m.t==='frame'){g=m.g;wait=m.wait;ack=m.ack;since=m.since}
 }
 socket.onclose=e=>{
  view(false);$('#go').disabled=true;$('#go').textContent='Offline'
  tell((e.reason||'Room disconnected.')+' Reload to rejoin, or ')
  const a=document.createElement('a');a.href='/';a.textContent='start practice';$('#note').append(a)
 }
}
setup()
document.fonts.ready.then(()=>{if(!playing)setup()})
requestAnimationFrame(draw)

