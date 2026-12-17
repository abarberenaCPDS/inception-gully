import {heroes,paint,team,points,rules,bounds,clamp} from './game.js'
const ink='#131733',pale='#fff9df',iris='#271e49'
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
function slab(x,y,w,h,bg,a=8){fill('M'+(x+a)+' '+y+'h'+w+'l-'+a+' '+h+'h-'+w+'Z',bg)}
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
function figure(id,headOnly=false){
 const {light:L,dark:D,skin:S}=heroes[id],H=hi[id],hair=['#212544','#2b183d','#353060','#132745','#341e36','#3d2046','#551739','#232448'][id]
 const outline=(d,col,w=4)=>fill(d,col,ink,w)
 if(id===1||id===6){
   outline(id===1?'M-20 -49 Q-64 -120 -103 -50 Q-112 -25 -139 -25 Q-112 -1 -70 -24 Q-55 -46 -20 -49':'M-28 -31 C-50 -89 -94 -82 -94 -47 C-94 -18 -75 -17 -109 15 Q-58 20 -52 -4 Q-69 -40 -28 -31',hair)
   fill('M-48 -56 Q-89 -80 -94 -42 Q-73 -68 -48 -56',D)
 }
 if(id===3){circ(-30,-62,31,hair,ink,5);circ(-33,-73,19,'#395181');line(-59,-48,-33,-69,L,9)}
 if(id===7)outline('M-38 -33 Q-69 -3 -68 25 L-83 57 L-17 68 L-11 9Z',hair)
 if(!headOnly){
   outline('M-29 76 L10 81 L-39 128 L-68 124 L-42 97Z',iris)
   outline('M-45 108 L-36 123 L-46 135 L-87 134 L-79 121 L-60 115Z',D)
   fill('M-71 122 L-59 121 L-65 128 L-81 131Z',L)
   outline('M-4 76 L38 80 L59 121 L26 124 L12 106 L-19 99Z',ink)
   outline('M29 115 L59 113 L65 122 Q88 122 87 138 L30 138Z',L)
   fill('M35 117 L51 116 L43 130 L31 131Z',D);line(35,136,80,136,pale,4)
 }
 // windblown collar, suit and forearms
 outline('M-8 27 Q-66 22 -100 5 L-91 26 L-126 30 Q-79 48 -17 47Z',D)
 fill('M-9 29 Q-49 27 -92 14 L-82 26 L-96 32Z',L)
 outline('M-11 19 L28 29 Q54 50 44 89 L-37 93 Q-50 53 -11 19',D)
 fill('M-24 37 L4 55 L37 39 L45 58 L11 85 L-21 77Z',ink)
 fill('M-11 41 L14 56 L38 42 L37 49 L13 70 L-16 52Z',L)
 outline('M-28 36 Q-55 29 -69 71 L-45 86 L-17 56Z',D)
 outline('M-68 58 L-38 77 L-52 94 L-82 82Z',L)
 outline('M-81 74 Q-103 85 -85 101 L-65 103 L-55 89Z',iris)
 fill('M-46 43 L-63 60 L-50 61 L-33 46Z',L)
 outline('M31 46 L54 59 L71 37 L84 60 L58 84 L36 76Z',D)
 outline('M55 51 L75 70 L90 55 L67 32Z',L)
 outline('M66 32 L76 18 L95 15 L105 33 L88 52Z',iris)
 line(78,24,92,22,L,4)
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
export function portrait(id,scale=2){
 const el=layer(172,154,scale)
 const {light,dark}=heroes[id]
 rect(0,0,172,154,dark);fill('M0 0H164L0 149Z',light)
 for(let j=0;j<21;j++)for(let i=0;i<22;i++)circ(i*9+j%2*4,j*9,Math.max(.35,2.8-j*.14),'#17153239')
 fill('M0 118 L172 20 L100 77 L172 56 L0 141Z',pale)
 c.translate(79,92);c.rotate(-.095);figure(id,true)
 return el
}
const sprites=heroes.map(h=>{const el=layer(248,248,1.5);c.translate(134,101);figure(h.id);return el})


function ground(mode){
 const el=layer(1200,660,1.5)
 let seed=30
 const rnd=()=>((seed=(seed*16807)%2147483647)-1)/2147483646
 const sky=c.createLinearGradient(0,0,0,200)
 sky.addColorStop(0,'#9960d4');sky.addColorStop(.35,'#ff867d');sky.addColorStop(.74,'#ffd781')
 rect(0,0,1200,660,sky)
 circ(826,103,95,'#ffd39777');circ(826,103,72,'#ffda83aa');circ(826,103,56,'#fff2aa')
 for(let i=0;i<37;i++){const x=rnd()*1200,y=rnd()*120;slab(x,y,rnd()*122+9,rnd()*6+1,'#fff7cb40')}
 for(let j=0;j<3;j++){
   const col=['#b15a8e','#694682','#363064'][j]
   for(let i=-40;i<1220;){
     const w=16+rnd()*49,h=130-j*18-rnd()*65-(i<130||i>1070?rnd()*42:0)
     rect(i,h,w,340,col)
     if(rnd()<.5){rect(i+w*.2,h-9,w*.34,10,col);line(i+w*.3,h,i+w*.3,h-18,col,2)}
     if(rnd()<.22){rect(i+6,h-16,15,14,col);line(i+7,h-10,i+7,h,col);line(i+20,h-10,i+20,h,col)}
     for(let x=i+5;x<i+w-5;x+=9)for(let y=h+6;y<166;y+=8)if(rnd()<.48)rect(x,y,5,3,'#ffcc82a8')
     i+=w+2+rnd()*7
   }
 }
 for(let a=0;a<2;a++){
   c.save()
   if(a){c.translate(1200,0);c.scale(-1,1)}
   line(52,168,52,45,ink,10)
   c.save();c.translate(55,48);c.rotate(.14);box(-45,-25,101,47,ink,6)
   for(let u=0;u<7;u++)for(let j=0;j<3;j++)circ(u*13-34,j*13-14,5,'#fffbd7')
   c.restore()
   fill('M56 55 Q180 139 316 64 Q451 99 584 40',null,ink,2)
   for(let i=80;i<299;i+=21){
     let t=(i-56)/260, y=55+168*t-159*t*t
     fill('M'+i+' '+y+'l10 16 6 -12Z',[pale,'#ff633e','#63fff3','#fcd24b'][i%4])
   }
   line(316,66,316,148,ink,4)
   c.restore()
 }
 fill('M343 20 L374 29 L364 54 L339 41Z',ink);fill('M344 23 L372 30 L356 34Z M356 34 L364 51 L341 40Z','#ffdf49')
 fill('M364 52 Q367 68 382 59 Q390 54 394 63',null,ink,1.6)
 rect(0,146,1200,520,'#252344')
 for(let i=0;i<1200;i+=8){circ(i,139+rnd()*4,4,ink);rect(i-3,146,6,16,[ink,'#634787','#bd6893'][Math.floor(rnd()*3)])}
 rect(0,155,1200,505,ink);rect(0,610,1200,50,'#24234b')
 for(let i=0;i<1200;i+=15)line(i,635,i+12,620,'#37325d',7)
 for(let i=0;i<5;i++){
   line(10+i*300,646,110+i*300,646,'#ffac57',4)
   line(155+i*300,646,255+i*300,646,'#7171bc',4)
 }
 box(21,111,1158,514,'#121632',20)
 for(let i=0;i<4;i++){
   const x=i<2?36:606,y=i%2?374:126,w=558,h=236
   const col=paint(mode,i)
   const grad=c.createLinearGradient(x,y,x+w,y+h);grad.addColorStop(0,col+'46');grad.addColorStop(1,col+'1f')
   rect(x,y,w,h,grad)
   for(let j=0;j<4;j++)rect(x+j*140,y,69,h,'#f1fdff05')
   if(mode==='duo'&&!(i%2))rect(x,362,w,12,col+'35')
   rect(x+1,y,6,h,col);rect(x+w-7,y,6,h,col)
   for(let j=0;j<6;j++){
     const x1=i<2?52:1132
     slab(x1,y+10+j*39,15,29,col+'87')
   }
   for(const j of [1,2]){
     const lineX=i<2?600-j*168:j*168+600
     rect(lineX-1,y,2,h,col+'8c')
     for(let a=0;a<12;a++)rect(lineX-5,y+6+19*a,10,1.6,col+'92')
   }
   for(let a=0;a<15;a++){
     const dx=i<2?93:1107
     line(dx,y+16*a,dx,y+16*a+7,col+'44',2)
   }
   for(let k=0;k<3;k++){
     const u=(i<2?1:-1),a=600-u*(68+168*k),b=y+(i%2?211:32)
     txt(['III','II','I'][k],a,b,25,col+'5f')
   }
 }
 for(let a=0;a<2;a++){
   const yy=a?607:126
   for(let i=0;i<2;i++){
     const x=i?606:36,col=paint(mode,i*2+a)
     line(x,yy,x+557,yy,col,5)
     line(x+19,yy+(a?-19:19),x+539,yy+(a?-19:19),col+'66',1.5)
   }
 }
 c.save();c.beginPath();c.rect(34,126,1132,481);c.clip()
 for(const r of [126,131,169])circ(600,368,r,'#ffffff04','#fff9ee29',2)
 c.restore()
 function divider(x,y,h){
   rect(x-9,y,18,h,ink)
   rect(x-5,y,10,h,'#ffb823')
   rect(x-2,y,4,h,'#fff9d6')
   for(let j=0;j<h;j+=30)slab(x-6,y+j,9,8,ink,3)
 }
 if(mode==='solo'){
   c.save();c.translate(1164,368);c.rotate(Math.PI/2);divider(0,0,1128);c.restore()
 }else{
   for(let x=65;x<1140;x+=26)line(x,368,x+11,368,'#ffffff46',2)
 }
 divider(600,117,502)
 circ(600,368,40,'#ffe951',ink,6);circ(600,368,31,ink)
 fill('M605 342 L579 374 L598 371 L592 394 L621 362 L603 365Z','#ffe951')
 return el
}
let floors={}
export function render(canvas,g,me=0,demo=false){
 if(!floors[g.mode])floors[g.mode]=ground(g.mode)
 c=canvas.getContext('2d');c.setTransform(canvas.width/1200,0,0,canvas.height/660,0,0);c.lineCap='round'
 c.drawImage(floors[g.mode],0,0,1200,660)
 const focus=g.p[me]
 if(focus&&!focus.out&&focus.hits){
   const b=bounds(g.mode,me,focus.hits),x=me<2?b.right+60:b.left-60
   rect(Math.min(x,600),(g.mode==='duo'||me%2===0?126:374),Math.abs(x-600),g.mode==='duo'?482:234,'#08091e65')
   c.setLineDash([9,7]);line(x,(g.mode==='duo'||me%2===0?126:374),x,(g.mode==='duo'||me%2?607:361),pale,3);c.setLineDash([])
 }
 if(!demo&&focus&&!focus.out&&focus.aim>=0){
   const q=g.p[focus.aim]
   if(!q.out){c.setLineDash([3,16]);line(focus.x,focus.y,q.x,q.y,'#fffff39c',3);c.setLineDash([])
   circ(q.x,q.y,42,'#fffeec07','#fffdc5a1',2.5)}
 }
 for(const e of g.echoes){
   if(e.ttl<=0)continue
   c.save();c.globalAlpha=.45+e.ttl*.45
   circ(e.x,e.y,37,'#affff040',paint(g.mode,e.o),6);circ(e.x,e.y,27,'#73ede86c',pale,2)
   c.globalAlpha=.5;c.drawImage(sprites[g.p[e.o].id],e.x-35,e.y-38,70,70);c.restore()
 }
 for(const p of [...g.p].sort((a,b)=>a.y-b.y)){
   if(p.out)continue
   const col=paint(g.mode,p.i)
   c.save();c.translate(p.x,p.y)
   circ(0,28,40,'#141023a0',col,4,13)
   if(me===p.i){circ(0,28,47,'#fffaaa0a',pale,3,17);fill('M-9 54 L0 46 L9 54Z',pale)}
   if(p.guard>0)circ(0,0,52,p.flash?'#f9537560':'#fbffff17',p.flash?'#ff9979':pale,2)
   c.save();c.scale(p.face,1)
   c.translate(p.cast*38,Math.sin(p.run)*3)
   c.rotate(p.cast*.35-Math.min(p.flash,.22))
   c.drawImage(sprites[p.id],-62,-70,115,115);c.restore()
   const dy=p.y<206||g.mode==='solo'&&p.i%2&&p.y<466?78:-78
   const ex=me===p.i?'YOU':heroes[p.id].name.toUpperCase()
   const tx=clamp(p.x,81,1119)-p.x
   slab(tx-56,dy-20,106,35,ink,7)
   txt(ex,tx,dy+2,22,me===p.i?pale:col)
   for(let i=0;i<3;i++)slab(tx-42+i*28,dy+6,23,6,i<p.hits?'#4c4a61':col,2)
   c.restore()
 }
 for(const s of g.shots){
   const col=paint(g.mode,s.o),r=s.r
   if(s.age<0){
     c.save();c.translate(s.x,s.y);c.rotate(s.a)
     const n=clamp(1+s.age/.28,0,1)
     c.globalAlpha=.36+n*.54
     c.setLineDash([7,6]);line(23,0,145,0,col,4);c.setLineDash([])
     circ(33,0,6+n*12,col,pale,2)
     c.restore();continue
   }
   c.save();c.translate(s.x,s.y);c.rotate(s.a)
   fill('M0 '+(-r)+' L-91 0 L0 '+r+'Z',col+'60')
   line(-r-34,0,1,0,col,5)
   circ(0,0,r+7,col+'54');circ(0,0,r,col,pale,2);circ(3,0,r*.58,s.id===4?ink:pale)
   if(s.id===1)fill('M-22 0 L0 -24 L25 0 L0 24Z',col,pale,3)
   if(s.id===4)circ(0,0,r*.39,col)
   c.restore()
 }
 for(const f of g.fx){
   const r=65*(1-f.ttl)+16
   for(let i=0;i<9;i++){
     const u=Math.cos(i*.698),v=Math.sin(i*.698)
     line(f.x+u*r,f.y+v*r,f.x+u*r*1.3,f.y+v*r*1.3,f.c,3)
   }
   if(f.text){box(f.x-48,f.y-47-r*.5,96,31,ink);txt(f.text,f.x,f.y-24-r*.5,24,pale)}
 }
 const clock=g.rule==='time'?Math.max(0,Math.ceil(rules.seconds-g.time)):Math.floor(g.time)
 const timed=Math.floor(clock/60)+':'+String(clock%60).padStart(2,'0')
 slab(518,11,143,65,ink,20);txt(timed,600,55,46,pale)
 if(g.mode==='duo'){
   for(let i=0;i<2;i++){
     const x=i?748:452,col=paint(g.mode,i*2)
     slab(x-74,18,137,48,ink,14);txt(sidesName(i),x+(i?16:-20),51,29,col)
     txt(g.rule==='time'?points(g,i):g.p.filter(p=>p.team===i&&!p.out).length,x+(i?-43:42),52,31,pale)
   }
 }else{
   for(let i=0;i<4;i++){
     const x=[214,391,804,981][i]
     slab(x-83,18,155,48,ink,12)
     txt(heroes[g.p[i].id].name.toUpperCase(),x-15,50,24,paint(g.mode,i))
     txt(g.rule==='time'?g.p[i].score:(g.p[i].out?'X':3-g.p[i].hits),x+52,51,27,pale)
   }
 }
}
function sidesName(i){return i?'BLAZE':'TIDE'}

