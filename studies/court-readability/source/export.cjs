// Optional media export with an existing Playwright installation. No game server.
const { chromium }=require('playwright')
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const output=resolve(process.argv[2]||'rendered')
const native=resolve(__dirname,'../frames')
for(const dir of [output,native])mkdirSync(dir,{recursive:true})
const source=readFileSync(resolve(__dirname,'../Court Study.html'),'utf8')
function exportFilm(){
 const sheet=document.createElement('canvas')
 sheet.width=1520;sheet.height=684
 const b=sheet.getContext('2d',{alpha:false})
 const stamp=(msg,x,y,size,color,style='Display')=>{
  b.font=size+'px '+style;b.fillStyle=color;b.fillText(msg,x,y)
 }
 const draw=(name,f)=>{
  const g=branches[name][f]
  b.fillStyle='#f7f4eb';b.fillRect(0,0,1520,684)
  b.imageSmoothingQuality='high'
  views.forEach(({el},i)=>{
   drawVersion(el,g,i)
   const x=22+i*498
   stamp(['ORIGINAL','A    QUIET ROOFTOP','B    NIGHT COURT'][i],x,41,35,i===1?'#593bcc':'#191a35')
   b.drawImage(el,x,56,480,264)
   b.drawImage(el,...focusArea,x,330,480,272)
  })
  b.fillStyle='#181932';b.fillRect(0,618,1520,66)
  stamp('GULLY STORM',22,661,30,'#ffe073')
  stamp('COURT STUDY    /    2V2',201,659,19,'#eeeafc','Barlow')
  const phase=f<90?'Opening rally':f<106?'Dhol winds up':f<158?'Incoming wave':f<180?name==='dash'?'Yorker dashes':'Yorker holds position':f<215?name==='dash'?'Echo blocks the shot':'Yorker loses one strip':'Return shot'
  stamp(name==='dash'?'ECHO DASH':'HOLD STILL',520,662,30,'#68ead1')
  stamp(phase,695,660,24,'#fff9e9','Barlow')
  b.fillStyle='#505068';b.fillRect(1120,647,375,7)
  b.fillStyle='#ffcf44';b.fillRect(1120,647,375*f/duration,7)
  return sheet
 }
 window.film=(name,f,stills=false)=>{
  const image=draw(name,f)
  return (stills?views.map(v=>v.el):[image]).map(el=>el.toDataURL('image/png').split(',')[1])
 }
 window.summary=['dash','hold'].map(r=>{
  const s=branches[r]
  return [s.findIndex(g=>g.echoes.length>0),s.findIndex(g=>g.fx.some(f=>f.text==='SAVE')),s.findIndex(g=>g.p[0].hits>0),s[300].p[0].hits]
 })
}
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage({offline:true})
  p.on('pageerror',e=>console.error(e))
  const html=source.slice(0,source.lastIndexOf('\nsetupUI()'))+'\n;('+exportFilm.toString()+')()\n</script></body></html>'
  await p.setContent(html)
  await p.waitForFunction(()=>!!window.film)
  const summary=await p.evaluate(()=>window.summary)
  assert.deepEqual(summary,[[158,179,-1,0],[-1,-1,180,1]])
  console.log('Dash and hold timing confirmed',summary)
  const render=(...args)=>p.evaluate(args=>window.film(...args),args)
  const stages=[['windup','dash',99],['incoming','dash',151],['dash','dash',169],['save','dash',187],['hit','hold',187],['return','dash',257]]
  for(const [shot,route,frame] of stages){
   const captures=await render(route,frame,true)
   captures.forEach((data,i)=>writeFileSync(resolve(native,shot+'-'+['baseline','a','b'][i]+'.png'),Buffer.from(data,'base64')))
  }
  let serial=0
  for(const route of ['dash','hold']){
   for(let i=0;i<300;i+=2){
    const [data]=await render(route,i)
    writeFileSync(resolve(output,String(serial++).padStart(3,'0')+'.png'),Buffer.from(data,'base64'))
   }
   console.log('Rendered',route,serial)
  }
 }finally{await b.close()}
})()
