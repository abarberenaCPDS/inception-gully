import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import WebSocket from 'ws'
import {arcade} from '../arcade.js'
import {rules} from '../public/game.js'

async function testRoom(t){
  const server=arcade({authorize:async key=>key==='owner'}).listen(0,'127.0.0.1')
  const clients=[]
  t.after(()=>{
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
  return join
}

test('two humans can reclaim a bot-covered seat without resetting the score or granting strangers access',{timeout:15000},async t=>{
  const original=rules.seconds
  rules.seconds=2
  t.after(()=>{rules.seconds=original})
  const join=await testRoom(t)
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
  // One held-input packet lasts across snapshots until an explicit release.
  back.post({t:'input',seq:1,brace:true,fire:true,dash:true,wear:3,perfect:999})
  const raised=await back.next(m=>m.t==='frame'&&m.ack===1)
  assert.equal(raised.g.p[1].brace,true)
  assert.equal(raised.g.p[1].wear,0)
  assert.ok(raised.g.p[1].perfect<=rules.perfectWindow)
  const held=await back.next(m=>m.t==='frame'&&m.g.time>raised.g.time+.25)
  assert.equal(held.g.p[1].brace,true)
  assert.equal(held.g.p[1].perfect,0)
  assert.equal(held.g.p[1].cd,0)
  assert.equal(held.g.p[1].dash,0)
  back.post({t:'input',seq:2,brace:false})
  const released=await back.next(m=>m.t==='frame'&&m.ack===2)
  assert.equal(released.g.p[1].brace,false)
  const done=m=>m.t==='frame'&&m.g.winner!==null
  const [a,b]=await Promise.all([host.next(done),back.next(done)])
  assert.deepEqual(a.g,b.g)
  assert.equal(a.g.winner,-1)
  host.post({t:'continue',round:start.round})
  const after=await back.next(m=>m.t==='lobby')
  for(const m of after.members.slice(0,2)){
    const {wins,losses,draws}=m.stats
    assert.equal(wins+losses+draws,1)
  }
})

test('only connected winners can leave the final celebration for the lobby',{timeout:25000},async t=>{
  const join=await testRoom(t)
  const host=join('Host','owner')
  const {invite}=await host.next(m=>m.t==='lobby')
  const guests=[]
  for(const name of ['Partner','Scorer','Teammate']){
    const ws=join(name,invite.split('=')[1])
    guests.push(ws)
    const {i}=await ws.next(m=>m.t==='lobby')
    ws.post({t:'ready'})
    await host.next(m=>m.members?.[i].ready)
  }
  const [,scorer,teammate]=guests
  const original=rules.seconds
  t.after(()=>{rules.seconds=original})
  host.post({t:'start'})
  const {round}=await host.next(m=>m.t==='start')
  await host.next(m=>m.g?.time>0)
  let seq=0
  const fire=setInterval(()=>scorer.post({t:'input',seq:++seq,fire:true,pin:0}),100)
  t.after(()=>clearInterval(fire))
  const first=await host.next(m=>m.g?.p[2].score===1)
  clearInterval(fire)
  assert.ok(first.g.p[0].out>0)
  const running=await host.next(m=>m.g?.time>first.g.time+.5)
  assert.ok(running.g.p[0].out<first.g.p[0].out)
  assert.equal(running.g.winner,null)
  rules.seconds=running.g.time+.3
  const final=await host.next(m=>m.t==='frame'&&m.g.winner!==null)
  assert.equal(final.g.winner,1)
  // Neither a losing host nor a stale or duplicate vote can dismiss the result.
  host.post({t:'back'})
  host.post({t:'continue',round})
  teammate.post({t:'continue',round:round-1})
  scorer.post({t:'continue',round})
  const vote=await host.next(m=>m.t==='players'||m.t==='lobby')
  assert.equal(vote.t,'players')
  assert.deepEqual(vote.members.map(m=>m.ready),[false,false,true,false])
  scorer.post({t:'continue',round})
  teammate.terminate()
  const room=await host.next(m=>m.t==='lobby')
  assert.ok(room.members.every(m=>!m.ready))
  assert.equal(room.members[2].stats.wins,1)
  assert.equal(room.members[2].stats.kos,1)
  assert.equal(room.members[0].stats.losses,1)
})
