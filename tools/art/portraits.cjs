// Paint a 4 × 2 atlas. Each frame has the same eye line for HUD crops.
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const fs=require('node:fs')
const atlas=createCanvas(2400,1560),c=atlas.getContext('2d'),ink='#161626',white='#fff1cf'
let seed=262
const rnd=()=>(seed=seed*16807%2147483647)/2147483647
const palette=[
 ['#48edd0','#0c9296','#0a3950','#a24c33','#ed985d','#202337','#414d66'],
 ['#ffcf57','#f18222','#762b3b','#883d32','#f29d69','#321a31','#703945'],
 ['#9beaff','#268cdc','#173065','#ad4f39','#fbaa70','#182147','#465092'],
 ['#f3b6ff','#bc65e2','#4a295d','#9c473b','#efaa77','#122236','#325279'],
 ['#ffaf58','#ea4e24','#721e27','#6d322e','#ca6a3b','#211b2b','#58303b'],
 ['#e1fb5e','#6bb53a','#1d4b47','#963b28','#ee9450','#2b1d38','#5a3651'],
 ['#ff7886','#ea3445','#781f3a','#723425','#d8784b','#4c142d','#982c47'],
 ['#e5cbff','#8b6bf7','#29336d','#833e34','#e9935d','#181d39','#3d4262']
]
function path(d,fill,stroke,width=2){
 const p=new (require('@napi-rs/canvas').Path2D)(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
}
function disc(x,y,r,col,line,w=2){
 c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
}
function grad(x,y,a,b,...cols){
 const g=c.createLinearGradient(x,y,a,b)
 cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col))
 return g
}
function draw(id,sky){
 const [L,D,K,S,H,hair,shine]=palette[id]
 const long=[1,3,6].includes(id),beard=[4,7].includes(id)
 const edge=(d,color,w=4)=>path(d,color,ink,w)
 const line=(d,color=ink,w=2)=>path(d,null,color,w)
 c.save()
 c.translate(600*(id%4),780*Math.floor(id/4));c.scale(10/7,10/7)
 c.beginPath();c.rect(0,0,420,546);c.clip()
 c.lineJoin=c.lineCap='round'
 c.drawImage(sky,-200-id%3*110,-20,1100,680)
 c.fillStyle=grad(0,0,360,430,K+'ec',D+'77',K+'ee');c.fillRect(0,0,420,546)
 for(let i=0;i<36;i++){
  const y=rnd()*630,x=rnd()*500
  path('M'+x+' '+y+'l300 -280 -250 255Z',L+'29')
 }
 for(const r of [170,175,225])line('M25 '+(270+r)+'A'+r+' '+r+' 0 0 1 430 92',white+'3d',1.4)
 if([1,4,5,7].includes(id)){c.translate(420,0);c.scale(-1,1)}
 // Elements silhouetted behind each athlete.
 if(id===1){
  edge('M-59 132L90 33 173 232 16 340Z',D)
  path('M90 33L38 175 173 232Z',L)
  line('M-59 132L173 232 M90 33L16 340',ink,3)
 }
 if(id===4||id===5)for(const r of [127,141,158,192,229]){
  c.beginPath();c.arc(153,224,r,0,7);c.strokeStyle=L+'77';c.lineWidth=r===158?7:2;c.stroke()
 }
 if(id===2||id===7)for(let j=0;j<75;j++){
  const x=rnd()*550,y=rnd()*560
  line('M'+x+' '+y+'l-25 59',L+'9e',rnd()*2)
 }
 if(id===0||id===6||id===5)path('M351 0L14 321 108 278 -23 478 275 178 177 217 402 0Z',L+'82')
 if(long||id===7){
  edge('M139 145C39 50 13 144 8 206Q2 294 -77 254Q-17 358 82 274C112 232 64 146 158 194Z',hair)
  path('M116 140C23 78 28 209 13 240Q45 215 48 169L38 212Q75 144 116 140',shine)
  line('M82 119Q15 99 4 179T-17 242 M92 178Q107 302 -8 303',ink,3)
  if(id===3)disc(130,98,64,hair,L,9)
 }
 // Windblown collar and technical sports jacket.
 edge('M182 317Q73 338 -55 234L-28 338 -62 345Q-17 429 195 404Z',D)
 path('M162 330Q46 334 -10 283L7 321 -20 321Q14 349 162 330',L)
 edge('M163 274L254 279 286 349Q357 349 380 421L427 566H-28Q12 390 116 362Z',grad(120,308,201,510,K,D,ink))
 edge('M151 244L264 273 271 364 223 407 141 348Z',S)
 path('M155 274L260 284 262 351 238 379 200 349 246 357Z','#391d32')
 edge('M43 565L17 474Q58 348 143 362L235 409 334 360Q397 406 453 563Z',K)
 path('M199 437L334 381 363 410 280 505 266 534Z',D)
 path('M248 429L350 388 311 427 333 406 269 479Z',L)
 edge('M-40 549Q9 359 110 355L190 412 218 555Z',grad(104,346,160,538,L,D,K))
 path('M5 470L57 394 32 437 109 391 188 432 125 422Z',L)
 path('M9 537Q47 443 135 448L80 472 150 450 158 464 139 463 199 517Z',K)
 edge('M77 316L133 299Q154 350 238 377L291 338 336 346 292 394 237 426 115 380Z',grad(91,342,295,358,K,D,L))
 path('M89 323L130 312Q170 360 227 374L164 365 197 387 110 358Z',L)
 path('M115 356Q191 388 233 384L278 363 240 410Z',K)
 path('M248 454H280L253 482H270L226 521 238 490H223Z',white)
 // A slightly different tilt and jaw line for each hero.
 c.save();c.translate(221,214)
 c.rotate([-.08,.085,-.04,-.13,.045,-.15,.13,-.06][id])
 c.scale(beard?1.07:long?.94:1,id===4?1.08:1);c.translate(-221,-214)
 edge('M114 191Q76 50 222 53Q332 61 319 186L308 252Q278 307 146 274Z',hair)
 const jaw=long?'M135 153Q206 76 292 117L310 171 301 207 308 237 298 272 267 319Q260 326 243 325L167 281 128 230Z':
 'M122 152Q200 77 293 113L312 170 304 201 311 222 300 276 266 320 236 322 149 279 126 220Z'
 edge(jaw,grad(150,223,300,210,S,H,H))
 path('M144 128L296 117 312 177 266 211 221 190 148 223Z',S)
 path('M294 126L308 170 301 207 306 235 297 267 268 312 296 243 287 224 293 209 299 177Z','#ffc181')
 path('M159 211L173 239 212 270 201 271 243 320 166 278 143 229Z',S)
 path('M192 221L239 222 203 238Z',white+'44')
 edge('M155 191C119 151 92 196 122 232L144 248 162 241',S,3)
 line('M124 204Q126 182 149 209L136 206 142 225 151 224',ink,3)
 path('M114 197Q122 164 147 194Q123 183 114 197',H)
 if(long){disc(144,239,7,L,ink);line('M145 245L142 262',L,4)}
 // Eyes, inked brows, warm cheek light and nose shadow.
 for(const far of [0,1]){
  c.save();c.translate(far?285:211,206);c.scale(far?-.69:1,long?1.14:.94)
  path('M-34 -13Q-4 -20 27 0Q13 21 -17 9Z','#ffeed2')
  disc(5,0,12,ink);disc(5,1,9,beard?'#703923':'#924731');disc(6,-1,7,ink);disc(10,-5,3.6,'#fffef8')
  path('M-41 -18L-29 -16Q-7 -20 30 1Q4 -6 -23 -10L-15 8Z',ink)
  path('M-44 -29L-26 -41Q4 -38 36 -12L19 -13 -23 -30Z',hair)
  line('M-18 9Q1 16 14 12',ink,1.6)
  if(long)path('M-42 -13L-24 1 -20 -7Z',ink)
  c.restore()
 }
 path('M259 197L259 220 277 243 249 249 234 242 247 240Z',S)
 line('M263 214L277 241 268 245 M237 242L245 244',ink,2)
 path('M257 221L269 240 254 237Z','#ffc68e')
 if(beard){
  edge('M153 223L185 255 216 268 230 253 251 251 268 255 279 269 300 251 296 291 270 330 241 335 183 313 157 280Z',hair,3)
  path('M211 276L244 262 277 276 259 291 236 291Z',S)
  path('M173 268L217 307 194 296 209 312 173 289Z',shine)
 }
 const smile=id===0||id===1||id===5
 if(smile){
  path('M210 258Q239 274 278 262Q240 300 210 258',ink)
  path('M218 263Q244 274 271 265Q250 283 218 263','#ffefd9')
 }else{
  path('M213 271Q247 263 277 273L247 271Z',ink)
  line('M235 282L252 283',S,3)
 }
 if(!beard)path('M231 298L261 296 248 301Z',white+'42')
 // Hair silhouettes and distinct sports gear.
 const swoop=long?'M123 185C46 98 123 33 161 49Q231 -3 285 56Q366 80 319 179Q286 161 256 115Q236 156 166 166L149 210Z':
 'M117 192L89 166 106 167 65 124 96 130 77 73 125 92 105 44 154 62 158 18 193 41 222 7 234 39 291 20 283 48Q365 44 324 131L339 126 310 165 288 143 264 176 252 142 208 170 215 146 163 168 156 204Z'
 edge(id===2?'M117 192Q61 104 162 62L273 68L311 158L247 143L209 164L167 157L151 201Z':swoop,hair)
 path('M100 126Q115 77 188 66L148 91 219 66Q196 84 176 110L192 89 144 123 150 108Z',shine)
 path('M209 79Q294 19 326 89L296 74 310 90 275 69 238 91 256 70Z',shine)
 for(let j=0;j<14;j++){
  const x=116+rnd()*143,y=81+rnd()*50
  line('M'+x+' '+y+'q8 -16 40 -30',white+'28',1+rnd())
 }
 if([0,1,6].includes(id)){
  edge('M112 141Q215 108 320 135L308 168Q179 145 122 181Z',D)
  path('M113 142Q208 114 319 136L312 153 239 138 274 150 169 148 129 166 150 152 119 160Z',L)
  path('M267 132H282L268 146H277L253 165 260 150H251Z',ink)
 }
 if(id===2){
  edge('M106 158Q72 63 202 34Q329 14 320 141Z',grad(127,56,241,175,L,D,K))
  path('M106 137Q117 45 205 35Q143 57 136 149Z',K)
  line('M203 38Q248 46 258 146',L,2)
  edge('M113 151Q285 106 386 147L352 176Q253 143 133 175Z',K)
  path('M123 151Q280 109 381 148L330 154 218 143Z',L)
  path('M267 60Q317 106 276 110Q250 108 267 60',white)
 }
 if(id===4||id===5){
  path('M190 70L149 20 215 50 201 12 274 64 225 48 246 72Z',L)
  line('M117 194Q42 74 189 43',ink,19);line('M117 194Q42 74 189 43',D,10)
  disc(132,207,44,hair,ink,5);disc(130,205,34,K,L,7);disc(130,205,22,D,ink)
  path('M127 187H142L132 203H140L119 223 125 208H117Z',L)
 }
 if(id===7||id===3){
  edge('M143 178L242 182 316 174 312 211 281 230 254 209 230 234 165 226Z',grad(185,175,205,229,K,D,K))
  path('M165 186H210L174 219Z M185 219L222 186H233Z M266 189L304 183 274 213Z',L)
  line('M147 178L241 182 315 175',white,3)
 }
 if(id===6){disc(174,96,23,D,ink,4);line('M164 98Q188 99 195 61',L,6)}
 if(id===0)for(let j=0;j<2;j++)line('M180 '+(232+8*j)+'l30 9',L,4)
 if(id===1)line('M112 113Q37 92 35 185',L,6)
 c.restore()
 // Flecks of reflected color on the windward side.
 for(let i=0;i<76;i++){
  const x=rnd()<.5?rnd()*88:355+rnd()*83,y=rnd()*540
  path('M'+x+' '+y+'l'+rnd()*12+' -8 -3 6Z',i%3?white+'b0':L)
 }
 c.restore()
}
;(async()=>{
 const sky=await loadImage('public/valley.webp')
 for(let id=0;id<8;id++)draw(id,sky)
 const pixels=c.getImageData(0,0,2400,1560)
 for(let i=0;i<pixels.data.length;i+=4){
  const delta=(rnd()+rnd()-1)*13
  for(let j=0;j<3;j++)pixels.data[i+j]+=delta
 }
 c.putImageData(pixels,0,0)
 fs.writeFileSync('public/lineup.webp',atlas.toBuffer('image/webp',92))
})()
