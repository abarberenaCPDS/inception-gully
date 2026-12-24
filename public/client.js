import {nametag,fillHeroes} from './lineup.js'
import {smoothFrame,make,tick,move,cooldown,heroes,rules,paint,clamp,points,sides,cycleTarget,lock,settle,braceThreat,dashPhase,resultSeats} from './game.js'
import {radius} from './arena.js'
import {render,pickTarget,shieldColors} from './art.js'
import {gameAudio} from './audio.js'
const $=s=>document.querySelector(s)
const court=$('#court'),picker=$('#picker'),guide=$('#guide')
const manager=$('#roomManager')
let roomKey=location.hash||window.history.state?.roomKey||''
const online=!!document.querySelector('script[src="client.js"]')&&/^#(host|join|move)=/.test(roomKey)&&location.protocol!=='file:'
const movingSeat=()=>roomKey.startsWith('#move=')
let mode='duo',rule='time',g,me=0,room,socket,playing=false,ended=false,wait=0,paused=false
const shieldPointers=new Set()
let keys=new Set(),touch={x:0,y:0},pin=-1,braceTap=false,jump=false,tap=false,tapPin=-1,fire=false,frameTime=0,balance=0
const tell=msg=>{$('#note').textContent=msg;$('#note').hidden=!msg}
function send(m){if(socket?.readyState===1)socket.send(JSON.stringify(m))}
const practice=fillHeroes([0,null,null,null])
const audio=gameAudio()
const lineup=()=>online?(room?.members.map(m=>m?.id)??[null,null,null,null]):practice
let seat=0,choice=0
const weaknesses=['Long recovery after a throw.','Predictable curve near its target.','Slowest reload in the lineup.','The bank gives opponents time to dash.','Travels slowly at first.','Both sparks follow one path.','Initially slow and narrow.','A well-timed dash avoids the bolt.']
function el(tag,cls,label=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=label;return n
}
function face(id){
 const n=el('span','face')
 n.style.setProperty('--px',id%4*100/3+'%');n.style.setProperty('--py',Math.floor(id/4)*100+'%')
 n.setAttribute('aria-hidden','true')
 return n
}
function describe(){
 const h=heroes[choice],ids=lineup()
 $('#name').textContent=h.name+' · '+h.move
 $('#power').textContent=h.power;$('#counter').textContent=h.counter
 $('#weakness').textContent=weaknesses[choice]
 for(const b of $('#roster').children){
  const id=Number(b.dataset.hero)
  b.disabled=ids.some((v,i)=>v===id&&i!==seat&&!room?.members[i].bot)
  b.setAttribute('aria-pressed',id===choice)
  b.title=b.disabled?'Already in the lineup':heroes[id].name
 }
 $('#confirm').disabled=$('#roster').children[choice].disabled
 $('#confirm').textContent=$('#confirm').disabled?'Already selected':'Choose '+h.name
}
for(const h of heroes){
 const b=el('button','hero',h.name)
 b.prepend(face(h.id));b.dataset.hero=h.id;b.setAttribute('aria-label',h.name)
 b.onclick=()=>{choice=h.id;describe()}
 $('#roster').append(b)
}
function selectHero(i,role){
 seat=i;choice=lineup()[i]
 $('#pickTitle').textContent='Choose hero · '+role
 describe();picker.showModal()
}
$('#confirm').onclick=()=>{
 if(online)send({t:'pick',id:choice})
 else practice[seat]=choice
 picker.close();setup()
}
const nickname=$('#nickname')
const myName=()=>nametag(nickname.value)||'You'
$('#setup').classList.add('practice')
$('h1').textContent='Choose your hero'
try{nickname.value=localStorage.getItem('gully.nickname')||''}catch{}
function requireName(){
 const value=nametag(nickname.value)
 nickname.setCustomValidity(value?'':'Enter a nametag before playing.')
 if(!nickname.reportValidity())return false
 nickname.value=value
 try{localStorage.setItem('gully.nickname',value)}catch{}
 return true
}
nickname.oninput=()=>{
 nickname.setCustomValidity('')
 if($('#myName'))$('#myName').textContent=myName()
}
nickname.onkeydown=e=>{if(e.key==='Enter'&&!room)$('#go').click()}
function cards(){
 const deck=$('#cards')
 if(online&&!room){
  deck.replaceChildren()
  return
 }
 const ids=lineup(),order=[me,me^1,me^2,me^3]
 const duo=mode==='duo',grid=el('div','pool'),teams=el('div','teams')
 const roles=duo?['You','Partner','Rival 1','Rival 2']:['You','Rival 1','Rival 2','Rival 3']
 const color=i=>paint(mode,order[i])
 for(const h of heroes){
  const owner=order.indexOf(ids.indexOf(h.id)),b=el('button','portrait')
  b.setAttribute('aria-pressed',owner===0)
  b.append(face(h.id),el('span','caption',h.name))
  if(owner>=0){
   b.style.setProperty('--side',color(owner))
   b.append(el('span','flag',owner===0?'✓ You':roles[owner]))
  }
  b.disabled=online&&owner>0&&!room.members[order[owner]].bot
  b.title=owner>0?(online?'Chosen by ':'Swap with ')+roles[owner]:h.move+' · '+h.power
  b.onclick=()=>{
   if(online){send({t:'pick',id:h.id});return}
   if(owner>0)practice[owner]=practice[0]
   practice[0]=h.id
   cards()
   deck.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  grid.append(b)
 }
 for(const [i,index] of order.entries()){
  const id=ids[index],member=room?.members[index]
  if(i===0||i===(duo?2:1)){
   const label=el('h2','groupName',duo?(i?'Opponents · ':'Your team · ')+sides[index>>1]:(i?'Opponents':'Your player'))
   label.style.color=color(i)
   teams.append(label)
  }
  const b=el('button','slot'),text=el('span','slotText'),who=el('strong','',online?member?.bot?roles[i]:member?.name||'Open seat':i?roles[i]:myName())
  if(i===0)who.id='myName'
  b.style.setProperty('--side',color(i))
  text.append(who,el('span','',heroes[id]?.name||'Waiting'))
  if(member?.stats){
   const {wins,losses,draws,kos}=member.stats
   if(wins+losses+draws)text.append(el('small','',wins+'W '+losses+'L '+draws+'D · '+kos+' KO'))
  }
  b.disabled=online&&i!==0
  if(id!=null)b.append(face(id))
  else b.append(el('span','facePlaceholder'))
  b.append(text,el('span','kind',online?(!i?(me===0?'Host · You':'You'):member?.bot?'Bot':!member?'':index===0?'Host':member.ready?'Ready':'Picking'):i?'Bot':'You'))
  if(!b.disabled)b.append(el('span','edit','›'))
  b.onclick=()=>selectHero(i,roles[i])
  teams.append(b)
 }
 const left=el('div','selection'),detail=el('div','detail'),h=heroes[ids[me]]
 detail.setAttribute('aria-live','polite')
 const info=el('button','','Hero info')
 info.onclick=()=>selectHero(me,'You')
 detail.append(el('strong','',h.move),el('span','',h.power),info)
 if(!online){
  const shuffle=el('button','','Shuffle bots')
  shuffle.id='shuffle'
  shuffle.onclick=()=>{
   const previous=practice.join()
   const next=fillHeroes([practice[0],null,null,null])
   if(next.join()===previous)next.push(next.splice(1,1)[0])
   practice.splice(0,4,...next)
   cards()
   $('#shuffle').focus({preventScroll:true})
  }
  teams.append(shuffle)
 }
 left.append(grid,detail)
 deck.replaceChildren(left,teams)
}
function setup(){
 for(const b of document.querySelectorAll('.seg button')){
  b.setAttribute('aria-pressed',b.dataset.mode===mode||b.dataset.rule===rule)
  b.disabled=online&&(!room||me!==0)
 }
 $('#objective').textContent=rule==='time'?'Knock rivals off the rim to score and gain ground.':'Hold your ground. Last '+(mode==='duo'?'team':'hero')+' standing wins.'
 cards()
 if(picker.open)describe()
 if(!room)return
 const host=me===0
 $('#lobby').hidden=!host
 $('#qr').hidden=room.local
 $('#qr').disabled=!room.invite||room.locked
 if(manager.open)showGuests()
 $('#rotate').hidden=mode!=='duo';$('#rotate').disabled=room.members.filter(m=>!m.bot).length<2
 $('#invite').hidden=true;$('#copy').textContent=room.invite?(room.local?'Copy local test link':'Copy team invite'):'Waiting for tunnel…'
 $('#copy').disabled=!room.invite||room.locked
 $('#badge').textContent=(room.locked?'Locked':room.local?'Local test':'Live room')+' · '+room.members.filter(m=>!m.bot).length+' / 4'
 const ok=room.members.filter(m=>!m.bot).length>=2&&room.members.every((m,i)=>m.bot||i===0||m.ready)
 $('#go').disabled=host&&!ok
 $('#goLabel').textContent=host?(ok?'Start match':'Waiting for players'):room.members[me].ready?'Cancel ready':'Ready up'
 if(host&&ok&&room.members.some(m=>m.bot&&m.member))tell('Starting now releases disconnected seats to bots.')
}
for(const b of document.querySelectorAll('.seg button'))b.onclick=()=>{
 const m=b.dataset.mode||mode,r=b.dataset.rule||rule
 if(online)send({t:'options',mode:m,rule:r})
 else{mode=m;rule=r;setup()}
}
$('#rotate').onclick=()=>send({t:'options',mode,rule,rotate:true})
$('#qr').onclick=()=>send({t:'qr'})
let pass,passTimer
function clearPass(){
 clearInterval(passTimer)
 pass=null
 $('#privatePass').hidden=$('#manualPass').hidden=true
 $('#manualPass').value=''
 $('#copyPass').textContent='Copy private link'
}
function showPass(m){
 const player=room.members.find(w=>w.member===m.member)
 if(!player)return
 clearPass()
 pass=m
 const host=player===room.members[0]
 $('#privatePass').hidden=false
 $('#passTitle').textContent=host?'Move your host seat':'Rejoin as '+player.name
 $('#passHint').textContent=host
   ?'Open privately on your other device and select Take my seat. You stay here until then.'+(room.local?' Local test links work on this computer only.':'')
   :'Send only to '+player.name+'. They can select Take my seat to resume. Never post this link to the group.'
 const until=Date.now()+m.seconds*1000
 function countdown(){
   const left=Math.ceil((until-Date.now())/1000)
   if(left<=0){clearPass();$('#roomStatus').textContent='Private link expired.';return}
   $('#passTime').textContent=left+'s left'
 }
 countdown()
 passTimer=setInterval(countdown,1000)
 $('#copyPass').focus()
}
$('#copyPass').onclick=async()=>{
 const current=pass
 if(!current)return
 try{
   await navigator.clipboard.writeText(current.link)
   if(current===pass)$('#copyPass').textContent='Link copied'
 }catch{
   if(current!==pass||!confirm('Clipboard unavailable. Stop sharing your screen before showing this private link. Show it now?'))return
   const input=$('#manualPass')
   input.value=current.link;input.hidden=false;input.select()
 }
}
$('#cancelPass').onclick=()=>{
 clearPass()
 send({t:'manage',action:'cancel'})
}
function showGuests(){
 const count=room.members.filter(m=>!m.bot).length
 $('#occupancy').textContent=count+' / 4 players · '+(room.locked?'Locked':ended?'Round over':playing?'In play':count===4?'Full':'Open')
 $('#guestList').replaceChildren(...room.members.map((m,i)=>{
   const row=el('div','guestRow'),label=el('div','guestLabel')
   row.style.setProperty('--side',paint(mode,i))
   const vacant=!m.member
   const state=!i?'Host':vacant?(playing?'Bot':'Available'):m.bot?'Disconnected':ended?'Finished':playing?'Playing':m.ready?'Ready':'Choosing'
   label.append(el('strong','',vacant?(playing?'Bot':'Open seat'):m.name),el('span','',heroes[m.id].name+' · '+state))
   row.append(face(m.id),label)
   if(!vacant){
    const tools=el('div','guestTools')
    if(!i||m.bot){
     const move=el('button','transferHost',i?'Rejoin link':'Switch device')
     move.setAttribute('aria-label',i?'Rejoin link for '+m.name:'Switch device as host')
     move.onclick=()=>{
      if(pass&&!confirm('Replace the previous private link?'))return
      $('#roomStatus').textContent=''
      send({t:'manage',action:'move',member:m.member})
     }
     tools.append(move)
    }else if(!playing){
     const transfer=el('button','transferHost','Make host')
     transfer.setAttribute('aria-label','Make '+m.name+' host')
     transfer.onclick=()=>{
      if(confirm('Transfer host to '+m.name+'? You will leave the room. They will control the match, invites, player removal and room closure.'))send({t:'manage',action:'transfer',member:m.member})
     }
     tools.append(transfer)
    }
    if(i){
     const remove=el('button','removeGuest','Remove')
     remove.setAttribute('aria-label','Remove '+m.name)
     remove.onclick=()=>{
      const effect=playing&&!ended?'A bot will finish the round.':'Their seat will open in the lobby.'
      if(confirm('Remove '+m.name+'? '+effect+' The old guest link and QR code will expire for everyone.'))send({t:'manage',action:'remove',member:m.member})
     }
     tools.append(remove)
    }
    row.append(tools)
   }
   return row
 }))
 $('#roomHint').textContent=playing?(ended?'Removing a guest also expires the old invite.':'Play continues. A bot finishes the round for a removed guest.'):
  room.locked?'Only returning players can join. Unlock to invite new guests.':'Switch device keeps your seat. Make host gives control to a guest and frees your seat.'
 $('#accessTools').hidden=playing
 $('#lockRoom').textContent=room.locked?'Unlock room':'Lock room'
 $('#closeRoom').hidden=playing||!room.expires
}
$('#manage').onclick=$('#managePlay').onclick=()=>{
 if(!room||me!==0)return
 wipe()
 $('#roomStatus').textContent=''
 showGuests()
 manager.showModal()
 manager.scrollTop=0
}
manager.onclose=()=>{$('#manualPass').hidden=true;$('#manualPass').value=''}
$('#lockRoom').onclick=()=>{
 $('#roomStatus').textContent=''
 send({t:'manage',action:'lock',locked:!room.locked})
}
$('#renewInvite').onclick=()=>{
 if(confirm('Replace the guest link and QR code? Current players will stay connected.'))send({t:'manage',action:'renew'})
}
$('#closeRoom').onclick=()=>{if(confirm('Close this room for everyone?'))send({t:'close'})}
$('#copy').onclick=async()=>{
 const n=$('#invite');n.hidden=false
 try{await navigator.clipboard.writeText(room.invite);n.textContent=room.local?'Copied. Works on this computer only.':'Copied. Anyone with this link can take an open seat.'}
 catch{n.textContent=room.invite}
}
function wipe(){
 keys.clear();shieldPointers.clear();fire=tap=jump=braceTap=false;touch={x:0,y:0};$('#thumb').style.transform=''
}
function view(on){
 if(manager.open)manager.close()
 $('#managePlay').hidden=!online||me!==0||!on
 $('#match').classList.remove('celebrating')
 $('#controls').inert=false
 $('#leave').hidden=false
 $('#reset').hidden=$('#reset').disabled=$('#replay').hidden=false
 $('#reset').classList.toggle('action',online)
 $('#winnerFaces').replaceChildren()
 $('#resultScore').textContent=$('#resultNames').textContent=$('#resultWait').textContent=''
 audio.stop()
 wipe();playing=on;ended=paused=false;pin=-1;balance=0
 if(picker.open)picker.close()
 if(guide.open)guide.close()
 document.body.classList.toggle('playing',on)
 $('#setup').hidden=on;$('#match').hidden=!on
 $('.message').hidden=$('#out').hidden=true
 $('#leave').textContent=online?(me===0?'End match':'Step away'):'‹ Lineup'
 tell('');window.scrollTo(0,0)
 if(on){refreshTarget();createHud();audio.start(g,me,wait)}
}
function begin(){
 g=make(mode,rule,lineup());wait=1250;view(true)
 court.focus({preventScroll:true});frameTime=performance.now()
}
function back(){
 if(online){
  if(me===0)send({t:'back'})
  else socket.close(1000,'Stepped away')
 }else{view(false);setup()}
}
$('#help').onclick=()=>guide.showModal()
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close()
$('#leave').onclick=back
$('#reset').onclick=()=>{
 if(online&&ended){
  $('#reset').disabled=true
  send({t:'continue',round:room.round})
 }else back()
}
$('#replay').onclick=()=>{if(paused){paused=false;$('.message').hidden=true;frameTime=performance.now()}else begin()}
$('#go').onclick=()=>{
 if(!movingSeat()&&!requireName())return
 if(!online)begin()
 else if(!room)connect()
 else send({t:me===0?'start':'ready'})
}
function playerName(i){
 return room?.members[i].name??(i===me?myName():heroes[g.p[i].id].name)
}
function showResultActions(){
 const humans=g.p.map(p=>p.i).filter(i=>!room.members[i].bot)
 const required=resultSeats(g,humans)
 const pending=required.filter(i=>!room.members[i].ready)
 const mine=pending.includes(me)
 $('#reset').hidden=!mine
 $('#reset').textContent=pending.length>1?'Ready':'Return to room'
 $('#resultWait').textContent=mine
   ?(pending.length>1?'Ready up with '+playerName(pending.find(i=>i!==me))+'.':'Return when you’re ready.')
   :'Waiting for '+pending.map(playerName).join(' and ')
}
function end(){
 if(ended)return
 if(manager.open)manager.close()
 audio.play(g.winner===-1?'draw':g.winner===g.p[me].team?'win':'loss')
 ended=true;wipe()
 $('#match').classList.add('celebrating')
 $('#controls').inert=true
 $('#leave').hidden=!online||me===0
 const winners=g.p.filter(p=>p.team===g.winner)
 const champion=winners.length?(mode==='duo'?sides[g.winner]:heroes[winners[0].id].name):''
 const names=winners.map(p=>playerName(p.i)).join(' & ')
 $('#headline').textContent=champion?champion+' wins':'Draw'
 $('#winnerFaces').replaceChildren(...winners.map(p=>face(p.id)))
 $('#celebration').style.setProperty('--accent',winners.length?paint(mode,winners[0].i):'var(--gold)')
 $('#resultNames').textContent=names===champion?'':names
 $('#resultScore').textContent=rule==='last'?'Last standing · '+Math.floor(g.time)+'s':
  mode==='duo'?'Tide '+points(g,0)+' – '+points(g,1)+' Blaze':rules.seconds+' seconds · Individual'
 const scores=mode==='solo'||rule==='last'?g.p.map(p=>heroes[p.id].name+' '+p.score).join(' · '):''
 $('#summary').textContent=scores?'KOs · '+scores:''
 if(online){
  const {wins,losses,draws,kos}=room.members[me].stats
  $('#summary').append(el('span','session','Session '+wins+'W '+losses+'L '+draws+'D · '+kos+' KO'))
  showResultActions()
 }else $('#reset').textContent='Change lineup'
 $('#replay').hidden=online;$('#replay').textContent='Rematch'
 $('#out').hidden=true;$('.message').hidden=false
}
function pause(){
 if(!playing||ended||online)return
 if(paused){$('#replay').click();return}
 audio.stop()
 paused=true;wipe();$('#headline').textContent='Paused';$('#summary').textContent='Take a breather.'
 $('#reset').textContent='Change lineup';$('#replay').textContent='Resume';$('.message').hidden=false
}
window.addEventListener('blur',()=>{wipe();if(!online&&playing&&!ended&&!paused)pause()})
function pressAttack(){
 if(!tap){tap=true;tapPin=pin}
}
window.addEventListener('keydown',e=>{
 if(!playing||ended||manager.open||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.code==='Escape'&&!e.repeat)pause()
 if(paused||!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','KeyZ','KeyX','KeyC'].includes(e.code))return
 e.preventDefault();keys.add(e.code)
 if(e.code==='KeyC'&&!e.repeat)braceTap=true
 if(e.code==='KeyZ'&&!e.repeat)cycle()
 if(!e.repeat&&e.code.startsWith('Shift'))jump=true
 if(!e.repeat&&e.code==='KeyX')pressAttack()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
const held=(...a)=>a.some(k=>keys.has(k))?1:0
function input(){
 return {x:clamp(touch.x+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),-1,1),
 y:clamp(touch.y+held('KeyS','ArrowDown')-held('KeyW','ArrowUp'),-1,1),
 fire:fire||tap||keys.has('KeyX'),tap,dash:jump,
 brace:braceTap||keys.has('KeyC')||shieldPointers.size>0,pin:tap?tapPin:pin}
}
for(const id of ['fire','dash','brace','stick']){
 const el=$('#'+id)
 function steer(e){
   const r=el.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,k=Math.max(25,Math.hypot(x,y))
   touch={x:x/k,y:y/k}
   $('#thumb').style.transform='translate('+touch.x*25+'px,'+touch.y*25+'px)'
 }
 el.onpointerdown=e=>{
   if(paused||ended)return
   e.preventDefault();el.setPointerCapture(e.pointerId)
   if(id==='fire'){fire=true;pressAttack()}
   if(id==='brace'){shieldPointers.add(e.pointerId);braceTap=true}
   if(id==='dash')jump=true
   if(id==='stick')steer(e)
 }
 el.onpointermove=e=>{if(id==='stick'&&el.hasPointerCapture(e.pointerId))steer(e)}
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
   if(id==='brace')shieldPointers.delete(e.pointerId)
   if(id==='fire')fire=false
   if(id==='stick'){touch={x:0,y:0};$('#thumb').style.transform=''}
 }
 el.oncontextmenu=e=>e.preventDefault()
}
// Show a stable choice on the very first frame, even before a server reply.
function refreshTarget(){
 if(g.p[me].out)pin=-1
 else if(pin===-1||g.p[pin].out)pin=lock(g,g.p[me])?.i??-1
}
function cycle(){
 if(playing&&!paused&&!ended&&!g.p[me].out)pin=cycleTarget(g,g.p[me],pin)
}
$('#target').onclick=cycle
court.onpointerdown=e=>{
 if(!playing||paused||ended||g.p[me].out)return
 const q=pickTarget(court,g,me,e.clientX,e.clientY)
 if(q)pin=q.i
}
let panels=[]
function createHud(){
 $('#left').replaceChildren();$('#right').replaceChildren()
 panels=g.p.map(p=>{
  const item=el('div','panel'),info=el('div','info'),label=el('div','player',heroes[p.id].name)
  label.textContent=room?.members[p.i]?.bot?'Bot · '+heroes[p.id].name:room?.members[p.i]?.name||(p.i===me?myName():heroes[p.id].name)
  label.title=label.textContent+' · '+heroes[p.id].name
  const stats=el('div','stats'),score=el('span','score'),strain=el('strong','strain'),bars=el('div','bars')
  item.style.setProperty('--team',paint(g.mode,p.i))
  stats.append(strain,score);info.append(label,stats,bars)
  item.append(face(p.id),info)
  $(p.i<2?'#left':'#right').append(item)
  return {item,strain,score,bars}
 })
}
function setText(node,value){if(node.textContent!==value)node.textContent=value}
function hud(){
 const timed=g.rule==='time'
 const seconds=timed?Math.max(0,Math.ceil(rules.seconds-g.time)):Math.floor(g.time)
 setText($('#timer'),Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'))
 const total=t=>timed?points(g,t):g.p.filter(q=>q.team===t&&!q.out).length
 setText($('#scores'),mode==='duo'?total(0)+'  –  '+total(1):timed?'POINTS':'SOLO')
 for(const p of g.p){
  const {item,strain,score,bars}=panels[p.i]
  item.classList.toggle('down',!!p.out)
  item.classList.toggle('marked',p.i===pin)
  setText(strain,p.out?(p.out<0?'OUT':Math.ceil(p.out)+'s'):p.strain+'%')
  setText(score,p.score+' KO')
  item.classList.toggle('risk',p.strain>=65)
  bars.style.setProperty('--strain',Math.min(p.strain,100)+'%')
 }
 const meter=$('#ground')
 meter.hidden=mode!=='duo'
 if(!meter.hidden){
  // Exact area of the circular segment on Tide's side.
  const d=g.court.u/radius
  const share=.5+(Math.asin(d)+d*Math.sqrt(1-d*d))/Math.PI
  meter.style.setProperty('--share',share*100+'%')
 }
 const fx=g.fx.find(f=>f.victim!=null)??g.fx.find(f=>f.owner!=null)
 const event=fx?.victim!=null?heroes[g.p[fx.victim].id].name+' is out':fx?heroes[g.p[fx.owner].id].name+' · Save!':''
 const message=wait>0?'Ready · '+Math.ceil(wait/1000):event||(g.time<.72?'Play!':g.p[me].out<0?'Out · Watching':'')
 $('#out').hidden=!message;setText($('#out'),message)
 const p=g.p[me]
 const shield=$('#brace')
 shield.classList.toggle('incoming',braceThreat(g,p,g.roundTrip))
 shield.setAttribute('aria-pressed',String(p.brace&&!p.out))
 shield.style.setProperty('--shield',shieldColors[p.wear])
 shield.style.setProperty('--strength',(1-p.wear/rules.braceScales.length)*100+'%')
 $('#dash').dataset.phase=p.out?'':dashPhase(p)
 $('#dash').style.setProperty('--cd',p.dash/rules.dashCooldown*100+'%')
 $('#fire').style.setProperty('--cd',p.cd/cooldown[p.id]*100+'%')
 setText($('#markName'),pin<0?'':'Targeting '+heroes[g.p[pin].id].name)
}
let prevSend=0,lastPayload='',history=[],serial=0,ack=0,since=0,pingTime=0
let previousFrame,receivedAt=0,roundTrip=0
function predicted(t){
 const p=g.p[me]
 if(wait>0||p.out||g.winner!==null)return g
 const copy={...p}
 // Reapply only movement the latest snapshot has not accounted for.
 while(history.length&&history[0].seq<ack)history.shift()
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
 if(g.winner!==null){
   // Let the last exit play on this client after the server stops sending frames.
   if(g.fx.some(f=>f.victim!=null)){
     settle(g,dt);hud();render(court,{...g,shots:[]},me,-1)
   }else {hud();end()}
   return
 }
 if(online){
   refreshTarget()
   const m={t:'input',...input()},v=JSON.stringify(m)
   if(t-prevSend>=80||(v!==lastPayload&&t-prevSend>=16)||m.dash||m.tap||braceTap){
     m.seq=++serial;send(m);prevSend=t;lastPayload=v
     if(!wait){history.push({...m,at:t});if(history.length>30)history.shift()}
   }
   if(t-pingTime>1500){pingTime=t;send({t:'ping',at:t})}
   tap=jump=braceTap=false
 }else if(wait>0)wait-=dt*1000
 else{
   balance+=dt
   while(balance>=1/60&&g.winner===null){tick(g,[input()]);audio.sync(g,me);tap=jump=braceTap=false;balance-=1/60}
 }
 if(!online)refreshTarget()
 hud()
 render(court,online?smoothFrame(previousFrame,predicted(t),me,(t-receivedAt)/1000):g,me,pin)

}
// Keep private credentials in the current tab's history entry, scoped to this link.
const savedSeat=online&&window.history.state?.roomKey===roomKey?window.history.state:null
let resume=savedSeat?.resume||'',reconnectUntil=0,retries=0,retryTimer
function rememberSeat(m){
 const player=m.members[m.i]
 nickname.value=player.name
 $('#tag').hidden=false
 window.history.replaceState({roomKey,resume,name:player.name},'',location.pathname+(location.hash===roomKey&&roomKey.startsWith('#join=')?roomKey:''))
}
function forgetSeat(){
 roomKey=resume=''
 window.history.replaceState(null,'',location.pathname)
}
function clearInvite(){
 $('#qrDialog').close()
 $('#code').removeAttribute('src')
 $('#invite').textContent=''
 $('#invite').hidden=true
}
function connect(){
 clearTimeout(retryTimer)
 $('#go').disabled=true;nickname.disabled=true;tell('Joining the room…')
 socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/game')
 socket.onopen=()=>send({t:'join',resume,key:roomKey.split('=')[1],move:movingSeat(),asHost:roomKey.startsWith('#host='),name:myName()})
 socket.onmessage=e=>{
  const m=JSON.parse(e.data)
  if(m.t==='seat'){
    resume=m.resume
    if(m.key)roomKey='#join='+m.key
  }
  if(m.t==='promoted')roomKey='#host='+m.key
  if(m.t==='handoff'&&room&&me===0)showPass(m)
  if(pass&&m.members&&!m.members.some((w,i)=>w.member===pass.member&&(!i||w.bot)))clearPass()
  if(m.t==='players'&&room){
    room.members=m.members
    if(manager.open)showGuests()
    if(ended)showResultActions()
    else if(playing)createHud()
  }
  if(m.t==='managed'&&room&&me===0){
    $('#roomStatus').textContent=m.message
    if(!playing)tell(m.message)
  }
  if(m.t==='lobby'||m.t==='start'){
    retries=reconnectUntil=0
    if(!room||room.i!==m.i||window.history.state?.roomKey!==roomKey)rememberSeat(m)
  }
  if(m.t==='qr'){
   $('#code').src=m.src
   $('#expiry').textContent=room.expires?'Room closes at '+new Date(room.expires).toLocaleTimeString():'Keep this invitation private.'
   $('#qrDialog').showModal()
  }
  if(m.t==='lobby'){
    if(room&&(room.invite!==m.invite||m.locked))clearInvite()
    tell('')
    if(room)audio.lobby(room,m)
    if(playing)view(false)
    if(picker.open&&me!==m.i)picker.close()
    $('h1').textContent='Choose your hero';room=m;me=m.i;mode=m.mode;rule=m.rule;tell(m.message);setup()
  }
  if(m.t==='start'){
    room={...room,...m};me=m.i;mode=m.mode;rule=m.rule
    previousFrame=null;roundTrip=pingTime=0;history=[];ack=since=0;g=m.g;wait=m.wait;view(true);frameTime=performance.now()
  }
  if(m.t==='pong'){
    const ms=Math.max(0,performance.now()-m.at)
    roundTrip=roundTrip ? .75*roundTrip+.25*ms/1000 : ms/1000
    $('#latency').textContent=Math.round(ms)+' ms'
  }
  if(m.t==='frame'){
    previousFrame=g;receivedAt=performance.now()
    g=m.g;g.roundTrip=roundTrip
    audio.sync(g,me);wait=m.wait;ack=m.ack;since=m.since
  }
 }
 socket.onclose=e=>{
  const removed=e.code===4003,transferred=e.code===4004,closed=e.reason==='Room closed'
  const away=e.code===1000&&playing&&!closed
  if(removed||transferred||closed)forgetSeat()
  if(resume&&!reconnectUntil)reconnectUntil=Date.now()+58000
  clearPass();clearInvite()
  room=null;view(false);nickname.disabled=false;$('#lobby').hidden=true
  $('#go').disabled=false;$('#goLabel').textContent='Retry';setup()
  $('#badge').textContent='Disconnected'
  $('h1').textContent='Join the room'
  if(Date.now()<reconnectUntil&&[1006,1013].includes(e.code)){
    $('#goLabel').textContent='Rejoin game'
    tell('Connection lost. Trying to rejoin…')
    retryTimer=setTimeout(connect,Math.min(4000,800*2**retries++))
    return
  }
  reconnectUntil=0
  if(removed||transferred||closed){
    $('#badge').textContent=closed?'Room closed':'Seat released'
    $('h1').textContent=closed?'Room closed':transferred?'Host transferred':'Removed by host'
    $('#go').disabled=true;$('#goLabel').textContent=transferred?'Seat released':'Invite expired'
    tell('Ask the host for a new invitation, or ')
  }else if(away){
    $('h1').textContent='Stepped away'
    $('#goLabel').textContent='Rejoin game'
    tell('Rejoin in this tab within 60 seconds. A bot covers you while the round continues. Or ')
  }else tell((e.reason||'Room disconnected.')+' Retry here, or ')
  const a=document.createElement('a');a.href=location.pathname.startsWith('/room/')?'/gully-storm/':'/';a.textContent='start practice';$('#note').append(a)
 }
}
// Pasting a fresh link into a disconnected tab only changes the URL fragment.
window.addEventListener('hashchange',()=>{
 if(!room&&location.hash!==roomKey&&/^#(host|join|move)=/.test(location.hash))location.reload()
})
if(online){
 $('#badge').textContent='Private room'
 if(movingSeat()){
   window.history.replaceState({roomKey},'',location.pathname)
   $('#tag').hidden=true
   $('h1').textContent='Move to this device'
   $('#goLabel').textContent='Take my seat'
   tell('This one-use link moves your seat here. Any previous connection to this seat will close.')
 }else if(resume){
   nickname.value=savedSeat.name
   $('h1').textContent='Welcome back'
   $('#goLabel').textContent='Rejoin game'
   tell('Rejoin within 60 seconds to recover your seat. If the round is in progress, a bot is covering you.')
 }else{
   $('h1').textContent='Enter your nametag'
   $('#goLabel').textContent=roomKey.startsWith('#host=')?'Open room':'Join room'
 }
}
setup()
document.fonts.ready.then(()=>{if(!playing)setup()})
requestAnimationFrame(draw)

