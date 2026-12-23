import {heroes,paint,clamp,rules,attacks,distance,braceThreat,dashPhase} from './game.js'
import {depth,radius,world,lanes,project,unproject,posts,half,row} from './arena.js'
const ink='#131733',pale='#fff9df',iris='#271e49'
export const shieldColors=['#77dfff','#ffdf6a','#ffa548','#ff6960']
const cracks=['M-29 -40L-9 -17L-19 -9L-9 8','M39 -24L12 -8L19 5L2 12','M-16 43L-3 19L-13 11L-9 8M12 -8L-9 -17']
let c
function layer(w,h,s=1){
 const el=document.createElement('canvas')
 el.width=w*s;el.height=h*s;c=el.getContext('2d')
 c.scale(s,s);c.lineJoin='round';c.lineCap='round';return el
}
function fill(path,color,stroke=ink,w=0){
 const p=new Path2D(path)
 if(color){c.fillStyle=color;c.fill(p)}
 if(w){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function circ(x,y,r,color,s=null,w=0,b=r){
 c.beginPath();c.ellipse(x,y,r,b,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 if(w){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
}
function line(x,y,u,v,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function txt(t,x,y,size,col=pale,align='center',font='Display'){
 c.textAlign=align;c.font=size+'px '+font;c.fillStyle=col;c.fillText(t,x,y)
}
function box(x,y,w,h,bg,r=8){c.fillStyle=bg;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
const hi=['#fba56b','#d87a42','#ffbc81','#f69655','#d47449','#ffaa68','#ff8551','#ed8c50']
const hairstyles=[
 'M-43 0 Q-59 -19 -52 -37 L-65 -35 Q-61 -55 -35 -65 L-54 -68 Q-26 -84 -3 -77 L-13 -88 Q9 -87 19 -78 L15 -88 Q53 -82 56 -51 Q75 -37 66 -17 L45 -25 L42 -43 Q13 -23 -14 -35 L-15 -27 L-29 -10 L-30 5 Z',
 'M-44 13 Q-66 -17 -52 -37 C-51 -77 3 -99 32 -69 Q63 -65 61 -26 Q37 -26 27 -44 Q7 -24 -21 -30 Q-33 -20 -32 1 Z',
 'M-45 6 Q-81 -6 -58 -36 Q-74 -56 -42 -65 C-46 -89 -11 -95 2 -81 Q28 -95 38 -73 Q74 -73 61 -42 Q77 -19 52 -17 L40 -35 L25 -25 L18 -38 Q-10 -19 -27 -31 L-28 -4 Z',
 'M-48 8 Q-67 -30 -45 -53 Q-39 -78 -8 -76 Q29 -93 49 -59 Q69 -46 60 -17 L35 -40 Q15 -12 -9 -14 L-3 -30 L-32 -6 L-27 5Z',
 'M-44 11 L-51 -34 Q-49 -62 -23 -65 L-24 -75 Q-1 -88 17 -76 Q50 -82 61 -53 Q58 -39 44 -35 Q37 -36 31 -47 Q-5 -35 -22 -45 L-32 6Z',
 'M-45 5 Q-62 -21 -49 -49 Q-38 -72 -9 -70 L-33 -91 Q-7 -92 21 -79 L16 -91 Q57 -79 63 -44 L53 -47 L43 -33 L36 -44 Q23 -22 -11 -22 L1 -39 Q-15 -37 -30 -18 L-27 3Z',
 'M-47 13 Q-70 -43 -35 -63 Q1 -80 30 -68 Q70 -57 57 -16 L35 -44 L29 -24 L20 -39 L9 -20 L4 -32 Q-27 -21 -28 3Z',
 'M-45 10 Q-73 -10 -56 -41 Q-42 -72 -10 -72 Q29 -84 51 -58 L64 -26 L37 -40 L45 -27 L5 -39 L10 -29 L-28 -31 L-31 5 Z'
]
function figure(id,stride=0,reaching=false){
 const {light:L,dark:D,skin:S}=heroes[id],H=hi[id],hair=['#212544','#2b183d','#353060','#132745','#341e36','#3d2046','#551739','#232448'][id]
 const outline=(d,col,w=4)=>fill(d,col,ink,w)
 if(id===1||id===6){
   outline(id===1?'M-20 -49 Q-64 -120 -103 -50 Q-112 -25 -139 -25 Q-112 -1 -70 -24 Q-55 -46 -20 -49':'M-28 -31 C-50 -89 -94 -82 -94 -47 C-94 -18 -75 -17 -109 15 Q-58 20 -52 -4 Q-69 -40 -28 -31',hair)
   fill('M-48 -56 Q-89 -80 -94 -42 Q-73 -68 -48 -56',D)
 }
 if(id===3){circ(-30,-62,31,hair,ink,5);circ(-33,-73,19,'#395181');line(-59,-48,-33,-69,L,9)}
 if(id===7)outline('M-38 -33 Q-69 -3 -68 25 L-83 57 L-17 68 L-11 9Z',hair)
 c.save();c.translate(stride*22,Math.min(0,stride*17))
   outline('M-29 76 L10 81 L-39 128 L-68 124 L-42 97Z',iris)
   outline('M-45 108 L-36 123 L-46 135 L-87 134 L-79 121 L-60 115Z',D)
   fill('M-71 122 L-59 121 L-65 128 L-81 131Z',L)
 c.restore();c.save();c.translate(-stride*22,Math.min(0,-stride*17))
   outline('M-4 76 L38 80 L59 121 L26 124 L12 106 L-19 99Z',ink)
   outline('M29 115 L59 113 L65 122 Q88 122 87 138 L30 138Z',L)
   fill('M35 117 L51 116 L43 130 L31 131Z',D);line(35,136,80,136,pale,4)
 c.restore()
 // windblown collar, suit and forearms
 outline('M-8 27 Q-66 22 -100 5 L-91 26 L-126 30 Q-79 48 -17 47Z',D)
 fill('M-9 29 Q-49 27 -92 14 L-82 26 L-96 32Z',L)
 outline('M-11 19 L28 29 Q54 50 44 89 L-37 93 Q-50 53 -11 19',D)
 fill('M-24 37 L4 55 L37 39 L45 58 L11 85 L-21 77Z',ink)
 fill('M-11 41 L14 56 L38 42 L37 49 L13 70 L-16 52Z',L)
 c.save();c.translate(-stride*12,0)
 outline('M-28 36 Q-55 29 -69 71 L-45 86 L-17 56Z',D)
 outline('M-68 58 L-38 77 L-52 94 L-82 82Z',L)
 outline('M-81 74 Q-103 85 -85 101 L-65 103 L-55 89Z',iris)
 fill('M-46 43 L-63 60 L-50 61 L-33 46Z',L)
 c.restore();c.save();c.translate(37,49);c.rotate(reaching?-.42:stride*.22);c.scale(reaching?1.32:1,1);c.translate(-37,-49)
 outline('M31 46 L54 59 L71 37 L84 60 L58 84 L36 76Z',D)
 outline('M55 51 L75 70 L90 55 L67 32Z',L)
 outline('M66 32 L76 18 L95 15 L105 33 L88 52Z',iris)
 line(78,24,92,22,L,4)
 c.restore()
 outline('M-28 15 L22 19 L35 33 L7 46 L-35 30Z',L)
 // face and cast shadow
 outline('M-41 -36 Q-2 -76 45 -46 L51 -9 L49 13 Q44 30 16 34 Q-24 36 -35 10Z',S)
 fill('M-21 -34 L41 -44 L48 -6 L44 10 L34 24 L24 26 L-3 17 L-16 7Z',H)
 circ(-33,0,14,S,ink,4);circ(-32,0,7,H)
 if([1,3,6,7].includes(id)){circ(-36,11,5,L,ink,2);line(-36,13,-37,21,L,3)}
 // eyes and brows
 for(const far of [0,1]){
   c.save();c.translate(far?37:1,-3);c.scale(far?-.65:1,1)
   fill('M-14 -7 L12 0 Q0 15 -10 6Z',pale,ink,2)
   circ(4,1,5,ink);circ(6,-1,1.6,pale)
   fill('M-17 -15 L13 -5 L12 0 L-14 -8 L-20 -6Z',ink);c.restore()
 }
 fill('M22 1 L29 8 L19 10Z',S)
 if(id===4||id===7)fill('M-22 6 L1 19 L11 13 L37 13 L42 18 L48 8 L46 24 L29 37 L5 37 L-19 23Z',hair)
 fill('M3 14 Q17 19 34 14 Q19 33 3 14',ink)
 fill('M10 17 Q18 19 30 16 Q21 21 12 20Z',pale)
 outline(hairstyles[id],hair,4)
 fill('M-43 -38 Q-33 -68 17 -64 L5 -57 L36 -57 Q-6 -55 -22 -39 L-19 -48Z',id===6?D:'#52507a')
 if(id===0||id===1||id===6){
   outline('M-46 -30 Q-5 -39 49 -30 L51 -18 Q-9 -24 -44 -14Z',L,3)
   fill('M-42 -24 L1 -30 L-22 -21 L-43 -17Z',D)
   fill('M25 -31 L17 -24 L25 -24 L20 -16 L37 -28 L28 -27 L32 -31Z',ink)
 }
 if(id===2){
   outline('M-44 -26 Q-54 -60 -31 -70 Q17 -89 50 -55 L49 -28Z',D)
   outline('M-44 -27 Q20 -43 84 -33 L58 -20 L-6 -22Z',L)
   fill('M21 -65 L28 -54 L25 -46 L16 -49 L15 -55Z',pale)
 }
 if(id===4||id===5){
   fill('M-23 -55 L-1 -68 L41 -59 L15 -58 L4 -47 L3 -57Z',L)
   circ(-40,-6,20,D,ink,4);circ(-40,-6,13,ink);circ(-40,-6,7,L)
 }
 if(id===7||id===3){
   outline('M-25 -15 L56 -16 L52 5 L35 10 L21 2 L11 11 L-18 7Z',D,3)
   fill('M-20 -10 L35 -12 L17 -6 L-16 1Z M26 -4 L51 -11 L45 0 L34 5Z',L)
   fill('M-4 -12 L4 -12 L-6 7 L-14 6Z',pale)
 }
 if(id===5)fill('M-36 -55 L-55 -83 L-24 -68 L-27 -79 L15 -66Z',L,ink,3)
 if(id===6){circ(-24,-64,16,D,ink,4);line(-33,-68,-12,-79,L,5)}
}
const sprites=heroes.map(()=>new Map())
function sprite(id,frame){
 const sheet=sprites[id]
 if(!sheet.has(frame)){
  const saved=c,el=layer(280,266,1.25)
  c.translate(139,108)
  figure(id,frame===8?0:Math.sin(frame*Math.PI/4),frame===8)
  sheet.set(frame,el);c=saved
 }
 return sheet.get(frame)
}
let viewport
function camera(canvas){
 const w=canvas.clientWidth,h=canvas.clientHeight
 const portrait=h>w,short=h<=540&&!portrait
 const density=Math.min(2,window.devicePixelRatio||1,2300/w)
 const key=[w,h,density,document.querySelector('#ground').hidden].join()
 if(viewport?.key===key)return viewport
 canvas.width=Math.round(w*density);canvas.height=Math.round(h*density)
 const controls=document.querySelector('#target').getBoundingClientRect()
 const reserved=portrait?h-controls.top+11:short?27:Math.min(h*.1,102)
 const upper=portrait?Math.min(185,h*.26):short?92:Math.max(165,h*.25)
 const clock=document.querySelector('#clock').getBoundingClientRect()
 // Even a runner at the far edge needs headroom below announcements.
 const eventTop=clock.bottom+(short?17:Math.max(23,h*.034))
 const halfText=short?14:clamp(h*.026,16,30)
 const headroom=.086
 const available=h-reserved
 const width=portrait?w*.91:w-Math.min(380,w*.29)
 const size=Math.max(1,Math.min(width,(available-upper)/depth,
   (available-eventTop-halfText)/(depth+headroom)))
 const cy=clamp(h*.565,Math.max(upper,eventTop+halfText+headroom*size)+size*depth/2,available-size*depth/2)
 const eventY=portrait?Math.min(h*.26,cy-size*(depth/2+headroom)-halfText):eventTop
 document.querySelector('#match').style.setProperty('--event',eventY+'px')
 viewport={cx:w/2,cy,scale:size/(2*radius),key,density}
 return viewport
}
export function pickTarget(canvas,g,me,x,y){
 const view=camera(canvas),rect=canvas.getBoundingClientRect()
 const spot=unproject(view,x-rect.x,y-rect.y+view.scale*50)
 const metric=p=>Math.hypot(spot.x-p.x,(spot.y-p.y)*depth)
 return g.p.filter(p=>p.team!==g.p[me].team&&!p.out&&metric(p)<Math.max(63,20/view.scale))
  .sort((a,b)=>metric(a)-metric(b))[0]
}
export function render(canvas,g,me,pin){
 const view=camera(canvas)
 c=canvas.getContext('2d')
 c.setTransform(view.density,0,0,view.density,0,0)
 c.clearRect(0,0,canvas.clientWidth,canvas.clientHeight)
 scenery(view,g,me)
 battle(view,g,me,pin)
}

// Draw the high-detail stonework once, separately from the moving sprites.
function plateau(){
 const el=layer(1120,1020,1.5)
 c.translate(560,365)
 let seed=8621
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const {PI,cos,sin}=Math
 const grade=(a,b,...stops)=>{
  const color=c.createLinearGradient(0,a,0,b)
  stops.forEach((tone,i)=>color.addColorStop(i/(stops.length-1),tone))
  return color
 }
 const poly=(color,...xy)=>{
  c.beginPath()
  for(let j=0;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1])
  c.closePath();c.fillStyle=color;c.fill()
 }
 // Irregular basalt shelf and foliage below the cut sandstone lip.
 c.save()
 const mask=c.createLinearGradient(0,315,0,630)
 mask.addColorStop(0,'#000');mask.addColorStop(.6,'#000b');mask.addColorStop(1,'#0000')
 for(let x=-472;x<472;){
  const width=10+random()*55
  const top=303*Math.sqrt(1-(x/500)**2)-60
  const height=490+random()*75
  const dx=-x*.1
  poly(grade(top,top+height,'#454350','#463d51','#53516e','#807ca0'),x,top,x+width,top,x+width+dx,top+height,x+dx,top+height+33)
  for(let n=0;n<13;n++){
   const u=x+width*random()
   poly(['#c9976630','#1f213e77','#86798480','#222d4355'][n%4],u,top,u+width*.22,top+1,u+dx,top+height*random())
  }
  x+=width*.8
 }
 function plant(x,y,r){
  for(let j=0;j<22;j++){
   const a=random()*PI*2,b=random()*r
   const size=r*(.1+random()*.22)
   const px=x+cos(a)*b,py=y+sin(a)*b*.67
   circ(px,py,size,'#1b3541')
   circ(px+1,py-size*.36,size*.83,random()>.5?'#315653':'#454e43')
   circ(px+2,py-size*.68,size*.46,random()>.5?'#9c9954':'#637942')
  }
 }
 for(let j=0;j<370;j++){
  const a=random()*PI,r=410+random()*70
  plant(cos(a)*r,sin(a)*r*depth+50+random()*150,random()*18+4)
 }
 c.globalCompositeOperation='destination-in'
 rect(-560,-365,1120,1020,mask)
 c.restore()
 // Two offset rows of stone fascia.
 for(let row=1;row>=0;row--){
  const rad=radius-row*6
  for(let i=-1;i<32;i++){
   const a=clamp((i+row*.5)/32,0,1)*PI,b=(i+1+row*.5)*PI/32
   const x=rad*cos(a),y=depth*rad*sin(a)+row*25
   const u=rad*cos(b),v=depth*rad*sin(b)+row*25
   poly('#49323e',x,y-8,u,v-8,u,v+29,x,y+29)
   const light=cos(a)*10+random()*8
   poly(grade(y-12,y+26,'#d6ad7e','hsl(24 25% '+(52+light-row*13)+'%)','#59404a'),x-1,y-9,u+1,v-9,u+1,v+24,x-1,y+24)
   line(x-1,y+1,x-1,y+23,'#ffe4a74a',2)
   for(let k=0;k<60;k++){
    const mix=random()
    circ(x+(u-x)*mix,y+(v-y)*mix+random()*21,random()*1.4,'#351e3a35')
   }
   if(random()<.56)plant(x,y+31,5+random()*10)
  }
 }
 c.save();c.scale(1,depth)
 circ(0,0,radius,'#614539')
 for(let row=0;row<11;row++){
  const inner=row*46,outer=Math.min(radius,(row+1)*46)
  const count=Math.max(5,Math.round((inner+outer)*PI/71))
  const step=2*PI/count,offset=row*.712
  for(let j=0;j<count;j++){
   const a=j*step+offset,b=a+step
   c.beginPath();c.arc(0,0,outer-1,a,b);c.arc(0,0,inner+.6,b,a,true);c.closePath()
   c.fillStyle='hsl('+(31+random()*6)+' '+(37+random()*14)+'% '+(row===10?63+random()*13:75+random()*8)+'%)'
   c.fill();c.strokeStyle='#6c5240a1';c.lineWidth=1.4;c.stroke()
   c.beginPath();c.arc(0,0,outer-3,a,b);c.strokeStyle='#fff9d770';c.lineWidth=2.4;c.stroke()
   if(random()<.54){
    let x=outer*cos(a),y=outer*sin(a)
    for(let n=0;n<4;n++){
     const u=x-cos(a)*6+random()*9-4,v=y-sin(a)*6+random()*9-4
     line(x,y,u,v,'#62433166',1.6-n*.32);x=u;y=v
    }
   }
  }
 }
 for(let i=0;i<15500;i++){
  const r=Math.sqrt(random())*radius,t=random()*2*PI
  circ(r*cos(t),r*sin(t),random()*1.8,i%2?'#44364c29':'#fffee637',null,0,random()*1.3)
 }
 for(const r of [85,97,102,409,416,452,493]){
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle=r===416?'#fff2bf91':'#704d407a';c.lineWidth=r===409?4:2;c.stroke()
 }
 for(let i=0;i<88;i++){
  c.rotate(2*PI/88)
  if(i%11===0)fill('M-12 -433L0 -448L12 -433L0 -418Z','#a16c3b','#ffe4a4',2)
  else line(0,-425,0,-440,'#7b523786',2.5)
 }
 circ(0,0,60,'#b9986670','#8f6f4e',3)
 fill('M-3 -46H29L6 -10H26L-25 47L-8 9H-29Z','#855c4382','#ffe09f',2)
 const sun=c.createLinearGradient(-420,330,385,-360)
 sun.addColorStop(0,'#6f5e895c');sun.addColorStop(.47,'#fff3df12');sun.addColorStop(1,'#ffe49e6b')
 circ(0,0,radius,sun)
 for(let j=0;j<280;j++){
  const theta=random()*PI*2,r=492+random()*11
  for(let k=0;k<6;k++){
   const x=r*cos(theta)+random()*7-3,y=r*sin(theta)+random()*9-5
   circ(x,y,random()*3.5,random()<.6?'#516338ba':'#7a7837c0')
  }
 }
 c.restore()
 return el
}
let stones
const unitView={cx:0,cy:0,scale:1}
const groundPoint=p=>project(unitView,p)
function divider(g,cross){
 const [a,b]=posts(g.court,cross).map(groundPoint)
 const {x,y}=a,u=b.x,v=b.y
 line(x+2,y+5,u+2,v+5,'#5b40355e',9)
 line(x,y,u,v,'#754630',9);line(x,y,u,v,'#e4a33d',6)
 line(x,y-1.5,u,v-1.5,'#fff0a5',2.5)
 const moving=cross?g.court.goalV-g.court.v:g.court.goalU-g.court.u
 if(moving){
  const axis=groundPoint(cross?world(0,Math.sign(moving)):world(Math.sign(moving),0))
  c.save();c.lineJoin='round'
  for(const t of [.1,.3,.5,.7,.9]){
   c.save();c.translate(x+(u-x)*t,y+(v-y)*t)
   c.rotate(Math.atan2(axis.y,axis.x))
   c.translate(11+Math.sin(g.time*15)*4,0)
   fill('M0 -11L16 0L0 11L4 0Z','#fff2a7','#795122',2)
   c.restore()
  }
  c.restore()
 }
 for(const loc of [a,b]){
  c.save();c.translate(loc.x,loc.y)
  circ(0,1,19,'#3425397a',null,0,10)
  box(-12,-20,24,23,'#704935',3)
  for(const y of [0,-7,-17])circ(0,y,14,'#bf8747','#573a38',2,6)
  circ(0,-19,13,'#ffe4a0','#643e21',2,7);circ(0,-20,7,'#437076',null,0,4)
  c.restore()
 }
}
function scenery(view,g,me){
 const canvasContext=c
 if(!stones)stones=plateau()
 c=canvasContext
 c.save();c.translate(view.cx,view.cy);c.scale(view.scale,view.scale)
 c.drawImage(stones,-560,-365,1120,1020)
 const {u,v}=g.court,axis=world(1,0)
 c.save();c.scale(1,depth)
 c.beginPath();c.arc(0,0,radius,0,2*Math.PI);c.clip()
 c.rotate(Math.atan2(axis.y,axis.x))
 // The colored rim and clipped bands use the exact same chords as movement.
 for(const i of (g.mode==='solo'?[0,1,2,3]:[0,2])){
  const col=paint(g.mode,i)
  c.save();c.beginPath()
  c.rect(u,g.mode==='duo'?-radius:v,half(i)*2*radius,g.mode==='duo'?2*radius:row(i)*2*radius)
  c.clip()
  c.beginPath();c.arc(0,0,485,0,Math.PI*2)
  c.lineWidth=12;c.strokeStyle=col+'bd';c.stroke()
  if(u)rect(0,-radius,u,2*radius,col+'35')
  if(v)rect(-radius,0,2*radius,v,col+'35')
  c.restore()
 }
 c.setLineDash([9,10])
 if(u)line(0,-radius,0,radius,'#48303885',3)
 if(v)line(-radius,0,radius,0,'#48303885',3)
 c.setLineDash([])
 const local=g.p[me]
 if(!local.out&&Math.hypot(local.x,local.y)>375){
  const pos=lanes(local),a=Math.atan2(pos.v,pos.u)
  c.beginPath();c.arc(0,0,462,a-.22,a+.22)
  c.strokeStyle='#be322d';c.lineWidth=13;c.stroke()
  c.strokeStyle='#ffe599';c.lineWidth=4;c.stroke()
 }
 c.restore()
 if(g.mode==='solo')divider(g,true)
 divider(g,false);c.restore()
}
function body(p,time,alpha=1){
 const casting=p.cast>0&&!p.push&&!p.brace
 const frame=p.push?6:p.brace?2:casting&&p.cast<.19?8:Math.round(p.run*4/Math.PI)%8
 const jump=p.run?Math.abs(Math.sin(p.run))*7:Math.sin(time*3+p.i)*1.6
 c.save();c.globalAlpha=alpha
 c.scale(p.face,1)
 const launch=casting?Math.sin(Math.PI*Math.min(1,p.cast/.26)):0
 const prep=casting?Math.max(0,(p.cast-.13)/attacks[p.id].wind):0
 const lift=p.push?Math.sin(p.push.t*Math.PI):0
 c.translate(launch*10-prep*8,prep*9-jump-lift*22+(p.brace?9:0))
 c.rotate(launch*.14-prep*.11-lift*.58+(p.brace?.19:p.run?.065:0))
 c.drawImage(sprite(p.id,frame),-69.5,-123,140,133)
 c.restore()
}
function athlete(g,p,me){
 const {x,y}=groundPoint(p),color=paint(g.mode,p.i),mine=p.i===me
 c.save();c.translate(x,y)
 if(p.push){
  // A short skid and stone chips follow the impulse along the floor.
  const {x:dx,y:dy,t}=p.push
  const len=Math.min(95,Math.hypot(dx,dy*depth)*t*(2-t))
  c.save();c.rotate(Math.atan2(dy*depth,dx))
  for(let j=0;j<6;j++){
   const v=(j%2?1:-1)*(10+4*j),u=-len*(.4+j*.12)
   line(u,v,-4,v,'#66443366',3)
   circ(u,v-10*Math.sin(t*Math.PI),3+j%3,'#bd936b','#573c33',1.6,3)
  }
  c.restore()
 }
 const phase=dashPhase(p)
 const burst=Math.max(0,(p.dash-rules.dashCooldown+rules.evadeWindow)/rules.evadeWindow)
 const e=burst&&g.echoes.find(e=>e.o===p.i)
 if(e){
  const old=groundPoint(e)
  for(let k=-1;k<=1;k++){
   const h=-33+k*17
   line(old.x-x,old.y-y+h,0,h,color+'90',7*burst)
  }
 }
 circ(-4,3,51,'#32203747',null,0,19)
 circ(0,0,47,'#37263963','#302233',8,16)
 circ(0,0,47,color+'48',color,5,16)
 if(mine)circ(0,0,54,'#ffffff09','#fff9dd',3.5,20)
 if(p.guard>0){
  circ(0,-48,58,p.flash?'#ff563743':'#ffffff33',p.flash?'#ff6439':pale,4)
 }
 if(phase){
  const rim=phase==='evade'?'#cbffff':'#ceb7ff'
  c.save();c.translate(0,-44);c.rotate(p.face*-.48)
  for(const k of [-1,1]){
   c.scale(-1,-1)
   fill('M-36 -38Q-78 8 -24 57Q-90 21 -36 -38Z',rim)
  }
  c.restore()
 }
 body(p,g.time,phase==='evade'?.57:1)
 if(p.brace){
  c.save();c.scale(p.face,1);c.translate(55,-41);c.scale(.77,.77)
  const shield='M0 -54L42 -34V-4Q42 33 0 53Q-42 33 -42 -4V-34Z'
  const tint=shieldColors[p.wear]
  fill(shield,tint+'ce',ink,11);fill(shield,null,p.perfect?pale:tint,p.perfect?7:4)
  if(!p.wear)fill('M-24 -13L-2 7L25 -21L26 -4L0 25L-24 4Z','#ebfeff','#174258',3)
  for(let j=0;j<p.wear;j++)fill(cracks[j],null,ink,6)
  c.restore()
 }
 if(p.flash>0){
  c.globalAlpha=Math.min(.85,p.flash*4)
  for(let k=0;k<7;k++){
   const a=k*2*Math.PI/7,r=48+(1-p.flash/.28)*29
   line(Math.cos(a)*r,-48+Math.sin(a)*r,Math.cos(a)*(r+13),-48+Math.sin(a)*(r+13),'#fff3ab',4)
  }
 }
 c.restore()
}
function mark(g,me,pin){
 const q=g.p[pin]
 if(!q||q.out)return
 const {x,y}=groundPoint(q)
 // One short guide for a whole cast, even if the power launches a fan.
 const cast=g.shots.find(s=>s.o===me&&s.target===pin&&s.age<0)
 if(cast){
  const start=groundPoint(cast)
  line(start.x,start.y,x,y,'#4023399e',5)
  line(start.x,start.y,x,y,'#fff29e',2.5)
 }
 const r=64+Math.sin(g.time*6)*2
 circ(x,y,r,'#ffe35a26',ink,10,25)
 circ(x,y,r,'#0000','#ffd549',6,25)
}
function aim(g,me,pin){
 const p=g.p[me]
 if(p.out)return
 const q=g.p[pin]
 if(q&&!q.out){
  const {x,y}=groundPoint(q)
  c.save();c.translate(x,y-120+3*Math.sin(g.time*6))
  fill('M-22 -22L0 -15L22 -22L0 6Z','#ffd549',ink,5)
  fill('M-15 -18L0 -13L15 -18L0 -9Z',pale)
  c.restore()
 }
 const {x,y}=groundPoint(p)
 c.save();c.translate(x,y)
 const ready=braceThreat(g,p,g.roundTrip)
 box(-37,27,74,33,ready?'#83ffe2':'#151627',5)
 fill('M-9 29L0 19L9 29Z',ink)
 txt('YOU',0,52,27,ready?ink:pale)
 c.restore()
}
// Shots use ground coordinates for collision. A moving shadow anchors the arc.
function power(s,g){
 const {x,y}=groundPoint(s),r=s.r
 const {light,dark}=heroes[s.id],teamColor=paint(g.mode,s.o)
 const wind=attacks[s.id].wind
 if(s.age< -wind)return
 const phase=s.age*17
 const remaining=distance(g.p[s.target],s)
 const air=Math.sin(Math.PI*Math.max(0,s.age)*s.spd/(remaining+Math.max(0,s.age)*s.spd||1))
 const lift=air*[26,62,36,0,3,12,26,0][s.id]
 c.save();c.translate(x,y)
 if(s.age>=0)circ(0,-1,r,'#39204444',null,0,r*.4)
 c.translate(0,-47-lift);c.rotate(Math.atan2(Math.sin(s.a)*depth,Math.cos(s.a)))
 if(s.age<0){
  const charge=1+s.age/wind
  c.translate(33+charge*13,0)
  c.rotate(phase*.66)
  for(let k=0;k<3;k++){
   c.rotate(Math.PI*2/3)
   fill('M-10 -33Q20 -35 28 -5Q18 -24 -10 -26Z',light,dark,2)
  }
  circ(0,0,6+charge*14,dark,ink,2)
  circ(0,0,4+charge*11,light,pale,3)
  c.restore();return
 }
 // Each power keeps its own silhouette. The short wake identifies its side.
 const tail=Math.min(1,s.age*12)
 c.save();c.scale(tail,1)
 fill('M0 -13 Q-28 -11 -99 0 Q-27 11 0 13Z',teamColor+'c9')
 line(-71,0,-6,0,pale,3)
 c.restore()
 if(s.id===0){
  circ(0,0,r,dark,ink,3);circ(-2,-3,r-4,light)
  c.rotate(phase)
  fill('M-9 -14Q9 0 -9 14M0 -16Q17 0 0 16',null,ink,2.5)
  circ(6,-8,3,pale)
 }else if(s.id===1){
  c.save()
  for(let j=0;j<7;j++){
   c.rotate(.32*Math.sin(phase+j))
   line(0,0,-13,0,ink,3)
   if(j%2)fill('M0 0L-7 -10L6 -10L0 0L-6 10L6 10Z',j===3?dark:light,ink,1.5)
   c.translate(-13,0)
  }
  c.restore()
  fill('M-23 0L0 -22L22 0L0 22Z',light,ink,3)
  fill('M0 0L0 -21L21 0L0 0L0 21L-22 0Z',dark)
  line(-22,0,20,0,ink,2);line(0,-21,0,21,ink,2)
 }else if(s.id===2){
  fill('M-62 2Q-40 -1 -17 -11Q7 -20 14 -1Q8 19 -14 11Z',light,'#145496',3)
  fill('M-33 5Q-4 10 10 -3Q7 14 -33 5Z',dark)
  circ(3,-4,4,pale)
  for(let j=0;j<4;j++)circ(-31-j*10,Math.sin(phase+j*2)*13,4-j*.5,pale,dark,1.5)
 }else if(s.id===3){
  c.scale(1,.78);c.rotate(phase)
  circ(0,0,r+3,dark,ink,3);circ(0,0,r-2,light,pale,2)
  circ(0,0,7,ink,pale,2)
  for(let j=0;j<4;j++){c.rotate(Math.PI/2);circ(0,12,2,ink)}
 }else if(s.id===4){
  circ(0,0,r,dark+'35',ink,6);circ(0,0,r,'#0000',light,4)
  for(let k=0;k<3;k++){
   const wave=(s.age*1.9+k/3)%1
   circ(0,0,wave*r,'#0000',dark,4)
   c.beginPath();c.arc(0,0,wave*r+2,-1.17,1.17);c.strokeStyle=pale;c.lineWidth=3;c.stroke()
  }
 }else if(s.id===5){
  c.scale(1,1+.18*Math.cos(phase*3))
  fill('M-76 6L-28 -18L-32 -6L8 -14L2 -6L22 -3L-20 16L-15 5Z',light,ink,3)
  line(-35,1,7,-5,pale,4)
 }else if(s.id===6){
  c.scale(r/20,r/20)
  fill('M-102 -20Q-87 0 -41 -11L-56 -29Q-6 -14 7 -18Q34 2 7 19Q-11 26 -81 22L-58 11Z','#ff6622','#971e34',3)
  fill('M-61 -8Q-42 6 -21 -3L-25 -14Q18 -4 15 4Q11 22 -61 -8Z','#ffdd45')
  circ(4,0,9,pale)
  for(let j=0;j<4;j++)circ(-55-j*14,Math.cos(phase+j)*24,4-j*.6,'#ffad41','#bb3719',1)
 }else{
  for(const k of [-1,1]){
   line(-104,10*k,0,10*k,dark,5);line(-81,10*k,0,10*k,pale,2)
  }
  fill('M-47 -10L7 -10L23 0L7 10L-47 10L-36 0Z',light,ink,3)
  fill('M-32 -8L-21 0L-32 8H-17L-6 0L-17 -8Z',dark)
  circ(5,0,5,pale)
 }
 c.restore()
}
function impact(g,f){
 const {x,y}=groundPoint(f),out=f.victim!=null,save=f.owner!=null
 const t=clamp(1-f.ttl/(out?1.15:save?.59:.52),0,1)
 const col=f.evaded?'#cbffff':f.grazed?'#ceb7ff':f.blocked||save?'#89ffe1':out?f.c:heroes[f.id].light
 c.save();c.translate(x,y);c.globalAlpha=Math.min(1,2*(1-t))
 const r=18+Math.sqrt(t)*(out?95:59)
 circ(0,0,r,col+'30',col,4,r*.37)
 for(let j=0;j<10;j++){
  const a=j*Math.PI/5,d=r*(.87+j%3*.16)
  const u=Math.cos(a)*d,v=Math.sin(a)*d*.62
  if(f.id===2||out){
   circ(u,v-64*t*(1-t),4+j%4,col,pale,2)
  }else line(u*.7,v*.7-45,u,v-45,j%2?pale:col,5)
 }
 if(f.damage||f.evaded){
  const prefix=f.perfect?'PERFECT  ':f.blocked?'BLOCK  ':f.grazed?'GRAZE  ':''
  const label=f.evaded?'DODGE':prefix+'+'+f.damage+'%'
  const size=f.evaded?53:f.perfect?101:prefix?88:44
  // Leave the space above the head clear for the lock arrow.
  c.translate((x>0?-1:1)*(size+43),-103-49*t)
  box(-size,-26,size*2,36,ink,6)
  txt(label,0,2,28,prefix||f.evaded?col:pale)
 }
 c.restore()
 if(out){
  const fly=Math.min(1,t*1.6),hero=g.p[f.victim]
  c.save()
  c.translate(x+f.dx*260*fly,y-49+depth*f.dy*260*fly-108*Math.sin(Math.PI*fly)+175*fly**2)
  c.rotate((f.dx<0?-1:1)*fly*Math.PI*2)
  c.scale(1-.66*fly,1-.66*fly);c.translate(0,48)
  body({...hero,cast:0,run:0,push:null,brace:0},g.time,Math.min(1,(1-fly)*3))
  c.restore()
 }
}
function battle(view,g,me,pin){
 c.save();c.translate(view.cx,view.cy);c.scale(view.scale,view.scale)
 mark(g,me,pin)
 for(const e of g.echoes){
  if(e.ttl<=0)continue
  const {x,y}=groundPoint(e),p=g.p[e.o],col=paint(g.mode,e.o)
  c.save();c.translate(x,y)
  circ(0,-37,42,'#11284a5c',col,5,56)
  body(p,g.time,.44)
  fill('M0 -59L18 -53V-41Q18 -29 0 -18Q-18 -29 -18 -41V-53Z',col,ink,2)
  c.restore()
 }
 for(const p of [...g.p].sort((a,b)=>a.y-b.y))if(!p.out)athlete(g,p,me)
 aim(g,me,pin)
 for(const s of g.shots)power(s,g)
 for(const f of g.fx)impact(g,f)
 c.restore()
}
