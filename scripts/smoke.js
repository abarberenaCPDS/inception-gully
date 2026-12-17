import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
const [base,revision]=process.argv.slice(2)
if(!base||!revision)throw Error('Supply a base URL and expected revision')
const get=path=>fetch(new URL(path,base),{signal:AbortSignal.timeout(6000)})
for(let attempt=0;attempt<30;attempt++){
  try{
    const health=await (await get('/healthz')).json()
    assert.equal(health.revision,revision)
    assert.match(await (await get('/')).text(),/Abe’s Arcade/)
    assert.match(await (await get('/sfx/')).text(),/Sound Check/)
    assert.match(await (await get('/network/')).text(),/Connection check/)
    assert.match(await (await get('/sfx/synth.js')).text(),/stormAudio/)
    assert.match(await (await get('/gully-storm/')).text(),/Choose your lineup/)
    assert.match(await (await get('/room/')).text(),/id="nickname" required/)
    assert.match(await (await get('/room/lineup.js')).text(),/function fillHeroes/)
    assert.equal((await get('/game')).status,404)
    console.log('Practice ready',health)
    break
  }catch(error){
    if(attempt===29)throw error
    await delay(2000)
  }
}
