// Circular world in ground units. u crosses the team line, v runs along it.
export const radius=500, limit=450, margin=40, depth=.68
const angle=.58, nx=Math.cos(angle), ny=-Math.sin(angle)
export function world(u,v){return {x:nx*u-ny*v,y:ny*u+nx*v}}
export function lanes({x,y}){return {u:nx*x+ny*y,v:-ny*x+nx*y}}
// The target lines move one notch per knockout. Both posts stay on the rim.
export const groundStep=86, maxGround=2*groundStep
export function courtState(){return {u:0,v:0,goalU:0,goalV:0}}
export const half=i=>i<2?-1:1
export const row=i=>i%2?1:-1
export function shiftCourt(g,du,dv){
 const c=g.court
 const cap=v=>Math.min(maxGround,Math.max(-maxGround,v))
 c.goalU=cap(c.goalU+groundStep*du)
 if(g.mode==='solo')c.goalV=cap(c.goalV+groundStep*dv)
}
export function slideCourt(c,dt){
 const speed=groundStep*dt/.65
 const approach=(v,to)=>v+Math.max(-speed,Math.min(speed,to-v))
 c.u=approach(c.u,c.goalU)
 c.v=approach(c.v,c.goalV)
}
export function posts(c,cross){
 const offset=cross?c.v:c.u
 const edge=Math.sqrt(radius**2-offset**2)
 return [-edge,edge].map(t=>cross?world(t,offset):world(offset,t))
}
export function spawn(i,c={u:0,v:0}){
 return world(half(i)*212+c.u*.5,row(i)*183+c.v*.58)
}

// Clamp in the player's own axes. A retreating divider can move past center.
// During a hit only, leave the rim open so the impulse can carry a hero out.
export function constrain(mode,p,c,bound=limit){
 const a=half(p.i),b=row(p.i)
 const minU=margin+a*c.u, minV=mode==='solo'?margin+b*c.v:-Infinity
 const local=lanes(p)
 let u=Math.max(minU,a*local.u),v=Math.max(minV,b*local.v)
 const length=Math.hypot(u,v)
 if(length>bound){
  u*=bound/length;v*=bound/length
  if(u<minU){
   u=minU;v=Math.sign(v)*Math.sqrt(bound**2-u**2)
  }else if(v<minV){
   v=minV;u=Math.sign(u)*Math.sqrt(bound**2-v**2)
  }
 }
 Object.assign(p,world(a*u,b*v))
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
