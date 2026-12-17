import {radius,limit,depth,world,spawn,constrain,front,strip,bankAngle,ricochet} from './arena.js'
// Shared 60 Hz simulation. All distances are in ground units.
export const heroes = [
  ['Yorker','Fast seam','Fires the fastest ball.','Dash early, then attack during the long recovery.','#26e8d4','#078baf','#ae542d'],
  ['Patang','Kite arc','Bends a kite toward the marked rival.','Leave an echo as the kite curves in.','#ffd641','#f58528','#7a391f'],
  ['Baarish','Cloudburst','Fans out three drops that converge on one rival.','An echo blocks one drop. Return fire during the long reload.','#7ddbff','#3865ee','#d77c46'],
  ['Flick','Carrom bank','Bounces a disc off the curved stone rim.','Save your echo for the rebound.','#f9a3ee','#a44bed','#995332'],
  ['Dhol','Bass drop','Launches a slow pulse that grows wider.','Drop a decoy in front of the pulse.','#ffa456','#ea4326','#703622'],
  ['Chamak','Double flash','Fires two sparks at the same opponent.','An echo stops one spark. A partner can block the other.','#d3fc54','#4eaa54','#c16a3c'],
  ['Mirchi','Slow burn','Starts slow, then suddenly accelerates.','Dash as the ember starts to accelerate.','#ff6883','#cf2a54','#8c3b25'],
  ['Metro','Express','Sends a narrow bolt through decoys.','Use your brief shield after a hit to counterattack.','#d7bbff','#7355ff','#b75a36']
].map(([name,move,power,counter,light,dark,skin],id)=>({name,move,power,counter,light,dark,skin,id}))
export const colors=['#43bfff','#ff7255','#ffdc53','#ce97ff']
export const sides=['Tide','Blaze']
export const rules={seconds:90,dashCooldown:3.2,echo:.8,dash:108,speed:203,respawn:2,safe:1.05}
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const team=(mode,i)=>mode==='duo'?Math.floor(i/2):i
export const paint=(mode,i)=>colors[mode==='duo'?Math.floor(i/2):[0,2,1,3][i]]
export function make(mode='duo',rule='time',ids=[0,2,4,1]){
  const p=ids.map((id,i)=>({i,id,...spawn(i),hits:0,
    team:team(mode,i),out:0,cd:0,dash:0,guard:0,flash:0,cast:0,aim:-1,run:0,score:0,face:i<2?1:-1}))
  return {mode,rule,p,time:0,shots:[],echoes:[],fx:[],winner:null}
}
export function lock(g,p,pin=-1){
  const available=g.p.filter(q=>!q.out&&q.team!==p.team)
  return available.find(q=>q.i===pin) || available.sort((a,b)=>distance(p,a)-distance(p,b))[0]
}
export function cycleTarget(g,p,pin=-1){
  const rivals=g.p.filter(q=>!q.out&&q.team!==p.team)
  if(!rivals.length)return -1
  const current=lock(g,p,pin)
  return rivals[(rivals.indexOf(current)+1)%rivals.length].i
}
export function bot(g,p) {
  const t=g.time+p.i*3.123, lo=front(p.hits)
  const u=lo+(limit-lo)*(.45+.32*Math.sin(1.27*t))
  const room=Math.sqrt(limit**2-u**2)
  const wave=Math.sin(t*(1.15+p.i*.09))
  const v=g.mode==='solo'?(p.i%2?1:-1)*room*(.55+.31*wave):room*.82*wave
  const {x,y}=world(p.i<2?-u:u,v)
  const danger=g.shots.some(s=>s.team!==p.team&&distance(p,s)<106&&s.age>0)
  return {x:(x-p.x)/40,y:(y-p.y)/32,fire:Math.cos(t*3.3)<.67&&g.time>.52+p.i*.34,
    dash:danger&&Math.sin(t*2.4)>.34,pin:Math.sin(t*1.5)>.7?(Math.floor(t/3)+p.i+1)%4:-1}
}
export const cooldown=[1.48,1.40,2.45,1.38,1.91,1.71,1.37,1.46]
const speed=[665,495,407,625,343,524,231,526]
function attack(g,p,q){
  const id=p.id
  p.cd=cooldown[id];p.cast=.22
  const theta=id===3?bankAngle(p,q):Math.atan2(q.y-p.y,q.x-p.x)
  const fan=id===2?[-.32,0,.32]:id===5?[0,0]:[0]
  fan.forEach((extra,k)=>{
    const arc=id===1?(p.i%2?-.58:.58):extra
    g.shots.push({x:p.x,y:p.y,o:p.i,team:p.team,id,target:q.i,age:-(.28+(id===5?k*.29:0)),a:theta+arc,
      arc,range:distance(p,q),spd:speed[id],r:[17,18,10,17,17,11,13,10][id],bank:false})
  })
}
// The cast owns its target. Only the next cast uses a new selection.
function advance(s,q,dt){
  if(s.id===6){s.spd=Math.min(857,s.spd+662*dt);s.r=Math.min(23,s.r+8*dt)}
  if(s.id===4)s.r=Math.min(51,s.r+27*dt)
  const banking=s.id===3&&!s.bank
  if(!banking){
    // The kite and fan start wide and close in. Flick seeks after the bounce.
    const arc=s.arc?s.arc*Math.max(0,1-s.age*s.spd/s.range):0
    s.a=Math.atan2(q.y-s.y,q.x-s.x)+arc
  }
  const step=s.spd*dt
  const x=s.x+Math.cos(s.a)*step,y=s.y+Math.sin(s.a)*step
  if(banking&&x*x+y*y>radius**2)ricochet(s,step)
  else {s.x=x;s.y=y}
}
function hit(g,q,s){
  q.hits++
  const push=world(q.i<2?-strip:strip,0)
  q.x+=push.x;q.y+=push.y
  constrain(g.mode,q)
  q.flash=.28;q.guard=.82
  if(q.hits===3){
    q.out=g.rule==='time'?rules.respawn:-1;g.p[s.o].score++
    g.fx.push({x:q.x,y:q.y,c:paint(g.mode,s.o),text:'OUT +1',victim:q.i,ttl:.82})
  }
}
export function tick(g,inputs,dt=1/60){
  if(g.winner!==null)return
  g.time+=dt
  g.fx=g.fx.filter(f=>(f.ttl-=dt)>0)
  g.echoes=g.echoes.filter(e=>(e.ttl-=dt)>0)
  for(const p of g.p){
    if(p.out){
      if(p.out>0&&(p.out-=dt)<=0)Object.assign(p,{hits:0,...spawn(p.i),guard:rules.safe,cd:0,dash:0,out:0,flash:0})
      continue
    }
    const u=inputs[p.i]??bot(g,p)
    for(const k of ['cd','dash','guard','flash','cast'])p[k]=Math.max(0,p[k]-dt)
    const mag=move(g,p,u,dt)
    p.run=mag>.1?p.run+dt*15:0
    const q=lock(g,p,u.pin)
    p.aim=q?q.i:-1
    if(q){
      p.face=q.x>=p.x?1:-1
      // Ignore a stale network selection until the player sees the next mark.
      if(u.fire&&!p.cd&&(!inputs[p.i]||u.pin==null||u.pin===-1||u.pin===q.i))attack(g,p,q)
    }
  }
  g.shots=g.shots.filter(s=>{
    const q=g.p[s.target]
    if(!q||q.out||q.team===s.team)return false
    if((s.age+=dt)<0)return true
    advance(s,q,dt)
    if(s.id!==7)for(const e of g.echoes){
      if(e.team!==s.team&&e.ttl>0&&distance(e,s)<s.r+34){
        e.ttl=0;g.fx.push({x:e.x,y:e.y,c:paint(g.mode,e.o),text:'SAVE',owner:e.o,ttl:.59});return false
      }
    }
    if((s.id!==3||s.bank)&&distance(q,s)<=s.r+26){
      if(q.guard)return false
      g.fx.push({x:q.x,y:q.y,c:paint(g.mode,s.o),text:'',ttl:.42})
      hit(g,q,s);return false
    }
    return s.age<8
  })
  if(g.rule==='time'&&g.time>=rules.seconds){
    const scores=g.p.map(q=>points(g,q.team)),hi=Math.max(...scores)
    const tied=new Set(g.p.filter((_,i)=>scores[i]===hi).map(q=>q.team))
    g.winner=tied.size===1?[...tied][0]:-1
  }
  if(g.rule==='last'){
    const alive=new Set(g.p.filter(p=>!p.out).map(p=>p.team))
    if(alive.size<2)g.winner=alive.size?[...alive][0]:-1
  }
}
export function points(g,t){return g.p.reduce((n,p)=>n+(p.team===t?p.score:0),0)}


// The browser replays unconfirmed movement. Hits and cooldowns stay with the server.
export function move(g,p,u,dt,preview=false){
    const x=u.x||0,y=u.y||0,mag=Math.hypot(x,y)
    const factor=Math.min(1,mag)/(Math.hypot(x,y/depth)||1)
    const dx=x*factor,dy=y/depth*factor
    const dash=u.dash&&!p.dash
    if(dash){
      p.dash=rules.dashCooldown
      if(!preview)g.echoes.push({x:p.x,y:p.y,o:p.i,team:p.team,ttl:rules.echo})
    }
    const step=dt*rules.speed+(dash?rules.dash:0)
    p.x+=dx*step
    p.y+=dy*step+(dash&&mag<.05?(p.y>0?-rules.dash:rules.dash):0)
    constrain(g.mode,p)
    return mag
}
