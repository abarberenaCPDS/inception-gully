// Public practice only. The private WebSocket server stays on loopback.
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const read=path=>readFileSync(new URL(path,import.meta.url))
const version=JSON.parse(read('package.json')).version
const routes=new Map([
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

export function arcade(){
  return createServer((req,res)=>{
    const path=req.url.split('?')[0]
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Cache-Control','no-store')
    if(!['GET','HEAD'].includes(req.method)){
      res.writeHead(405,{Allow:'GET, HEAD'}).end()
      return
    }
    if(path==='/gully-storm'||path==='/sfx'){
      res.writeHead(308,{Location:path+'/'}).end()
      return
    }
    const file=routes.get(path)
    if(!file){res.writeHead(404).end();return}
    res.writeHead(200,{'Content-Type':file[0],'Content-Length':file[1].length})
    res.end(file[1])
  })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const port=Number(process.env.PORT||8080)
  arcade().listen(port,process.env.BIND_ADDRESS||'127.0.0.1',()=>console.log('Arcade listening on port',port))
}
