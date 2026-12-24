// Exercise the hosted room UI entirely on loopback with disposable identities.
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {once} from 'node:events'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
import {arcade} from '../arcade.js'

const key=randomBytes(32).toString('hex')
const server=arcade({authorize:async k=>k===key}).listen(0,'127.0.0.1')
await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port+'/room/'
const errors=[]
let browser

async function open(link,name,width=1280,height=800){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,permissions:['clipboard-read','clipboard-write']})
  page.setDefaultTimeout(8000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(link).catch(()=>{throw Error('Local room navigation failed')})
  if(name)await page.fill('#nickname',name)
  else assert.equal(await page.textContent('#goLabel'),'Take my seat')
  await page.click('#go')
  return page
}
async function copy(page,id,kind){
  await page.bringToFront()
  await page.click(id)
  await page.waitForFunction(id=>id==='#copyPass'?document.querySelector(id).textContent==='Link copied':document.querySelector('#invite').textContent.startsWith('Copied.'),id)
  const link=await page.evaluate(()=>navigator.clipboard.readText())
  assert.ok(link.startsWith(base+'#'+kind+'='))
  return link
}
async function reload(page,selector){
  await page.reload()
  assert.equal(await page.textContent('#goLabel'),'Rejoin game')
  await page.click('#go')
  await page.waitForSelector(selector)
}
async function confirm(page,button){
  page.once('dialog',d=>d.accept())
  await button.click()
}
const closePanel=page=>page.click('#roomManager [data-close]')
async function capture(page,width,height,label=width){
  await page.setViewportSize({width,height})
  await page.evaluate(()=>document.fonts.ready)
  assert.ok(await page.locator('#roomManager').evaluate(el=>el.scrollWidth<=el.clientWidth))
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.screenshot({path:'test-results/room-'+label+'.png'})
}
try{
  await mkdir('test-results',{recursive:true})
  browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
  const host=await open(base+'#host='+key,'Captain')
  const invite=await copy(host,'#copy','join')
  const guest=await open(invite,'Captain',390,844)
  await guest.waitForSelector('#note:has-text("Name taken")')
  await guest.fill('#nickname','Monsoon')
  await guest.click('#go')
  const two=await open(invite,'Rally')
  const three=await open(invite,'Storm')
  const guests=[guest,two,three]
  await host.waitForSelector('#badge:has-text("4 / 4")')
  for(const p of guests){
    assert.ok(await p.isHidden('#manage'))
    await p.click('#go')
  }
  await host.waitForSelector('#go:enabled')
  await host.click('#manage')
  await capture(host,1280,800)
  await host.click('#lockRoom')
  await host.waitForSelector('#lockRoom:has-text("Unlock")')
  await closePanel(host)
  assert.ok(await host.isDisabled('#copy'))
  await host.click('#go')
  await host.waitForSelector('#timer:has-text("1:29")')
  assert.ok(await guest.isHidden('#managePlay'))
  const names=await host.locator('.player').allTextContents()
  await host.click('#managePlay')
  await host.getByRole('button',{name:'Switch device as host'}).click()
  const move=await copy(host,'#copyPass','move')
  const moved=await open(move,null,390,844)
  await moved.waitForSelector('#managePlay')
  await host.waitForSelector('h1:has-text("Host transferred")')
  assert.ok(!moved.url().includes('#'))
  assert.deepEqual(await moved.locator('.player').allTextContents(),names)
  await reload(moved,'#managePlay')
  assert.deepEqual(await moved.locator('.player').allTextContents(),names)
  console.log('Moved a full locked match to a new host browser and recovered after reload')
  await guest.click('#leave')
  await guest.waitForSelector('#goLabel:has-text("Rejoin game")')
  await guest.click('#go')
  await guest.waitForSelector('#court')
  await guest.close()
  await moved.tap('#managePlay')
  const recovery=moved.getByRole('button',{name:'Rejoin link for Monsoon'})
  await recovery.waitFor()
  await capture(moved,390,844,'recovery')
  await recovery.tap()
  await moved.waitForSelector('#privatePass')
  await capture(moved,390,844,'pass')
  const rejoin=await copy(moved,'#copyPass','move')
  const back=await open(rejoin,null)
  await back.waitForSelector('#court')
  await moved.waitForSelector('#privatePass',{state:'hidden'})
  assert.ok(await back.isHidden('#managePlay'))
  assert.deepEqual(await back.locator('.player').allTextContents(),names)
  await reload(back,'#court')
  await confirm(moved,moved.getByRole('button',{name:'Remove Rally'}))
  await two.waitForSelector('h1:has-text("Removed by host")')
  assert.equal(await two.isDisabled('#go'),true)
  assert.ok(!two.url().includes('#'))
  await back.waitForFunction(()=>document.querySelectorAll('.player')[2].textContent.startsWith('Bot ·'))
  await reload(three,'#court')
  await closePanel(moved)
  await moved.click('#leave')
  await moved.waitForSelector('#manage')
  console.log('Same-tab rejoin, private guest recovery, mid-round removal and survivor recovery passed')
  await moved.click('#manage')
  await moved.click('#lockRoom')
  await moved.waitForSelector('#lockRoom:has-text("Lock room")')
  await capture(moved,320,568)
  await capture(moved,844,390)
  await capture(moved,390,844)
  await closePanel(moved)
  const stale=await open(invite,'Rally')
  await stale.waitForSelector('#note:has-text("expired")')
  const fresh=await copy(moved,'#copy','join')
  assert.ok(fresh!==invite)
  const replacement=await open(fresh,'Rookie')
  await moved.waitForSelector('#badge:has-text("4 / 4")')
  await moved.click('#manage')
  await confirm(moved,moved.getByRole('button',{name:'Make Rookie host'}))
  await moved.waitForSelector('h1:has-text("Host transferred")')
  await replacement.waitForSelector('#manage')
  await reload(replacement,'#manage')
  await replacement.waitForSelector('#badge:has-text("3 / 4")')
  await replacement.click('#manage')
  await confirm(replacement,replacement.locator('#closeRoom'))
  for(const p of [back,three,replacement])await p.waitForSelector('h1:has-text("Room closed")')
  assert.deepEqual(errors,[])
  console.log('Expired invitation rejected, replacement admitted, guest promoted and room closed')
}finally{
  await browser?.close()
  server.close()
}
