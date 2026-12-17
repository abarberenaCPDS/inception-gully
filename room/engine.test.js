import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import WebSocket from 'ws'
import {arcade} from '../arcade.js'
import {rules} from '../public/game.js'

test('two humans can reclaim a bot-covered seat without resetting the score or granting strangers access',{timeout:15000},async t=>{
  const server=arcade({authorize:async key=>key==='owner'}).listen(0,'127.0.0.1')
  const clients=[],original=rules.seconds
  rules.seconds=2
  t.after(()=>{
    rules.seconds=original
    for(const ws of clients)ws.terminate()
    server.close()
  })
  await once(server,'listening')
  const origin='http://127.0.0.1:'+server.address().port
  function join(name,key,resume){
    const ws=new WebSocket(origin.replace('http','ws')+'/game',{origin})
    clients.push(ws)
    ws.post=m=>ws.send(JSON.stringify(m))
    ws.on('open',()=>ws.post({t:'join',name,key,resume,asHost:key==='owner'}))
    ws.next=check=>new Promise(resolve=>{
      function handler(data){
        const m=JSON.parse(data)
        if(check(m)){ws.off('message',handler);resolve(m)}
      }
      ws.on('message',handler)
    })
    return ws
  }
  const blank=join('  ','owner')
  assert.equal((await once(blank,'close'))[0],1008)
  const host=join('Abe','owner')
  const first=await host.next(m=>m.t==='lobby')
  const key=first.invite.split('=')[1]
  host.post({t:'start'})
  assert.equal((await host.next(()=>true)).t,'lobby')
  const guest=join('Maya',key)
  const {resume}=await guest.next(m=>m.t==='seat')
  guest.post({t:'ready'})
  const lobby=await host.next(m=>m.members?.[1].ready)
  assert.equal(lobby.members.filter(m=>m.bot).length,2)
  assert.equal(new Set(lobby.members.map(m=>m.id)).size,4)
  host.post({t:'start'})
  const start=await guest.next(m=>m.t==='start')
  guest.terminate()
  await host.next(m=>m.t==='players'&&m.members[1].bot)
  const stranger=join('Maya',key)
  assert.equal((await once(stranger,'close'))[0],1008)
  await host.next(m=>m.g?.time>.2)
  const back=join('Maya',key,resume)
  const resumed=await back.next(m=>m.t==='start')
  assert.equal(resumed.i,start.i)
  assert.equal(resumed.g.p[1].id,start.g.p[1].id)
  assert.ok(resumed.g.time>=.2)
  const done=m=>m.t==='frame'&&m.g.winner!==null
  const [a,b]=await Promise.all([host.next(done),back.next(done)])
  assert.deepEqual(a.g,b.g)
  host.post({t:'back'})
  const after=await back.next(m=>m.t==='lobby')
  for(const m of after.members.slice(0,2)){
    const {wins,losses,draws}=m.stats
    assert.equal(wins+losses+draws,1)
  }
})
