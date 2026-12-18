import {chromium,webkit} from 'playwright'
import {once} from 'node:events'
import {randomBytes} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {arcade} from '../arcade.js'

const live=process.argv.includes('--live')
const delayArg=process.argv.find(arg=>arg.startsWith('--rtt-ms='))
const rtt=delayArg?Number(delayArg.slice('--rtt-ms='.length)):0
const jitter=process.argv.includes('--jitter')
if(delayArg&&(!Number.isInteger(rtt)||rtt<20||rtt>1000||jitter))throw Error('Use --rtt-ms=20 through --rtt-ms=1000 without --jitter')
const delayed=jitter||rtt>0
let moved=false,braceSent=false,braceConfirmed=false
let server,url
if(live){
  const output=execFileSync(process.execPath,['scripts/host.js'],{encoding:'utf8',timeout:190000})
  url=output.trim().split('\n').at(-1)
}else{
  const key=randomBytes(32).toString('hex')
  server=arcade({authorize:async k=>k===key}).listen(0,'127.0.0.1')
  await once(server,'listening')
  url='http://127.0.0.1:'+server.address().port+'/room/#host='+key
}
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
let mobile
const errors=[]
let host
async function join(link,name,width=1280,height=800){
  const engine=mobile&&width<1000?mobile:browser
  const context=await engine.newContext({viewport:{width,height},hasTouch:width<1000})
  const page=await context.newPage()
  if(delayed&&width===390){
    await page.routeWebSocket('**/game',socket=>{
      const upstream=socket.connectToServer()
      let seat,spawn
      // Preserve frame order and observe movement in authoritative snapshots.
      function pipe(source,target){
        let last=0,n=0
        source.onMessage(message=>{
          if(source===socket&&!braceSent)braceSent=JSON.parse(message).brace===true
          if(source===upstream&&(!moved||!braceConfirmed)){
            const m=JSON.parse(message)
            if(m.t==='start'){seat=m.i;spawn=m.g.p[seat]}
            if(m.t==='frame'&&spawn){
              const p=m.g.p[seat]
              moved ||= Math.hypot(p.x-spawn.x,p.y-spawn.y)>1
              braceConfirmed ||= p.braceCd>0
            }
          }
          const now=performance.now()
          last=Math.max(last,now+(jitter?100+(n++*13%31):rtt/2))
          setTimeout(()=>target.send(message),last-now)
        })
      }
      pipe(socket,upstream)
      pipe(upstream,socket)
    })
  }
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(link,{timeout:90000}).catch(()=>{throw Error('Room navigation failed')})
  await page.fill('#nickname',name)
  await page.click('#go')
  await page.waitForSelector('.portrait, #note:not([hidden])')
  await page.waitForFunction(()=>document.querySelector('.portrait')||document.querySelector('#goLabel').textContent==='Retry')
  return page
}
try{
  if(process.argv.includes('--webkit-guests'))mobile=await webkit.launch()
  host=await join(url,'Host test')
  if(!await host.isVisible('#copy'))throw Error(await host.textContent('#note'))
  assert.ok(!host.url().includes('#host='))
  await host.reload()
  await host.click('#go')
  await host.waitForSelector('#copy')
  await host.context().grantPermissions(['clipboard-read','clipboard-write'])
  await host.click('#copy')
  const link=await host.evaluate(()=>navigator.clipboard.readText())
  assert.ok(link.includes('/room/#join='))
  await host.click('#qr')
  await host.waitForFunction(()=>document.querySelector('#code').naturalWidth>0)
  await host.click('#qrDialog [data-close]')
  const guest=await join(link,'Host test',390,844)
  assert.match(await guest.textContent('#note'),/Name taken/)
  await guest.fill('#nickname','சென்னை')
  await guest.click('#go')
  await guest.waitForSelector('.portrait')
  const pages=[host,guest,await join(link,'Player 3',844,390),await join(link,'Player 4')]
  await host.waitForFunction(()=>!document.querySelector('#rotate').disabled)
  const fifth=await join(link,'Overflow')
  assert.match(await fifth.textContent('#note'),/full/)
  await fifth.close()
  await host.click('#rotate')
  await guest.locator('.portrait:not([disabled]):not([aria-pressed=true])').first().click()
  await guest.waitForFunction(()=>document.querySelector('.portrait[aria-pressed=true]')!==null)
  for(const p of pages.slice(1)){
    assert.equal(await p.isVisible('#copy'),false)
    await p.click('#go')
  }
  await host.click('#go',{timeout:10000})
  await Promise.all(pages.map(p=>p.waitForSelector('#court',{state:'visible'})))
  await Promise.all(pages.map(p=>p.waitForFunction(()=>/^1:2[0-9]$/.test(document.querySelector('#timer').textContent))))
  if(delayed){
    await guest.bringToFront()
    await guest.waitForFunction(min=>parseInt(document.querySelector('#latency').textContent)>=min,(rtt||200)*.9)
    console.log('Delayed guest browser RTT',await guest.textContent('#latency'))
    await guest.keyboard.down('ArrowUp')
    await guest.tap('#brace')
    await guest.waitForFunction(()=>parseFloat(document.querySelector('#brace').style.getPropertyValue('--cd'))>0,null,{timeout:10000})
      .catch(()=>{throw Error('Brace HUD timeout '+JSON.stringify({moved,braceSent,braceConfirmed}))})
    await guest.keyboard.up('ArrowUp')
    assert.ok(moved,'Guest movement missing from server snapshots')
    assert.ok(braceSent&&braceConfirmed,'Missing Brace input or server acknowledgement')
    console.log('Simulated delayed movement and server-confirmed Brace passed')
  }
  // A random opening hit can put this guest in recoil, which legitimately blocks Brace.
  await host.keyboard.press('x')
  const lists=await Promise.all(pages.map(p=>p.locator('.player').allTextContents()))
  for(const list of lists)assert.deepEqual(list,lists[0])
  await guest.reload().catch(()=>{throw Error('Rejoin navigation failed')})
  await host.waitForFunction(()=>[...document.querySelectorAll('.player')].some(n=>n.textContent.startsWith('Bot ·')))
  await guest.click('#go')
  await guest.waitForSelector('#court',{state:'visible'})
  await host.waitForFunction(()=>[...document.querySelectorAll('.player')].some(n=>n.textContent==='சென்னை'))
  assert.equal((await guest.locator('.player').allTextContents()).includes('சென்னை'),true)
  if(process.argv.includes('--full')){
    await guest.tap('#fire')
    await host.keyboard.down('x')
    const final=await Promise.all(pages.map(async p=>{
      await p.waitForSelector('.message:not([hidden])',{timeout:135000})
      assert.match(await p.textContent('#summary'),/Session/)
      return [await p.textContent('#headline'),await p.textContent('#scores'),await p.locator('.score').allTextContents()]
    }))
    await host.keyboard.up('x')
    for(const result of final)assert.deepEqual(result,final[0])
    console.log('Four-player final score matched',final[0])
  }
  await host.click(process.argv.includes('--full')?'#reset':'#leave')
  await guest.waitForSelector('.portrait')
  await guest.close()
  await host.waitForFunction(()=>document.querySelector('#badge').textContent.includes('3 / 4'))
  const rejoined=await join(link,'சென்னை')
  await rejoined.waitForSelector('.portrait')
  assert.equal(await rejoined.textContent('#goLabel'),'Ready up')
  await pages[2].close()
  await pages[3].close()
  await host.waitForFunction(()=>document.querySelector('#badge').textContent.includes('2 / 4'))
  await host.click('[data-mode=solo]')
  await host.click('[data-rule=last]')
  await rejoined.waitForSelector('[data-rule=last][aria-pressed=true]')
  await rejoined.click('#go')
  await host.click('#go')
  await rejoined.waitForSelector('#court',{state:'visible'})
  assert.equal((await rejoined.locator('.player').allTextContents()).filter(n=>n.startsWith('Bot ·')).length,2)
  await host.click('#leave')
  await host.waitForSelector('.portrait')
  assert.deepEqual(errors,[])
  console.log(live?'Azure':'Loopback','QR, invitations, names, four-seat limit, match and rejoin passed')
}finally{
  if(host&&await host.isVisible('#closeRoom')){
    host.once('dialog',d=>d.accept())
    await host.click('#closeRoom')
    await host.waitForSelector('#nickname:enabled')
  }
  await mobile?.close()
  await browser.close()
  server?.close()
}
