// Optional loopback preview. Only the self-contained sketch is served.
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const file=new URL('../Court Study.html',import.meta.url)
const server=createServer((req,res)=>{
 if(req.url!=='/'||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 res.end(readFileSync(file))
})
server.listen(3214,'127.0.0.1',()=>console.log('Court study available at http://127.0.0.1:3214/'))
