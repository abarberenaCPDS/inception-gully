import {chromium} from 'playwright'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {arcade} from '../arcade.js'
let url=process.argv[2],server
if(!url){
  server=arcade().listen(0,'127.0.0.1')
  await once(server,'listening')
  url='http://127.0.0.1:'+server.address().port
}
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
try{
  const page=await browser.newPage({viewport:{width:390,height:844}})
  page.on('pageerror',console.error)
  await page.goto(new URL('/network/',url).href,{timeout:90000})
  await page.click('#start')
  await page.waitForSelector('#report',{timeout:60000})
  const report=await page.inputValue('#report')
  console.log(report)
  assert.match(report,/Complete/)
  assert.doesNotMatch(report,/Disconnected|Partial|Unavailable|Tab hidden/)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}finally{
  await browser.close()
  server?.close()
}
