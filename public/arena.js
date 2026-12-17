// Circular world in ground units. u crosses the team line, v runs along it.
export const radius=500, limit=450, margin=40, strip=145, depth=.68
const angle=.58, nx=Math.cos(angle), ny=-Math.sin(angle)
export function world(u,v){return {x:nx*u-ny*v,y:ny*u+nx*v}}
export function lanes({x,y}){return {u:nx*x+ny*y,v:-ny*x+nx*y}}
export function spawn(i){return world(i<2?-212:212,i%2?183:-183)}
export const front=hits=>margin+strip*Math.min(hits,2)

// Clamp in the rotated basis. At the ends of a chord the rim must not push
// the player back across a divider or into territory they have already lost.
export function constrain(mode,p){
 const sign=p.i<2?-1:1, side=p.i%2?1:-1
 const minU=front(p.hits), minV=mode==='solo'?margin:0
 let {u,v}=lanes(p)
 const dir=mode==='solo'?side:Math.sign(v)||1
 u=Math.max(minU,sign*u)
 v=Math.max(minV,dir*v)
 const length=Math.hypot(u,v)
 if(length>limit){
  u=Math.min(Math.sqrt(limit**2-minV**2),Math.max(minU,u*limit/length))
  v=Math.sqrt(Math.max(0,limit**2-u**2))
 }
 Object.assign(p,world(sign*u,dir*v))
}
export function project(view,p){
 return {x:view.cx+view.scale*p.x,y:view.cy+view.scale*depth*p.y}
}
export function unproject(view,x,y){
 return {x:(x-view.cx)/view.scale,y:(y-view.cy)/(view.scale*depth)}
}

// At a stationary path length the incoming and reflected angles are equal.
// Find the shortest bank on the rim and refine it without aiming at future motion.
export function bankAngle(p,q){
 function path(a){
  const x=radius*Math.cos(a),y=radius*Math.sin(a)
  return Math.hypot(x-p.x,y-p.y)+Math.hypot(x-q.x,y-q.y)
 }
 const step=Math.PI/24
 let at=0,best=Infinity
 for(let i=0;i<48;i++){
  const d=path(i*step)
  if(d<best){at=i*step;best=d}
 }
 let lo=at-step,hi=at+step
 for(let i=0;i<20;i++){
  const a=(2*lo+hi)/3,b=(lo+2*hi)/3
  if(path(a)<path(b))hi=b
  else lo=a
 }
 const a=(lo+hi)/2
 return Math.atan2(radius*Math.sin(a)-p.y,radius*Math.cos(a)-p.x)
}
export function ricochet(s,along){
 const dx=Math.cos(s.a),dy=Math.sin(s.a)
 const dot=s.x*dx+s.y*dy
 const travel=-dot+Math.sqrt(Math.max(0,dot*dot+radius**2-s.x**2-s.y**2))
 const x=s.x+dx*travel,y=s.y+dy*travel
 const k=2*(x*dx+y*dy)/radius**2
 const vx=dx-k*x,vy=dy-k*y
 s.a=Math.atan2(vy,vx);s.bank=true
 s.x=x+vx*(along-travel);s.y=y+vy*(along-travel)
}
