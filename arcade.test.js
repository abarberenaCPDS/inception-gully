import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {arcade} from './arcade.js'

test('public arcade serves practice without publishing private room endpoints',async t=>{
  const server=arcade().listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  const get=(path,method='GET')=>fetch('http://127.0.0.1:'+server.address().port+path,{method})
  assert.match(await (await get('/')).text(),/href="\/gully-storm\/"/)
  assert.match(await (await get('/gully-storm')).text(),/Practice · 3 bots/)
  assert.equal((await get('/arena.jpg','HEAD')).headers.get('content-type'),'image/jpeg')
  assert.equal((await (await get('/healthz')).json()).version,process.env.npm_package_version||'1.4.0')
  for(const path of ['/game','/server.js','/.env','/package.json'])assert.equal((await get(path)).status,404)
  assert.equal((await get('/','POST')).status,405)
})
