// Shared 60 Hz simulation. All distances are in court pixels.
export const heroes = [
  ['Yorker','Fast seam','Fires the fastest straight ball.','Sidestep, then attack during the long recovery.','#26e8d4','#078baf','#ae542d'],
  ['Patang','Kite arc','Bends a kite around cover.','Wait for the curve, then move off its path.','#ffd641','#f58528','#7a391f'],
  ['Baarish','Cloudburst','Sends three drops in a fan.','Use the gaps as the drops spread apart.','#7ddbff','#3865ee','#d77c46'],
  ['Flick','Carrom bank','Bounces a disc off the top or bottom rail.','Change direction while it travels the extra distance.','#f9a3ee','#a44bed','#995332'],
  ['Dhol','Bass drop','Launches a slow pulse that grows wider.','Drop a decoy in front of the pulse.','#ffa456','#ea4326','#703622'],
  ['Chamak','Double flash','Fires two sparks down the same line.','Stay out of that lane until both pass.','#d3fc54','#4eaa54','#c16a3c'],
  ['Mirchi','Slow burn','Starts slow, then suddenly accelerates.','Move early, while the ember is still small.','#ff6883','#cf2a54','#8c3b25'],
  ['Metro','Express','Sends a narrow bolt through decoys.','Move sideways at launch. A decoy cannot stop it.','#d7bbff','#7355ff','#b75a36']
].map(([name,move,power,counter,light,dark,skin],id)=>({name,move,power,counter,light,dark,skin,id}))
export const colors=['#40f3df','#ff835c','#ffdc53','#ce97ff']
export const sides=['Tide','Blaze']
export const rules={seconds:90,dashCooldown:3.2,echo:.8,dash:108,speed:203,respawn:2,safe:1.05}
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const team=(mode,i)=>mode==='duo'?Math.floor(i/2):i
export const paint=(mode,i)=>colors[mode==='duo'?Math.floor(i/2):[0,2,1,3][i]]
export function bounds(mode,i,hits=0) {
  const lo=99, hi=1101, line=540-168*hits
  return {left:i<2?lo:1200-line,right:i<2?line:hi,top:mode==='solo'&&i%2?440:188,bottom:mode==='solo'&&!(i%2)?318:557}
}
export function make(mode='duo',rule='time',ids=[0,2,4,1]){
  const p=ids.map((id,i)=>({i,id,x:[426,293,771,932][i],y:[262,487,245,487][i],hits:0,
    team:team(mode,i),out:0,cd:0,dash:0,guard:0,flash:0,cast:0,aim:-1,run:0,score:0,face:i<2?1:-1}))
  return {mode,rule,p,time:0,shots:[],echoes:[],fx:[],winner:null}
}
export function lock(g,p,pin=-1){
  const available=g.p.filter(q=>!q.out&&q.team!==p.team)
  return available.find(q=>q.i===pin) || available.sort((a,b)=>distance(p,a)-distance(p,b))[0]
}
export function bot(g,p) {
  const t=g.time+p.i*3.123, a=bounds(g.mode,p.i,p.hits)
  const x=(a.left+a.right)*.5+(a.right-a.left)*.29*Math.sin(1.27*t)
  const y=(a.top+a.bottom)*.5+(a.bottom-a.top)*.41*Math.sin(t*(1.15+p.i*.09))
  const danger=g.shots.some(s=>s.team!==p.team&&distance(p,s)<106&&s.age>0)
  return {x:(x-p.x)/40,y:(y-p.y)/32,fire:Math.cos(t*3.3)<.67&&g.time>.52+p.i*.34,
    dash:danger&&Math.sin(t*2.4)>.34,pin:Math.sin(t*1.5)>.7?(Math.floor(t/3)+p.i+1)%4:-1}
}
export const cooldown=[1.48,1.40,2.45,1.38,1.91,1.71,1.37,1.46]
const speed=[665,495,407,625,343,524,231,526]
function attack(g,p,q){
  const id=p.id
  p.cd=cooldown[id];p.cast=.22
  const rail=(q.y+p.y<736?129:609)
  const theta=Math.atan2((id===3?rail*2-q.y:q.y)-p.y,q.x-p.x)
  const fan=id===2?[-.32,0,.32]:id===5?[0,0]:[0]
  fan.forEach((extra,k)=>{
    const a=theta+extra,range=distance(p,q)
    g.shots.push({x:p.x,y:p.y,o:p.i,team:p.team,id,age:-(.28+(id===5?k*.29:0)),a,
      initial:p.i%2?-1:1,range,spd:speed[id],r:[17,18,10,17,17,11,13,10][id],bank:false})
  })
}
function hit(g,q,s){
  const a=bounds(g.mode,q.i,Math.min(2,++q.hits))
  q.x=clamp(q.x+(q.i<2?-153:153),a.left,a.right)
  q.flash=.28;q.guard=.82
  if(q.hits===3){
    q.out=g.rule==='time'?rules.respawn:-1;g.p[s.o].score++
    g.fx.push({x:q.x,y:q.y,c:paint(g.mode,s.o),text:'OUT +1',ttl:.82})
  }
}
export function tick(g,inputs,dt=1/60){
  if(g.winner!==null)return
  g.time+=dt
  g.fx=g.fx.filter(f=>(f.ttl-=dt)>0)
  g.echoes=g.echoes.filter(e=>(e.ttl-=dt)>0)
  for(const p of g.p){
    if(p.out){
      if(p.out>0&&(p.out-=dt)<=0)Object.assign(p,{hits:0,x:p.i<2?309:891,y:p.i%2?484:251,guard:rules.safe,cd:0,dash:0,out:0,flash:0})
      continue
    }
    const u=inputs[p.i]??bot(g,p)
    for(const k of ['cd','dash','guard','flash','cast'])p[k]=Math.max(0,p[k]-dt)
    const mag=move(g,p,u,dt)
    p.run=mag>.1?p.run+dt*15:0
    const q=lock(g,p,u.pin)
    p.aim=q?q.i:-1
    if(q){p.face=q.x>=p.x?1:-1;if(u.fire&&!p.cd)attack(g,p,q)}
  }
  g.shots=g.shots.filter(s=>{
    if((s.age+=dt)<0)return true
    if(s.id===6){s.spd=Math.min(857,s.spd+662*dt);s.r=Math.min(23,s.r+8*dt)}
    if(s.id===4)s.r=Math.min(51,s.r+27*dt)
    const along=s.spd*dt
    const bend=s.id===1?s.initial*along*.66*Math.cos(Math.min(1,s.age*s.spd/Math.max(1,s.range))*Math.PI):0
    s.x+=Math.cos(s.a)*along-Math.sin(s.a)*bend
    s.y+=Math.sin(s.a)*along+Math.cos(s.a)*bend
    if(s.id===3&&!s.bank&&(s.y<129||s.y>609)){
      s.a=-s.a;s.bank=true
    }
    if(s.id!==7)for(const e of g.echoes){
      if(e.team!==s.team&&e.ttl>0&&distance(e,s)<s.r+34){
        e.ttl=0;g.fx.push({x:e.x,y:e.y,c:paint(g.mode,e.o),text:'SAVE',ttl:.59});return false
      }
    }
    for(const q of g.p){
      if(q.out||q.team===s.team||q.guard||distance(q,s)>s.r+26)continue
      g.fx.push({x:q.x,y:q.y,c:paint(g.mode,s.o),text:'',ttl:.42})
      hit(g,q,s);return false
    }
    return s.age<4&&s.x>-40&&s.x<1240&&s.y>70&&s.y<697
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
    const mag=Math.hypot(u.x||0,u.y||0),dx=(u.x||0)/Math.max(1,mag),dy=(u.y||0)/Math.max(1,mag)
    const a=bounds(g.mode,p.i,p.hits)
    const dash=u.dash&&!p.dash
    if(dash){
      p.dash=rules.dashCooldown
      if(!preview)g.echoes.push({x:p.x,y:p.y,o:p.i,team:p.team,ttl:rules.echo})
    }
    const step=dt*rules.speed+(dash?rules.dash:0)
    p.x=clamp(p.x+dx*step,a.left,a.right)
    p.y=clamp(p.y+dy*step+(dash&&mag<.05?(p.y>(a.top+a.bottom)*.5?-rules.dash:rules.dash):0),a.top,a.bottom)
    return mag
}
