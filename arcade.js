// Public practice only. The private WebSocket server stays on loopback.
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {attachProbe} from './network/probe.js'
import {attachRoom} from './room/engine.js'
import {authorizer} from './room/auth.js'

const read=path=>readFileSync(new URL(path,import.meta.url))
const version=JSON.parse(read('package.json')).version
const probeOnly=process.env.PROBE_ONLY==='1'
const regions=JSON.parse(process.env.PROBE_REGIONS||'{}')
const routes=new Map([
  ['/network/', ['text/html; charset=utf-8',read('network/index.html')]],
  ...['check','stats'].map(name=>['/network/'+name+'.js',['text/javascript',read('network/'+name+'.js')]]),
  ['/network/regions.json',['application/json',Buffer.from(JSON.stringify({
    [process.env.ARCADE_REGION||(process.env.CONTAINER_APP_NAME?'West US 2':'Local server')]:'',...regions
  }))]],
  ['/sfx/', ['text/html; charset=utf-8',read('sfx/index.html')]],
  ['/sfx/sound.css',['text/css',read('sfx/sound.css')]],
  ...['synth','sound'].map(name=>['/sfx/'+name+'.js',['text/javascript',read('sfx/'+name+'.js')]]),
  ...['Barlow-Medium','Barlow-Bold','BarlowCondensed-ExtraBoldItalic'].map(name=>
    ['/public/'+name+'.ttf',['font/ttf',read('public/'+name+'.ttf')]]),
  ['/', ['text/html; charset=utf-8',read('arcade.html')]],
  ['/gully-storm/', ['text/html; charset=utf-8',read('Gully Storm.html')]],
  ['/arena.jpg',['image/jpeg',read('docs/previews/arena.jpg')]],
  ['/healthz',['application/json',Buffer.from(JSON.stringify({version,revision:process.env.REVISION||'local'}))]]
])

routes.set('/room/',['text/html; charset=utf-8',Buffer.from(read('public/index.html').toString().replaceAll('{{version}}',version))])
for(const name of ['lineup.js','game.js','arena.js','client.js','art.js','audio.js','style.css','valley.webp','lineup.webp','clouds.webp','Barlow-Medium.ttf','Barlow-Bold.ttf','BarlowCondensed-ExtraBoldItalic.ttf']){
  const type={js:'text/javascript',css:'text/css',webp:'image/webp',ttf:'font/ttf'}[name.split('.').pop()]
  routes.set('/room/'+name,[type,read('public/'+name)])
}

export function arcade({authorize=authorizer()}={}){
  const server=createServer((req,res)=>{
    const path=req.url.split('?')[0]
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"frame-ancestors 'none'; base-uri 'none'; object-src 'none'")
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Cache-Control','no-store')
    if(!['GET','HEAD'].includes(req.method)){
      res.writeHead(405,{Allow:'GET, HEAD'}).end()
      return
    }
    if(probeOnly&&path!=='/healthz'){res.writeHead(404).end();return}
    if(path==='/gully-storm'||path==='/sfx'||path==='/network'||path==='/room'){
      res.writeHead(308,{Location:path+'/'}).end()
      return
    }
    const file=routes.get(path)
    if(!file){res.writeHead(404).end();return}
    res.writeHead(200,{'Content-Type':file[0],'Content-Length':file[1].length})
    res.end(file[1])
  })
  attachProbe(server,(process.env.PROBE_ORIGINS||'').split(',').filter(Boolean))
  if(!probeOnly)attachRoom(server,{authorize})
  server.on('upgrade',(req,socket)=>{if(req.url!=='/probe'&&(probeOnly||req.url!=='/game'))socket.destroy()})
  return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const port=Number(process.env.PORT||8080)
  arcade().listen(port,process.env.BIND_ADDRESS||'127.0.0.1',()=>console.log('Arcade listening on port',port))
}
