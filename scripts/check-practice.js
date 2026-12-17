import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
const {version}=JSON.parse(await readFile('package.json'))
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
try{
  await mkdir('test-results',{recursive:true})
  for(const [width,height] of [[1280,800],[390,844],[844,390],[320,568]]){
    const page=await browser.newPage({viewport:{width,height},offline:true,hasTouch:width<900})
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.goto(new URL('../Gully Storm.html',import.meta.url).href)
    await page.evaluate(()=>document.fonts.ready)
    const versionLabel=page.locator('.semver:visible')
    assert.equal(await versionLabel.innerText(),'v'+version)
    assert.equal(await page.locator('.portrait').count(),8)
    await page.fill('#nickname','Abe')
    await page.click('.portrait:nth-child(3)')
    assert.deepEqual(await page.locator('.slotText span').allTextContents(),['Baarish','Yorker','Dhol','Patang'])
    await page.click('[data-mode=solo]')
    assert.equal(await page.locator('.slotText strong').last().innerText(),'Rival 3')
    await page.click('[data-mode=duo]')
    await page.click('#audioSettings')
    await page.check('#meeting')
    await page.click('#sample')
    await page.click('#audioDialog [data-close]')
    await page.reload()
    assert.equal(await page.inputValue('#nickname'),'Abe')
    assert.equal(await page.isChecked('#meeting'),true)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.screenshot({path:'test-results/setup-'+width+'.png',fullPage:true})
    await page.click('#go')
    assert.equal(await versionLabel.innerText(),'v'+version)
    await page.waitForFunction(()=>document.querySelector('#timer').textContent==='1:29')
    assert.equal(await page.locator('.player').first().textContent(),'Abe')
    await page.keyboard.press('x')
    await page.screenshot({path:'test-results/match-'+width+'.png'})
    await page.click('#leave')
    await page.waitForSelector('#setup')
    assert.deepEqual(errors,[])
    console.log(width,height,'practice passed')
    await page.close()
  }
}finally{await browser.close()}
