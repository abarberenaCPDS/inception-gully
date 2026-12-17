// Original monsoon valley matte. Optional local illustration tools only.
const {createCanvas}=require('@napi-rs/canvas')
const fs=require('node:fs')
let seed=3483
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const {cos,sin,PI,min,max,abs,floor,pow}=Math
const noiseGrid=Float32Array.from({length:65536},rand)
function noise(x,y){
 const ix=floor(x),iy=floor(y),i=ix+iy*256
 let a=x-ix,b=y-iy
 a*=a*(3-2*a);b*=b*(3-2*b)
 const n=noiseGrid
 return (n[i&65535]*(1-a)+n[(i+1)&65535]*a)*(1-b)+(n[(i+256)&65535]*(1-a)+n[(i+257)&65535]*a)*b
}
function fb(x,y){
 return noise(x,y)*.51+noise(x*2.1,y*2.1)*.25+noise(x*4.2,y*4.2)*.14+noise(x*8.7,y*8.7)*.07+noise(x*19,y*19)*.03
}
const unit=n=>min(1,max(n,0))
function scenic(w,h,tall){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d')
 const skyTop=tall?.26:.22, sunx=w*(tall?.64:.72),suny=h*skyTop
 function grad(x,y,a,b,...colors){
  const g=c.createLinearGradient(x,y,a,b)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 function fill(color){c.fillStyle=color;c.fill()}
 function dot(x,y,r,s,col){
  c.beginPath();c.ellipse(x,y,r,s,0,0,2*PI);fill(col)
 }
 function path(color,...pts){
  c.beginPath()
  for(let k=0;k<pts.length;k+=2)c.lineTo(pts[k],pts[k+1])
  c.closePath();fill(color)
 }
 function haze(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  dot(x,y,r,r,g)
 }
 c.fillStyle=grad(0,0,0,h*.64,'#436798','#c99eac','#ffd096','#a299b8','#6977a5')
 c.fillRect(0,0,w,h)
 haze(sunx,suny,w*.42,'#ffe7abef');haze(sunx,suny,w*.12,'#fff5b9fd')
 dot(sunx,suny,h*.045,h*.045,'#fff8d5')
 // Banks of soft cloud with warm upper rims and blue shadows.
 function clouds(base,scale,opacity,kind=0){
  const start=max(0,floor((base-.25)*h)),height=min(h-start,floor(.5*h))
  const plane=c.createImageData(w,height),d=plane.data
  for(let x=0;x<w;x++){
   const xx=x/scale+base*39
   let prev=0
   for(let j=0;j<height;j++){
    const y=j+start,yy=(y-h*base)/scale
    const u=xx+noise(xx*2,yy*2)*.12
    let v=yy+.24*(noise(xx,yy)-.5)
    let value=fb(u*1.8,v*2.5)
    const signal=kind===1?value-.48-abs(yy)*.21:value-.52+yy*.63
    const gain=unit(signal*8)
    const i=(j*w+x)*4
    const k=unit(.32+4*(signal-prev)+.53*gain-yy*.43+value*.4)
    prev+=.13*(signal-prev)
    if(!gain)continue
    const t=unit((k-.54)*2.1),sun=unit(1-abs(x-sunx)/(w*.53)),warm=sun*(1-base)*.8
    const edge=unit((signal-prev)*7)
    d[i]=103+110*t+warm*48+edge*45;d[i+1]=123+87*t+warm*30+edge*27;d[i+2]=167+64*t-warm*22+edge*5
    d[i+3]=255*gain*opacity*unit((height-j)/(h*.09))
   }
  }
  const buf=createCanvas(w,height);buf.getContext('2d').putImageData(plane,0,0)
  c.drawImage(buf,0,start)
 }
 clouds(.11,h*.3,.24,1)
 // Backlit ridgelines, broken into sun-facing facets.
 for(let j=0;j<6;j++){
  let last=0
  const base=(skyTop+.1+j*.043)*h
  const color=['#ba94a1','#997f99','#82789b','#5d6b91','#405279','#293e65'][j]
  for(let x=0;x<w;x++){
   const ridge=fb(x/h*3+j*4,13+j)+noise(x/46,30+j)*.045+noise(x/6,j)*.015
   const y=base-h*(.37*(ridge-.47)+pow(abs(x/w-.57)*1.55,2)*.18)
   c.fillStyle=color;c.fillRect(x,y,1.25,h)
   if((y-last)*Math.sign(sunx-x)>0){
    c.fillStyle='#ffdb9b47';c.fillRect(x,y,1.1,rand()*h*.023)
   }
   last=y
  }
  c.fillStyle=grad(0,base-h*.09,0,base+h*.065,'#fed0ac00','#ffcfab54','#cbbbd38c')
  c.fillRect(0,base-h*.09,w,h)
 }
 haze(sunx,suny,h*.23,'#ffd699be')
 clouds(.47,h*.36,.79)
 function leaves(x,y,r,col){
  for(let i=0;i<9;i++){
   const a=rand()*PI*2,z=r*rand(),size=r*(.19+rand()*.38)
   dot(x+cos(a)*z,y+sin(a)*z*.62,size,size*.68,col)
  }
 }
 function tree(x,y,size){
  const dx=(rand()-.45)*size*.47
  path('#283745',x-size*.055,y,x+dx,y-size,x+size*.055,y)
  for(let i=0;i<5;i++){
   const u=x+dx+(rand()-.5)*size*.85,v=y-size*(.54+i*.09)
   const r=size*(.16+.23*rand())
   path('#343346',x,y-size*.17,u,v,x,y-size*.32)
   leaves(u,v,r,'#173b4a');leaves(u+1,v-r*.25,r*.81,'#296061')
   leaves(u+3,v-r*.48,r*.62,rand()>.5?'#739269':'#5f8a67')
   leaves(u+r*.2,v-r*.55,r*.3,'#c2b66f')
  }
 }
 function mesa(center,top,span,height,hazeAmount,fall){
  const x0=center-span/2
  c.save()
  const surface=x=>top+(fb((x-x0)/span*6,top)*.15-.072+pow(abs((x-center)*2/span),7)*.13)*span
  const widths=[]
  for(let x=x0;x<x0+span;){
   const wid=span*(.03+rand()*.12),y=surface(x),lean=(rand()-.52)*span*.1
   const dark=rand()>.48?'#263857':'#32425e'
   const light=x<sunx?'#826563':'#485776'
   path(dark,x,y,x+wid,y-3,x+wid+lean,height+top,x+lean,height+top)
   for(let n=0;n<21;n++){
    const u=x+rand()*wid,l=rand()*height
    const tone=['#283647','#384c6a','#6b6170','#334968','#c1876e'][floor(rand()*5)]+'88'
    path(tone,u,y,u+rand()*wid*.5,y+5,u+lean*.52,y+l)
   }
   path(light,x,y-1,x+wid,y-4,x+wid*.66,y+span*(.01+rand()*.15))
   widths.push([x,y,wid]);x+=wid*.9
  }
  for(const [x,y,wid] of widths){
   for(let j=0;j<16;j++){
    const xx=x+wid*rand(),yy=y+span*(rand()*.058-.013)
    leaves(xx,yy,span*(.006+rand()*.025),['#1a3b48','#214856','#325957','#788866'][floor(rand()*4)])
   }
   if(rand()>.27)tree(x,y,span*(.061+rand()*.22))
   for(let j=0;j<14;j++){
    const xx=x+rand()*wid,yy=y+span*rand()*.28
    if(noise(xx/8,yy/21)>.59)leaves(xx,yy,span*.016,'#315852')
   }
  }
  if(fall){
   const x=center+span*fall,y=surface(x)+span*.02
   const water=grad(0,y,0,y+height*.8,'#fff8d4','#bddded','#c3d5ff58')
   for(let i=0;i<26;i++){
    const u=x+span*rand()*.09,lean=rand()*span*.07
    path(water,u,y+rand()*6,u+1+span*.015*rand(),y+4,u+lean+3,y+height*(.6+rand()*.4),u+lean-1,y+height*.8)
   }
   haze(x,y+height*.6,span*.35,'#d4eaff9f')
  }
  c.restore()
  c.fillStyle=grad(0,top-span*.08,0,top+height,'#a3accc00','#b6bddd5a','#cbd5eece')
  haze(center,top+height*.73,height*.56,'#c2caeda4')
  if(hazeAmount)haze(center,top,span*1.2,'#b1bce6'+hazeAmount)
 }
 mesa(.32*w,.405*h,.092*w,h*.36,'b0',.15)
 mesa(.774*w,.318*h,.092*w,h*.48,'aa',0)
 clouds(.56,h*.3,.77)
 mesa(.087*w,.35*h,.177*w,h*.69,'56',.16)
 mesa(.944*w,.437*h,.19*w,h*.61,'51',-.26)
 clouds(.72,h*.46,.85)
 mesa(-.02*w,.55*h,.24*w,h*.51,null,.22)
 mesa(1.027*w,.59*h,.26*w,h*.47,null,-.36)
 clouds(.87,h*.43,.94)
 clouds(1.02,h*.33,.91)
 // Painted paper kites in the valley. No characters or competition UI.
 for(const [xx,yy,sz,tilt] of [[.79,.224,.025,.36],[.845,.164,.014,.69],[.252,.276,.011,-.35],[.186,.382,.016,-.32]]){
  c.save();c.translate(xx*w,yy*h);c.rotate(tilt)
  const r=sz*h
  c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r*1.3,r*2,r,2*r,-1.7*r,4*r)
  c.strokeStyle='#f8db96';c.lineWidth=1.8;c.stroke()
  path('#b63d40',-r,0,0,-r,r,0,0,r*1.3)
  path('#ffbe47',-r,0,0,-r,0,0,r,0,0,r*1.3,0,0)
  path('#ffd69a',0,r,-r*.32,r*1.56,r*.27,r*1.56)
  c.restore()
 }
 haze(sunx,suny,h*.147,'#ffe4917c');dot(sunx,suny,h*.045,h*.045,'#ffefbec7')
 const data=c.getImageData(0,0,w,h)
 for(let i=0;i<data.data.length;i+=4){
  const shade=(rand()+rand()-1)*11
  for(let j=0;j<3;j++)data.data[i+j]+=shade
 }
 c.putImageData(data,0,0)
 return canvas
}
for(const [file,w,h] of [['valley',2080,1280],['clouds',1080,1920]]){
 const art=scenic(w,h,h>w)
 fs.writeFileSync('public/'+file+'.webp',art.toBuffer('image/webp',91))
}
