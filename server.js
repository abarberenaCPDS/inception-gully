// One private-by-link match per process. No public lobby or persistent storage.
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {spawn} from 'node:child_process'
import {attachRoom} from './room/engine.js'

const port=Number(process.env.PORT||3000),base='http://127.0.0.1:'+port
const sharing=process.argv.includes('--share')
const token=()=>randomBytes(18).toString('hex')
const host=token(),invite=token()
let url=sharing?'':base
const types={html:'text/html',css:'text/css',js:'text/javascript',ttf:'font/ttf',webp:'image/webp'}
const assets=new Map(['index.html','arena.js','valley.webp','clouds.webp','lineup.webp','game.js','art.js','lineup.js','audio.js','client.js','style.css',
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
const rooms=attachRoom(server,{host,invite,origin:url,sharing})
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
    rooms.setOrigin(url)
   }
 })
 tunnel.on('error',()=>{console.error('Install cloudflared first. See START HERE.md.');process.exit(1)})
 const stop=()=>{tunnel.kill('SIGTERM');process.exit(0)}
 process.on('SIGINT',stop);process.on('SIGTERM',stop)
 tunnel.on('exit',()=>{console.log('Tunnel closed. The room is offline. Check cloudflared and try again.');process.exit(1)})
})

