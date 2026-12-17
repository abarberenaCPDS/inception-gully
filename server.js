// One private-by-link match per process. No public lobby or persistent storage.
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {spawn} from 'node:child_process'
import {WebSocketServer} from 'ws'
import {make,tick,clamp,heroes} from './public/game.js'

const port=Number(process.env.PORT||3000),base='http://127.0.0.1:'+port
const sharing=process.argv.includes('--share')
const token=()=>randomBytes(18).toString('hex')
const host=token(),invite=token()
let url=sharing?'':base
const types={html:'text/html',css:'text/css',js:'text/javascript',ttf:'font/ttf',webp:'image/webp'}
const assets=new Map(['index.html','arena.js','valley.webp','clouds.webp','lineup.webp','game.js','art.js','audio.js','client.js','style.css',
 'Barlow-Bold.ttf','Barlow-Medium.ttf','BarlowCondensed-ExtraBoldItalic.ttf'].map(name=>[
 '/'+name,[types[name.split('.').pop()],readFileSync(new URL('./public/'+name,import.meta.url))]]))
const version=JSON.parse(readFileSync(new URL('./package.json',import.meta.url))).version
assets.set('/sfx/synth.js',[types.js,readFileSync(new URL('./sfx/synth.js',import.meta.url))])
assets.get('/index.html')[1]=Buffer.from(assets.get('/index.html')[1].toString().replaceAll('{{version}}',version))
const server=createServer((req,res)=>{
 const path=req.url.split('?')[0]
 const file=assets.get(path==='/'?'/index.html':path)
 if(!file){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':file[0],'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'})
 res.end(file[1])
})
const sockets=new WebSocketServer({server,path:'/game',maxPayload:1024,perMessageDeflate:false})
const seats=[null,null,null,null]
let mode='duo',rule='time',match=null,start=0,last=0,debt=0,frame=0
const send=(ws,o)=>{if(ws.readyState===1&&ws.bufferedAmount<64000)ws.send(JSON.stringify(o))}
function lobby(message=''){
 const members=seats.map(w=>w?{id:w.id,ready:w.ready}:null)
 seats.forEach((w,i)=>{if(w)send(w,{t:'lobby',i,mode,rule,members,message,
   invite:i===0&&url?url+'/#join='+invite:'',local:!sharing})})
}
function reset(message){
 match=null
 seats.forEach(w=>{if(w){w.ready=false;w.u={}}})
 lobby(message)
}
const axis=x=>Number.isFinite(x)?clamp(x,-1,1):0
sockets.on('connection',(ws,request)=>{
 if(!['http://','https://'].some(proto=>request.headers.origin===proto+request.headers.host)){
   ws.close(1008,'Origin mismatch');return
 }
 const timeout=setTimeout(()=>ws.close(1008,'Join timeout'),5000)
 ws.on('error',()=>ws.terminate())
 ws.on('message',buf=>{
  let m
  try{m=JSON.parse(buf.toString())}catch{return}
  if(!m||typeof m!=='object')return
  const i=seats.indexOf(ws)
  if(i===-1){
   clearTimeout(timeout)
   if(m.t!=='join'||![host,invite].includes(m.key)){ws.close(1008,'Invalid room link');return}
   const j=m.key===host?0:seats.findIndex((w,n)=>n>0&&!w)
   if(j<0||seats[j]){ws.close(1008,'Seat taken or room full');return}
   ws.id=[0,2,4,1,3,5,6,7].find(id=>!seats.some(w=>w?.id===id))
   ws.u={};ws.ready=false;seats[j]=ws;lobby();return
  }
  if(m.t==='back'&&i===0){reset('Back in the room. Choose a hero and ready up.');return}
  if(match){
   if(m.t==='ping'){send(ws,{t:'pong',at:m.at});return}
   if(m.t==='input'){
    ws.seq=m.seq;ws.since=0
    // A second input can arrive before the next tick. Keep a queued tap
    // paired with the target the player saw when pressing Attack.
    const pin=Number.isInteger(m.pin)?m.pin:-1
    ws.u={x:axis(m.x),y:axis(m.y),fire:!!m.fire||!!ws.u.tap,dash:!!m.dash||!!ws.u.dash,
     brace:!!m.brace||!!ws.u.brace,pin:ws.u.tap?ws.u.pin:pin,tap:!!m.tap||!!ws.u.tap}
    ws.last=Date.now()
   }
   return
  }
  if(m.t==='pick'&&Number.isInteger(m.id)&&heroes[m.id]&&!seats.some(w=>w?.id===m.id)){
   ws.id=m.id;ws.ready=false
  }
  if(i===0&&m.t==='options'){
   mode=m.mode==='solo'?'solo':'duo';rule=m.rule==='last'?'last':'time'
   if(m.rotate)seats.push(seats.splice(1,1)[0])
   seats.forEach(w=>{if(w)w.ready=false})
  }
  if(i>0&&m.t==='ready')ws.ready=!ws.ready
  if(m.t==='start'&&i===0&&seats.every((w,n)=>w&&(n===0||w.ready))){
   seats.forEach(w=>{w.u={};w.seq=0;w.since=0})
   match=make(mode,rule,seats.map(w=>w.id))
   start=performance.now()+2500;last=start;debt=frame=0
   seats.forEach(w=>send(w,{t:'start',g:match}));return
  }
  lobby()
 })
 ws.on('close',()=>{
  clearTimeout(timeout)
  const i=seats.indexOf(ws)
  if(i!==-1){
   seats[i]=null
   reset(i?'A seat opened. Rejoin with the same link.':'Waiting for the host to return.')
  }
 })
})
setInterval(()=>{
 if(!match||match.winner!==null)return
 const now=performance.now(),wait=Math.max(0,start-now)
 if(!wait){
  debt+=Math.min(.15,(now-last)/1000);last=now
  while(debt>=1/60){
   const input=seats.map(w=>Date.now()-w.last>700?{}:w.u)
   tick(match,input)
   for(const w of seats){w.u.dash=false;w.u.brace=false;w.u.tap=false;w.since=(w.since||0)+1/60}
   debt-=1/60
  }
 }
 if(frame++%3===0||match.winner!==null)seats.forEach(w=>send(w,{t:'frame',g:match,wait,ack:w.seq,since:w.since}))
},1000/60)
server.listen(port,'127.0.0.1',()=>{
 console.log('Open only on the host Mac  '+base+'/#host='+host)
 if(!sharing)console.log('Local test invite  '+base+'/#join='+invite)
 console.log('Press Control-C to close the room.')
 if(!sharing)return
 const tunnel=spawn('cloudflared',['tunnel','--url',base],{stdio:['ignore','ignore','pipe']})
 let log=''
 tunnel.stderr.on('data',b=>{
   log=(log+b).slice(-4096)
   const link=log.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/i)
   if(!url&&link){
    url=link[0];console.log('Team invite  '+url+'/#join='+invite)
    if(!match)lobby()
   }
 })
 tunnel.on('error',()=>{console.error('Install cloudflared first. See START HERE.md.');process.exit(1)})
 const stop=()=>{tunnel.kill('SIGTERM');process.exit(0)}
 process.on('SIGINT',stop);process.on('SIGTERM',stop)
 tunnel.on('exit',()=>{console.log('Tunnel closed. The room is offline. Check cloudflared and try again.');process.exit(1)})
})

