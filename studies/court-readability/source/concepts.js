// This study only draws a scripted 2v2 rally. The production renderer draws the baseline.
const chalk='#fff6df', pool='#62e3cf', ember='#ff9474', gold='#ffda6b'
const sideColor=i=>i<2?pool:ember
const quietFloors=[]
function arcStroke(x,y,r,lo,hi,col,w){
 c.beginPath();c.arc(x,y,r,lo,hi);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function sky(){
 // Graphic skyline. Three broad planes, one water tank, a distant kite.
 const grad=c.createLinearGradient(0,0,0,144)
 grad.addColorStop(0,'#695b97');grad.addColorStop(.5,'#dd858d');grad.addColorStop(1,'#ffc37e')
 rect(0,0,1200,150,grad)
 circ(947,98,85,'#ffdb9021');circ(947,98,59,'#ffda8a3c');circ(947,98,43,'#ffe8af')
 for(const [x,y,w] of [[0,41,131],[200,66,95],[290,70,105],[816,56,74],[924,83,145],[1025,45,180]]){
  fill('M'+x+' '+y+' l'+w+' -2 -15 5 h-'+(w-15)+'Z','#ffe2bf30')
 }
 fill('M0 95 H66 V81 H135 V110 H160 V91 H207 V98 H278 V105 H322 V77 H379 V96 H435 V111 H481 V90 H527 V104 H607 V79 H680 V105 H759 V92 H802 V75 H834 V99 H895 V108 H1012 V89 H1076 V70 H1135 V88 H1200 V150 H0Z','#975d7d')
 fill('M0 72 H46 V92 H112 V110 H154 V103 H227 V87 H269 V104 H333 V99 H393 V118 H545 V109 H671 V113 H763 V108 H846 V88 H877 V97 H918 V117 H992 V99 H1030 V94 H1102 V109 H1146 V76 H1200 V149 H0Z','#574772')
 rect(62,61,27,20,'#574772');box(60,59,31,5,'#574772',2)
 for(const x of [65,84])rect(x,80,3,16,'#574772')
 line(10,73,10,51,'#574772',3);line(1169,76,1169,44,'#574772',3)
 fill('M0 104H73V118H193V111H253V122H395V113H480V120H691V111H738V122H850V114H905V126H975V112H1094V85H1140V106H1200V154H0Z','#302e51')
 fill('M1115 85 V63 H1127 V85Z','#302e51')
 line(1108,67,1132,67,'#302e51',3)
 // Kite and loose thread
 c.save();c.translate(180,42);c.rotate(-.39)
 fill('M0 15 Q-24 28 -15 44 T-48 61',null,'#ffdfb69c',1.6)
 fill('M0 -15 L19 -1 L0 16 L-19 -1Z','#ffdb84')
 fill('M-19 -1 L0 -15 L0 -1 L19 -1 L0 16 L0 -1Z','#a7486e')
 c.restore()
}
function studyFloor(night){
 const floor=layer(1200,660,1.5)
 rect(0,0,1200,660,night?'#0c1425':'#191c35')
 if(!night)sky()
 const top=126, height=482
 if(!night){
  box(19,112,1162,513,'#1a1b35',18)
  const grd=c.createLinearGradient(36,0,1164,0)
  grd.addColorStop(0,'#1c444b');grd.addColorStop(.49,'#24374c')
  grd.addColorStop(.51,'#3c3046');grd.addColorStop(1,'#513041')
  box(36,top,1128,height,grd,10)
  c.save(); c.beginPath();c.rect(36,top,1128,height);c.clip()
  circ(600,367,114,null,'#f9dbc91a',2)
  c.restore()
  for(const a of [0,1]){
   c.save()
   if(a){c.translate(1200,0);c.scale(-1,1)}
   const col=a?ember:pool
   line(40,139,40,595,col,6)
   line(47,128,591,128,col+'89',3);line(47,606,591,606,col+'89',3)
   for(const x of [264,432])line(x,130,x,603,col+'30',2)
   for(const x of [264,432])for(const y of [131,603])line(x,y,x,y+(y===131?9:-9),col+'aa',3)
   c.restore()
  }
  line(600,127,600,607,'#161d36',13)
  line(600,127,600,607,gold,5)
  circ(600,367,24,'#191c35',gold,2.5)
  fill('M599 350 H612 L602 364 H610 L591 385 L597 370 H589 Z',gold)
 }else{
  box(34,top-2,1132,height+4,'#334059',17)
  box(36,top,1128,height,'#16243a',15)
  for(const x of [38,1162])line(x,143,x,589,x<600?pool:ember,5)
  for(const x of [264,432,768,936]){
   line(x,127,x,141,'#677591',3);line(x,593,x,607,'#677591',3)
  }
  line(600,126,600,608,'#e4be62',4)
 }
 return floor
}
function score(g,night){
 const clock=Math.ceil(90-g.time),str=Math.floor(clock/60)+':'+String(clock%60).padStart(2,'0')
 const y=night?64:54
 if(!night){
  box(419,19,362,69,'#191c35',13)
  line(444,88,532,88,pool,3);line(668,88,756,88,ember,3)
 }
 txt('TIDE',480,y+10,27,pool)
 txt(points(g,0),536,y+12,35,chalk)
 txt(str,600,y+13,39,chalk)
 txt(points(g,1),665,y+12,35,chalk)
 txt('BLAZE',723,y+10,27,ember)
}
function territory(g,night){
 const p=g.p[0]
 if(!p.hits)return
 const x=bounds('duo',0,p.hits).right+60
 rect(x,131,596-x,472,'#070b1c54')
 c.setLineDash([10,12]);line(x,132,x,604,night?'#ffdc80af':'#fff6dfb8',3);c.setLineDash([])
}
function athlete(p,night){
 const mine=p.i===0,col=sideColor(p.i)
 c.save();c.translate(p.x,p.y)
 circ(0,33,40,'#0b102561',null,0,10)
 if(mine){
  circ(0,30,45,'#fffcef0d',chalk,3.5,15)
 }
 if(p.guard) circ(0,0,49,p.flash?'#ff7b6826':'#ffffff09',p.flash?ember:'#fff9e285',3)
 // Same sprite, body scale, animation phase and camera as the original renderer.
 c.save();c.scale(p.face,1)
 c.translate(p.cast*38,Math.sin(p.run)*3);c.rotate(p.cast*.35-Math.min(p.flash,.22))
 c.drawImage(sprites[p.id],-62,-70,115,115);c.restore()
 if(mine){
  if(!night){
   box(-119,-20,54,26,chalk,6)
   txt('YOU',-92,0,20,'#14192e')
   fill('M-66 -13v12l8 -6Z',chalk)
  }else{
   fill('M-11 79h22l-11 -12Z',chalk)
  }
 }
 // Keep three discrete strips of health by the feet, away from incoming fire.
 for(let k=0;k<3;k++){
  const x=-28+k*20
  box(x,51,16,6,k>=p.hits?(mine?chalk:col):'#81849369',2)
 }
 c.restore()
}
function echoMark(e,night){
 if(e.ttl<=0)return
 const col=sideColor(e.o)
 c.save();c.translate(e.x,e.y)
 if(!night){
  circ(0,0,34,'#64f2ce21',col,2.5)
  c.globalAlpha=.44;c.drawImage(sprites[0],-34,-39,65,65)
  c.globalAlpha=1
 }else{
  fill('M0 -33 L28 -22 V-1 Q28 20 0 34 Q-28 20 -28 -1 V-22Z','#64f2ce1c',col,4)
  fill('M0 -21 L17 -14 V-1 Q17 11 0 21Z',col)
 }
 // The bright arc faces the shot. Its size follows the real 34 px echo radius.
 if(!night)arcStroke(0,0,34,-1.1,1.1,pool,6)
 c.restore()
}
function projectile(s,night){
 const foe=s.team===1, col=foe?ember:pool, r=s.r
 c.save();c.translate(s.x,s.y);c.rotate(s.a)
 if(s.age<0){
  const t=Math.max(0,1+s.age/.28)
  c.globalAlpha=.57+.43*t
  line(48,0,137,0,col,3.5)
  fill('M125 -8 L143 0 L125 8Z',col)
  circ(48,0,6+t*9,col,chalk,2.5)
 }else if(s.id===4){
  // Dhol's expanding wave keeps its exact radius and an open centre.
  circ(0,0,r,night?'#ff87572e':'#ff805648',col,5.5)
  arcStroke(0,0,r*.68,-1.24,1.24,chalk,4.5)
  arcStroke(0,0,r*.4,-1.08,1.08,col,4)
 }else if(s.id===1){
  if(!night)line(-37,0,-12,0,col+'a0',3)
  fill('M-20 0L0 -20L20 0L0 20Z',col,chalk,2.5)
  fill('M-13 0L0 -13L0 0L13 0L0 13L0 0Z','#982e49')
 }else{
  if(!night)line(-r-20,0,2,0,col+'8a',r*.7)
  circ(0,0,r,col,'#102b3c',2)
  circ(1,-1,r*.48,chalk)
 }
 c.restore()
}
function eventMark(f,night){
 if(f.text==='SAVE'){
  const t=1-f.ttl/.59
  c.save();c.globalAlpha=Math.min(1,2.4*(1-t))
  arcStroke(f.x,f.y,34+12*t,-1.19,1.19,pool,4)
  if(!night){
   box(f.x-34,f.y-20,68,33,pool,7);txt('SAVE',f.x,f.y+5,23,ink)
  }else{
   line(f.x-12,f.y-2,f.x-4,f.y+6,chalk,4)
   line(f.x-4,f.y+6,f.x+12,f.y-11,chalk,4)
  }
  c.restore()
 }else{
  const t=1-f.ttl/.42
  c.save();c.globalAlpha=1-t
  arcStroke(f.x,f.y,50+14*t,-Math.PI,Math.PI,ember,3);c.restore()
 }
}
function drawVersion(canvas,g,variant){
 if(variant===0){render(canvas,g,0);return}
 const night=variant===2
 const floor=quietFloors[variant]??=studyFloor(night)
 c=canvas.getContext('2d')
 c.setTransform(canvas.width/1200,0,0,canvas.height/660,0,0)
 c.lineJoin=c.lineCap='round'
 c.drawImage(floor,0,0,1200,660)
 score(g,night);territory(g,night)
 const q=g.p[g.p[0].aim]
 if(q&&!night){
  for(const angle of [0,Math.PI])arcStroke(q.x,q.y,52,angle-.48,angle+.48,'#ffffe3a3',2.5)
 }
 for(const e of g.echoes)echoMark(e,night)
 for(const p of [...g.p].sort((a,b)=>a.y-b.y))athlete(p,night)
 for(const s of g.shots)projectile(s,night)
 for(const f of g.fx)eventMark(f,night)
}
