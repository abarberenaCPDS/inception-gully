import {WebSocketServer} from 'ws'
import {randomBytes} from 'node:crypto'
import qrcode from 'qrcode-generator'
import {make,tick,clamp,heroes,resultSeats} from '../public/game.js'
import {nametag,fillHeroes} from '../public/lineup.js'

export function attachRoom(server,{host='',invite='',origin='',sharing=true,authorize=null}={}){
const token=()=>randomBytes(24).toString('hex')
const rejoinMs=60000,moveMs=120000
const used=new Map()
let expires=0,baseUrl=origin,locked=false,nextMember=0,handoff=null
const roomUrl=()=>baseUrl&&baseUrl+(authorize?'/room/':'/')
const guestLink=()=>roomUrl()&&invite?roomUrl()+'#join='+invite:''
function closeRoom(){
  host=invite=''
  handoff=null
  expires=0
  locked=false
  match=null
  mode='duo';rule='time'
  const members=seats.splice(0,4,null,null,null,null)
  deal()
  for(const ws of members)ws?.close(1000,'Room closed')
}
const sockets=new WebSocketServer({noServer:true,maxPayload:1024,perMessageDeflate:false})
server.on('upgrade',(req,socket,head)=>{
  if(req.url!=='/game'||sockets.clients.size>=20||
    !['https://','http://'].some(p=>req.headers.origin===p+req.headers.host)){
    if(req.url!=='/probe')socket.destroy()
    return
  }
  sockets.handleUpgrade(req,socket,head,ws=>sockets.emit('connection',ws,req))
})
const seats=[null,null,null,null]
let ids=fillHeroes(seats)
const active=w=>w?.readyState===1
const held=w=>w&&!active(w)&&w.until>Date.now()
const roster=()=>seats.map((w,i)=>w?{id:w.id,member:w.member,name:w.name,ready:w.ready,bot:!active(w),stats:w.stats}: {id:ids[i],name:heroes[ids[i]].name,bot:true})
function notifyPlayers(){
 const members=roster()
 seats.forEach(w=>{if(active(w))send(w,{t:'players',members})})
}
function deal(){
 ids=fillHeroes(seats.map(w=>w?.id))
}
function startPlayer(w,i){
 send(w,{t:'start',i,mode,rule,round,locked,local:!sharing,expires,members:roster(),g:match,wait:Math.max(0,start-performance.now())})
}
let mode='duo',rule='time',match=null,round=0,start=0,last=0,debt=0,frame=0
function send(ws,o){
 if(ws.readyState!==1)return
 if(ws.bufferedAmount>512000){ws.terminate();return}
 if(ws.bufferedAmount>=64000&&o.t==='frame'&&o.g.winner===null)return
 ws.send(JSON.stringify(o))
}
function continueRound(i){
 const required=resultSeats(match,match.p.map(p=>p.i).filter(n=>active(seats[n])))
 if(i!=null){
   if(!required.includes(i)||seats[i].ready)return
   seats[i].ready=true
 }
 if(required.length&&required.every(n=>seats[n].ready)){
   reset('Back in the room. Choose a hero and ready up.')
 }else notifyPlayers()
}
function lobby(message=''){
 const members=roster()
 seats.forEach((w,i)=>{if(w)send(w,{t:'lobby',i,mode,rule,locked,members,message,
   invite:i===0?guestLink():'',local:!sharing,expires})})
}
function changeHost(next){
 host=token()
 handoff=null
 delete next.admission
 send(next,{t:'promoted',key:host})
}
function manageRoom(ws,m){
 const status=message=>send(ws,{t:'managed',message})
 if(m.action==='cancel'){
   handoff=null
   status('Private link cancelled.')
   return
 }
 if(m.action==='move'){
   // One short-lived link per room, bound to this occupant, never a seat number.
   const target=seats.find(w=>w&&w.member===m.member)
   if(!roomUrl())return status('Wait for the room link to become available.')
   if(target!==ws&&!held(target))return status('That player is no longer waiting to rejoin.')
   const until=Math.min(Date.now()+moveMs,target.until||Infinity,expires||Infinity)
   handoff={target,until,key:token()}
   send(ws,{t:'handoff',link:roomUrl()+'#move='+handoff.key,member:target.member,seconds:Math.ceil((until-Date.now())/1000)})
   return
 }
 if(m.action==='transfer'&&!match){
   const j=seats.findIndex((w,n)=>n>0&&active(w)&&w.member===m.member)
   if(j<1){
     send(ws,{t:'managed',message:'That guest already left.'})
     return
   }
   // Issue a separate room credential. Never share the original owner's link.
   const next=seats[j]
   seats[0]=next
   seats[j]=null
   ids[j]=ids[0]
   ids[0]=next.id
   changeHost(next)
   seats.forEach(w=>{if(w)w.ready=false})
   ws.close(4004,'Hosting transferred')
   lobby(next.name+' is now hosting. One seat opened.')
   return
 }
 if(m.action==='lock'&&!match&&typeof m.locked==='boolean'){
   locked=m.locked
   lobby(locked?'Room locked to new guests.':'Room open to new guests.')
   return
 }
 let removed
 if(m.action==='remove'){
   // A delayed confirmation must never evict the next occupant of this slot.
   const j=seats.findIndex((w,n)=>n>0&&w&&w.member===m.member)
   if(j<1){
     send(ws,{t:'managed',message:'That guest already left.'})
     return
   }
   removed=seats[j]
   if(handoff?.target===removed)handoff=null
   seats[j]=null
   removed.close(4003,'Removed by host')
 }else if(m.action!=='renew'||match)return
 // New arrivals need a fresh invitation. Existing seats keep their own
 // credentials for recovery if they disconnect during the match.
 invite=token()
 ws.lastQR=0
 if(!match)lobby()
 else if(match.winner!==null)continueRound()
 else notifyPlayers()
 status((removed?removed.name+' removed. ':'')+'Old link and QR code expired. Share the new invite from the lobby.')
}
function reset(message){
 match=null
 seats.forEach((w,i)=>{
   if(!active(w)&&!held(w))seats[i]=null
   else {w.ready=false;w.u={}}
 })
 deal()
 lobby(message)
}
function reclaim(ws,j,moving){
 const old=seats[j]
 if(handoff?.target===old)handoff=null
 Object.assign(ws,{id:old.id,member:old.member,admission:old.admission,name:old.name,resume:old.resume,
   stats:old.stats,u:{},ready:old.ready,seq:0,since:0})
 seats[j]=ws
 if(moving){
   // Consuming a link rotates the private credentials, never the public invite.
   ws.resume=token()
   if(j===0)changeHost(ws)
   else ws.admission=token()
   send(ws,{t:'seat',resume:ws.resume,key:ws.admission})
   if(active(old))old.close(4004,'Hosting transferred')
 }
 if(match){
   startPlayer(ws,j)
   notifyPlayers()
 }else lobby(ws.name+' rejoined.')
}
const axis=x=>Number.isFinite(x)?clamp(x,-1,1):0
sockets.on('connection',(ws,request)=>{
 if(process.env.CONTAINER_APP_NAME&&!['https://play.abeisonai.dev','https://abe-arcade.blueglacier-8ff0d289.westus2.azurecontainerapps.io'].includes(request.headers.origin)){
   ws.close(1008,'Origin mismatch');return
 }
 const timeout=setTimeout(()=>ws.close(1008,'Join timeout'),12000)
 ws.on('error',()=>ws.terminate())
 let budget=150,refill=Date.now()
 ws.alive=true
 ws.on('pong',()=>{ws.alive=true})
 ws.on('message',async buf=>{
  const now=Date.now()
  budget=Math.min(150,budget+(now-refill)*.09)
  refill=now
  if(--budget<0){ws.close(1008,'Too many messages');return}
  let m
  try{m=JSON.parse(buf.toString())}catch{return}
  if(!m||typeof m!=='object')return
  const i=seats.indexOf(ws)
  if(i===-1){
   if(ws.joining)return
   if(m.t!=='join'||typeof m.key!=='string'||!m.key){ws.close(1008,'Invalid room link');return}
   ws.joining=true
   if(m.move){
     const j=handoff?seats.indexOf(handoff.target):-1
   if(j<0||handoff.key!==m.key||handoff.until<=now||(!active(seats[j])&&!held(seats[j]))){
       ws.close(1008,'Private link expired or already used');return
     }
     clearTimeout(timeout)
     reclaim(ws,j,true)
     return
   }
   const name=nametag(m.name)
   if(!name){ws.close(1008,'Enter a nametag first');return}
   if(!host&&authorize&&m.asHost){
     let valid=false
     try{valid=await authorize(m.key)}catch{ws.close(1011,'GitHub unavailable. Retry in a minute.');return}
     if(ws.readyState!==1)return
     if(valid&&!host&&!used.has(m.key)){
       host=m.key;invite=token();baseUrl=origin||request.headers.origin
       used.set(host,Date.now())
       expires=Date.now()+90*60*1000
     }
   }
   if(!host){ws.close(1008,'Invalid or expired room link');return}
   const returning=seats.findIndex((w,n)=>w&&(n===0?m.key===host:m.key===w.admission&&m.resume===w.resume))
   if(returning>=0){
     if(active(seats[returning])){ws.close(1013,'Seat still connected. Please retry.');return}
     if(!held(seats[returning])){ws.close(1008,'Seat expired. Wait for the next round.');return}
     clearTimeout(timeout)
     reclaim(ws,returning,false)
     return
   }
   if(match){ws.close(1008,'Match in progress. Ask the host for a rejoin link.');return}
   if(![host,invite].includes(m.key)){ws.close(1008,'Invalid or expired room link');return}
   if(locked&&m.key!==host){ws.close(1008,'Room locked by host');return}
   const same=seats.findIndex(w=>w?.name.toLowerCase()===name.toLowerCase())
   if(same===0||same>0&&active(seats[same])){ws.close(1008,'Name taken. Use your original tab or pick another name.');return}
   // Disconnected lobby seats are recoverable until filled. A name alone
   // never restores a player's record or lets them enter a running game.
   let j=m.key===host?0:same>0?same:seats.findIndex((w,n)=>n>0&&!w)
   if(j<0)j=seats.findIndex((w,n)=>n>0&&held(w))
   if(j<0||active(seats[j])){ws.close(1008,'Seat taken or room full');return}
   clearTimeout(timeout)
   ws.name=name
   if(same>0&&j===0)seats[same]=null
   ws.id=ids[j]
   ws.member=++nextMember
   if(j>0)ws.admission=m.key
   ws.resume=token()
   ws.stats={wins:0,losses:0,draws:0,kos:0}
   send(ws,{t:'seat',resume:ws.resume})
   ws.u={};ws.ready=false;seats[j]=ws;lobby();return
  }
  if(m.t==='close'&&i===0&&authorize){closeRoom();return}
  if(m.t==='manage'){
    if(i===0)manageRoom(ws,m)
    return
  }
  if(m.t==='qr'&&(!ws.lastQR||Date.now()-ws.lastQR>1000)&&i===0&&guestLink()&&!match&&!locked){
    ws.lastQR=Date.now()
    const qr=qrcode(0,'M')
    qr.addData(guestLink())
    qr.make()
    send(ws,{t:'qr',src:qr.createDataURL(6,24)})
    return
  }
  if(m.t==='back'&&i===0&&match?.winner===null){reset('Back in the room. Choose a hero and ready up.');return}
  if(match){
   if(m.t==='ping'){send(ws,{t:'pong',at:m.at});return}
   if(match.winner!==null){
     if(m.t==='continue'&&m.round===round)continueRound(i)
     return
   }
   if(m.t==='input'){
    if(!Number.isSafeInteger(m.seq)||m.seq<=ws.seq)return
    ws.seq=m.seq;ws.since=0
    // Keep one-shot actions queued until the tick. The shield follows
    // the newest held state, including a release between snapshots.
    const pin=Number.isInteger(m.pin)?m.pin:-1
    ws.u={x:axis(m.x),y:axis(m.y),fire:!!m.fire||!!ws.u.tap,dash:!!m.dash||!!ws.u.dash,
     brace:!!m.brace,pin:ws.u.tap?ws.u.pin:pin,tap:!!m.tap||!!ws.u.tap}
    ws.last=Date.now()
   }
   return
  }
  if(m.t==='pick'&&Number.isInteger(m.id)&&heroes[m.id]&&!seats.some(w=>active(w)&&w.id===m.id)){
   const vacant=seats.findIndex(w=>w&&!active(w)&&w.id===m.id)
   if(vacant>=0)seats[vacant].id=ws.id
   ws.id=m.id;ws.ready=false;deal()
  }
  if(i===0&&m.t==='options'){
   mode=m.mode==='solo'?'solo':'duo';rule=m.rule==='last'?'last':'time'
   if(m.rotate){seats.push(seats.splice(1,1)[0]);ids.push(ids.splice(1,1)[0])}
   seats.forEach(w=>{if(w)w.ready=false})
  }
  if(i>0&&m.t==='ready')ws.ready=!ws.ready
  if(m.t==='start'&&i===0&&seats.filter(active).length>=2&&seats.every((w,n)=>!active(w)||n===0||w.ready)){
   seats.forEach((w,n)=>{
     if(!active(w))seats[n]=null
     else {w.u={};w.seq=0;w.since=0;w.ready=false}
   })
   round++
   match=make(mode,rule,ids)
   start=performance.now()+2500;last=start;debt=frame=0
   seats.forEach((w,i)=>{if(w)startPlayer(w,i)});return
  }
  lobby()
 })
 ws.on('close',()=>{
  clearTimeout(timeout)
  const i=seats.indexOf(ws)
  if(i!==-1){
   ws.until=Date.now()+rejoinMs
   if(match){
     if(match.winner!==null)continueRound()
     else notifyPlayers()
     return
   }
   reset(i?'A seat opened. The player can rejoin if it stays open.':'Waiting for the host to return.')
  }
 })
})
const loop=setInterval(()=>{
 if(!match||match.winner!==null)return
 const now=performance.now(),wait=Math.max(0,start-now)
 if(!wait){
  debt+=Math.min(.15,(now-last)/1000);last=now
  while(debt>=1/60&&match.winner===null){
   const input=seats.map(w=>!active(w)?undefined:Date.now()-w.last>700?{}:w.u)
   tick(match,input)
   for(const w of seats)if(active(w)){w.u.dash=false;w.u.tap=false;w.since=(w.since||0)+1/60}
   debt-=1/60
  }
 }
 if(match.winner!==null){
   seats.forEach((w,i)=>{
     if(!w)return
     w.stats.kos+=match.p[i].score
     w.stats[match.winner===-1?'draws':match.winner===match.p[i].team?'wins':'losses']++
   })
   notifyPlayers()
 }
 if(frame++%3===0||match.winner!==null)seats.forEach(w=>{
   if(active(w))send(w,{t:'frame',g:match,wait,ack:w.seq,since:w.since})
 })
},1000/60)
const cleanup=setInterval(()=>{
  if(handoff&&handoff.until<=Date.now())handoff=null
  if(match&&seats[0]?.until<Date.now())reset('Host disconnected. Waiting for a new round.')
  let changed=false
  seats.forEach((w,i)=>{
    if(w?.until<=Date.now()){seats[i]=null;changed=true}
  })
  if(changed){
    if(match)notifyPlayers()
    else lobby()
  }
  for(const ws of sockets.clients){
    if(!ws.alive)ws.terminate()
    else {ws.alive=false;ws.ping()}
  }
  for(const [key,ts] of used)if(Date.now()-ts>600000)used.delete(key)
  if(authorize&&expires&&Date.now()>=expires)closeRoom()
},10000)
server.on('close',()=>{clearInterval(loop);clearInterval(cleanup)})
return {setOrigin(url){baseUrl=url;lobby()}}
}
