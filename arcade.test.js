import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {arcade} from './arcade.js'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import './sfx/synth.js'
import {summarize} from './network/stats.js'
import WebSocket from 'ws'
import {eligible,owner,fingerprint} from './room/auth.js'

test('only a recent successful owner dispatch can open a room',()=>{
  const key='a'.repeat(64),now=Date.now()
  const run={actor:{id:owner},head_repository:{id:1499755013},head_branch:'main',event:'workflow_dispatch',
    display_title:'Host '+fingerprint(key),conclusion:'success',created_at:new Date(now).toISOString()}
  assert.ok(eligible(run,key,now))
  assert.ok(!eligible(run,key,now+600000))
  assert.ok(!eligible(run,fingerprint(key),now))
  for(const change of [{actor:{id:1}},{head_repository:null},{head_branch:'other'},{event:'push'},{conclusion:'skipped'}]){
    assert.ok(!eligible({...run,...change},key,now))
  }
})

test('network report shows late and missing probes without claiming zero latency',()=>{
  assert.deepEqual(summarize([20,40,30,90],5),{median:30,p95:90,jitter:30,unanswered:1,sent:5})
  assert.equal(summarize([],0).median,null)
})

test('same-origin diagnostics echo numbered probes and reject other messages',async t=>{
  const server=arcade().listen(0,'127.0.0.1')
  await once(server,'listening')
  const host='127.0.0.1:'+server.address().port
  const ws=new WebSocket('ws://'+host+'/probe',{origin:'http://'+host})
  t.after(()=>{ws.terminate();server.close()})
  await once(ws,'open')
  ws.send('13')
  assert.equal(String((await once(ws,'message'))[0]),'13')
  ws.send('invalid')
  assert.equal((await once(ws,'close'))[0],1008)
})

test('public arcade serves practice without publishing server files',async t=>{
  const server=arcade().listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  const get=(path,method='GET')=>fetch('http://127.0.0.1:'+server.address().port+path,{method})
  assert.match(await (await get('/')).text(),/href="\/gully-storm\/"/)
  assert.match(await (await get('/gully-storm')).text(),/Practice · 3 bots/)
  assert.equal((await get('/arena.jpg','HEAD')).headers.get('content-type'),'image/jpeg')
  assert.equal((await (await get('/healthz')).json()).version,JSON.parse(readFileSync('package.json')).version)
  assert.match(await (await get('/sfx')).text(),/Sound Check/)
  for(const path of ['sfx/sound.js','sfx/synth.js','sfx/sound.css','public/Barlow-Medium.ttf']){
    assert.equal((await get('/'+path)).status,200)
  }
  for(const path of ['/game','/server.js','/.env','/package.json'])assert.equal((await get(path)).status,404)
  assert.equal((await get('/','POST')).status,405)
})

test('all 69 audition clips are distinct, repeatable and below full scale',()=>{
  const {rate,cues,families,render}=globalThis.stormAudio
  const hashes=new Set()
  for(const [id] of cues)for(const n of families.keys()){
    const data=render(id,n)
    let power=0,peak=0
    for(const x of data){power+=x*x;peak=Math.max(peak,Math.abs(x))}
    assert.ok(peak<.75&&power/data.length>.0001,id+' '+n)
    assert.ok(data.length>rate*.05&&data.length<rate*4)
    assert.deepEqual(data,render(id,n))
    hashes.add(createHash('sha256').update(data).digest('hex'))
  }
  assert.equal(hashes.size,69)
})
