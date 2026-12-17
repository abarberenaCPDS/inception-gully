import {WebSocketServer} from 'ws'

export function attachProbe(server,origins=[]){
  const sockets=new WebSocketServer({noServer:true,maxPayload:32,perMessageDeflate:false})
  server.on('upgrade',(req,socket,head)=>{
    if(req.url!=='/probe')return
    if(sockets.clients.size>=16||![...origins,'https://'+req.headers.host,'http://'+req.headers.host].includes(req.headers.origin)){
      socket.destroy()
      return
    }
    sockets.handleUpgrade(req,socket,head,ws=>{
      let left=100
      const expiry=setTimeout(()=>ws.terminate(),30000)
      ws.on('close',()=>clearTimeout(expiry))
      ws.on('error',()=>ws.terminate())
      ws.on('message',(data,binary)=>{
        if(binary||--left<0||!/^\d{1,3}$/.test(data.toString()))return ws.close(1008)
        ws.send(data.toString())
      })
    })
  })
  return sockets
}
