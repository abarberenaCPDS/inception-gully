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
  function join(name,key,resume,move=false){
    const ws=new WebSocket(origin.replace('http','ws')+'/game',{origin})
    clients.push(ws)
    ws.post=m=>ws.send(JSON.stringify(m))
    ws.on('open',()=>ws.post({t:'join',name,key,resume,asHost:key==='owner',move}))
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

async function openRoom(t,names){
  const join=await testRoom(t)
  const host=join('Host','owner')
  let lobby=await host.next(m=>m.t==='lobby')
  const key=lobby.invite.split('=')[1],guests=[]
  for(const name of names){
    const guest=join(name,key)
    const [{resume},update]=await Promise.all([
      guest.next(m=>m.t==='seat'),
      host.next(m=>m.members?.some(w=>w.name===name)),
      guest.next(m=>m.t==='lobby')
    ])
    guest.resume=resume
    guests.push(guest)
    lobby=update
  }
  return {join,host,key,guests,lobby,claim:link=>join('',link.split('#move=')[1],null,true)}
}

async function privateLink(host,member){
  host.post({t:'manage',action:'move',member})
  return (await host.next(m=>m.t==='handoff')).link
}

test('only the host can remove or lock and old confirmations cannot remove a replacement',{timeout:5000},async t=>{
  const {join,host,key,guests:[first,second],lobby}=await openRoom(t,['One','Two'])
  const member=lobby.members[1].member
  for(const action of ['move','transfer','remove','lock','renew']){
    second.post({t:'manage',action,member,locked:true})
  }
  second.post({t:'ready'})
  const unchanged=await second.next(()=>true)
  assert.equal(unchanged.t,'lobby')
  assert.equal(unchanged.invite,'')
  assert.equal(unchanged.locked,false)
  assert.equal(unchanged.members[1].name,'One')
  assert.ok(unchanged.members[2].ready)
  host.post({t:'manage',action:'remove',member})
  const [update,[code]]=await Promise.all([host.next(m=>m.t==='lobby'&&!m.members[1].member),once(first,'close')])
  assert.equal(code,4003)
  assert.notEqual(update.invite,lobby.invite)
  assert.equal((await once(join('One',key,first.resume),'close'))[0],1008)
  const newKey=update.invite.split('=')[1]
  host.post({t:'manage',action:'lock',locked:true})
  await host.next(m=>m.locked)
  assert.equal((await once(join('Extra',newKey),'close'))[0],1008)
  second.terminate()
  await host.next(m=>m.members?.[2].bot)
  const back=join('Two',key,second.resume)
  const recovered=await back.next(m=>m.t==='lobby')
  assert.equal(recovered.members[2].member,lobby.members[2].member)
  assert.equal(recovered.locked,true)
  host.post({t:'manage',action:'lock',locked:false})
  await host.next(m=>m.locked===false)
  const replacement=join('Three',newKey)
  await replacement.next(m=>m.t==='lobby')
  host.post({t:'manage',action:'remove',member})
  assert.match((await host.next(m=>m.t==='managed')).message,/already left/)
  host.post({t:'manage',action:'renew'})
  const fresh=await host.next(m=>m.invite&&m.invite!==update.invite)
  assert.equal(fresh.members[1].name,'Three')
  assert.equal(fresh.members[2].name,'Two')
})

test('promoting a connected guest revokes the old host and resets readiness without closing the room',{timeout:5000},async t=>{
  const {join,host,guests:[first,next],lobby,claim}=await openRoom(t,['One','Next'])
  const stale=await privateLink(host,lobby.members[0].member)
  first.post({t:'ready'})
  await host.next(m=>m.members?.[1].ready)
  host.post({t:'manage',action:'transfer',member:lobby.members[2].member})
  const [{key},room,[code]]=await Promise.all([next.next(m=>m.t==='promoted'),next.next(m=>m.i===0),once(host,'close')])
  assert.equal(code,4004)
  assert.equal(room.members[0].name,'Next')
  assert.equal(room.members[0].id,lobby.members[2].id)
  assert.equal(new Set(room.members.map(w=>w.id)).size,4)
  assert.equal(room.members[1].ready,false)
  assert.ok(!room.members[2].member)
  assert.equal(room.expires,lobby.expires)
  assert.equal(room.invite,lobby.invite)
  assert.equal((await once(claim(stale),'close'))[0],1008)
  assert.equal((await once(join('Host','owner'),'close'))[0],1008)
  next.terminate()
  await first.next(m=>m.members?.[0].bot)
  const restored=join('Next',key)
  assert.equal((await restored.next(m=>m.t==='lobby')).i,0)
  restored.post({t:'close'})
  assert.equal((await once(first,'close'))[1].toString(),'Room closed')
})

test('private links expire and a disconnected guest loses recovery when removed',{timeout:5000},async t=>{
  let now=Date.now()
  t.mock.method(Date,'now',()=>now)
  const {join,host,guests:[guest],lobby,claim,key}=await openRoom(t,['Guest'])
  const link=await privateLink(host,lobby.members[0].member)
  now+=120001
  assert.equal((await once(claim(link),'close'))[0],1008)
  guest.terminate()
  await host.next(m=>m.members?.[1].bot)
  const member=lobby.members[1].member
  const recovery=await privateLink(host,member)
  host.post({t:'manage',action:'remove',member})
  await host.next(m=>m.t==='managed')
  assert.equal((await once(claim(recovery),'close'))[0],1008)
  assert.equal((await once(join('Guest',key,guest.resume),'close'))[0],1008)
})

test('a full locked match supports a one-use host move, guest recovery and a bot after removal',{timeout:9000},async t=>{
  const {join,host,key,guests,lobby,claim}=await openRoom(t,['One','Two','Three'])
  const [owner,one,two]=lobby.members.map(m=>m.member)
  const cancelled=await privateLink(host,owner)
  host.post({t:'manage',action:'cancel'})
  await host.next(m=>m.t==='managed')
  assert.equal((await once(claim(cancelled),'close'))[0],1008)
  host.post({t:'manage',action:'lock',locked:true})
  await host.next(m=>m.locked)
  guests.forEach(w=>w.post({t:'ready'}))
  await host.next(m=>m.members?.slice(1).every(w=>w.ready))
  host.post({t:'start'})
  const start=await host.next(m=>m.t==='start')
  await host.next(m=>m.g?.time>0)
  const replaced=await privateLink(host,owner)
  const link=await privateLink(host,owner)
  assert.equal((await once(claim(replaced),'close'))[0],1008)
  const moved=claim(link)
  const [state,[code]]=await Promise.all([moved.next(m=>m.t==='start'),once(host,'close')])
  assert.equal(code,4004)
  assert.equal(state.i,0)
  assert.equal(state.locked,true)
  assert.ok(state.g.time>0)
  assert.equal(state.round,start.round)
  assert.deepEqual(state.members,start.members)
  assert.equal((await once(claim(link),'close'))[0],1008)
  moved.post({t:'manage',action:'move',member:one})
  assert.match((await moved.next(m=>m.t==='managed')).message,/no longer waiting/)
  guests[0].terminate()
  await moved.next(m=>m.members?.[1].bot)
  const pass=await privateLink(moved,one)
  const rejoined=claim(pass)
  const [fresh,returned]=await Promise.all([rejoined.next(m=>m.t==='seat'),rejoined.next(m=>m.t==='start')])
  assert.equal(returned.i,1)
  assert.deepEqual(returned.members[1],state.members[1])
  assert.equal((await once(claim(pass),'close'))[0],1008)
  rejoined.terminate()
  await moved.next(m=>m.members?.[1].bot)
  assert.equal((await once(join('One',key,guests[0].resume),'close'))[0],1008)
  const back=join('One',fresh.key,fresh.resume)
  await back.next(m=>m.t==='start')
  moved.post({t:'manage',action:'remove',member:two})
  const [players,[removed]]=await Promise.all([back.next(m=>m.t==='players'&&!m.members[2].member),once(guests[1],'close')])
  assert.equal(removed,4003)
  assert.ok(players.members[2].bot)
  assert.equal((await once(join('Two',key,guests[1].resume),'close'))[0],1008)
  guests[2].terminate()
  await moved.next(m=>m.members?.[3].bot)
  const survivor=join('Three',key,guests[2].resume)
  const same=await survivor.next(m=>m.t==='start')
  assert.equal(same.round,start.round)
  assert.equal(same.i,3)
  moved.post({t:'back'})
  const after=await moved.next(m=>m.t==='lobby')
  assert.notEqual(after.invite,lobby.invite)
  assert.equal(after.members[0].member,owner)
  assert.ok(!after.members[2].member)
})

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
