import {radius,limit,margin,depth,world,spawn,constrain,courtState,half,row,shiftCourt,slideCourt,bankAngle,ricochet} from './arena.js'
// Shared 60 Hz simulation. All distances are in ground units.
export const heroes = [
  ['Yorker','Fast seam','Fires the fastest ball.','Dash early, then attack during the long recovery.','#26e8d4','#078baf','#ae542d'],
  ['Patang','Kite arc','Bends a kite toward the marked rival.','Leave an echo as the kite curves in.','#ffd641','#f58528','#7a391f'],
  ['Baarish','Cloudburst','Fans out three drops that converge on one rival.','An echo blocks one drop. Return fire during the long reload.','#7ddbff','#3865ee','#d77c46'],
  ['Flick','Carrom bank','Bounces a disc off the curved stone rim.','Save your echo for the rebound.','#f9a3ee','#a44bed','#995332'],
  ['Dhol','Bass drop','Launches a slow pulse that grows wider.','Drop a decoy in front of the pulse.','#ffa456','#ea4326','#703622'],
  ['Chamak','Double flash','Fires two sparks at the same opponent.','An echo stops one spark. A partner can block the other.','#d3fc54','#4eaa54','#c16a3c'],
  ['Mirchi','Slow burn','Starts slow, then suddenly accelerates.','Dash as the ember starts to accelerate.','#ff6883','#cf2a54','#8c3b25'],
  ['Metro','Express','Sends a narrow bolt through decoys.','Hold your shield or dash at impact. The bolt passes through echoes.','#d7bbff','#7355ff','#b75a36']
].map(([name,move,power,counter,light,dark,skin],id)=>({name,move,power,counter,light,dark,skin,id}))
export const colors=['#43bfff','#ff7255','#ffdc53','#ce97ff']
export const sides=['Tide','Blaze']
export const rules={seconds:90,speed:203,respawn:2,safe:1.05,recoil:.26,hitShield:.82,basePush:.5,strainScale:70,
  braceScales:[.15,.30,.45,.65],braceReset:2,braceSpeed:.4,braceWarning:.32,
  perfectWindow:.2,perfectFactor:.5,perfectReset:.35,
  dashCooldown:2.5,echo:.8,dash:108,evadeWindow:.2,grazeWindow:.2,grazeFactor:.25}
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const team=(mode,i)=>mode==='duo'?Math.floor(i/2):i
export const paint=(mode,i)=>colors[mode==='duo'?Math.floor(i/2):[0,2,1,3][i]]
function freshShield(){
  return {brace:false,wear:0,recover:0,perfect:0,refocus:0}
}
// Use the same clock for the HUD and collision checks. Snap exact tick boundaries.
export function dashPhase(p){
  const elapsed=rules.dashCooldown-p.dash+1e-9
  if(elapsed<rules.evadeWindow)return 'evade'
  if(elapsed<rules.evadeWindow+rules.grazeWindow)return 'graze'
  return ''
}
export function make(mode='duo',rule='time',ids=[0,2,4,1]){
  const p=ids.map((id,i)=>({i,id,...spawn(i),hits:0,strain:0,...freshShield(),push:null,
    team:team(mode,i),out:0,cd:0,dash:0,guard:0,flash:0,cast:0,aim:-1,run:0,score:0,face:i<2?1:-1}))
  return {mode,rule,p,court:courtState(),time:0,shots:[],echoes:[],fx:[],winner:null}
}
// All connected winners return together. The host (or the first connected
// player) handles draws and wins by bots or disconnected players.
export function resultSeats(g,humans){
  if(g.winner===null)return []
  const winners=humans.filter(i=>g.p[i].team===g.winner)
  return winners.length?winners:humans.slice(0,1)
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
// Local timing hint only. A banked disc can hit only on its return leg.
export function braceThreat(g,p,roundTrip=0){
  if(p.out||p.push||p.guard||p.brace||g.winner!==null)return false
  return g.shots.some(s=>s.target===p.i&&(s.id!==3||s.bank)&&
    Math.max(0,-s.age)+Math.max(0,distance(p,s)-s.r-26)/s.spd<=rules.braceWarning+clamp(roundTrip,0,.28))
}
// Blend one snapshot interval for remote walkers. Never delay a dash, hit or respawn.
export function smoothFrame(previous,current,me,elapsed){
  const gap=current.time-(previous?.time??current.time)
  if(gap<=0||gap>.125||elapsed>=gap)return current
  const mix=clamp(elapsed/gap,0,1)
  const blend=(a,b)=>({...b,x:a.x+(b.x-a.x)*mix,y:a.y+(b.y-a.y)*mix})
  const p=current.p.map((b,i)=>{
    const a=previous.p[i]
    if(i===me||a.out||b.out||a.push||b.push||a.dash<b.dash||distance(a,b)>rules.speed*gap*2)return b
    const q=blend(a,b)
    constrain(current.mode,q,current.court)
    return q
  })
  const shots=current.shots.map(b=>{
    const a=previous.shots.find(s=>s.key===b.key)
    if(!a||a.age<0||a.bank!==b.bank)return b
    return blend(a,b)
  })
  return {...current,p,shots}
}
export function bot(g,p) {
  const t=g.time+p.i*3.123,lo=margin+half(p.i)*g.court.u
  // Under pressure bots seek the divider to leave more stone behind them.
  const u=lo+(limit-lo)*(.42+.29*Math.sin(1.27*t)-.1*Math.min(p.strain/90,1))
  const room=Math.sqrt(limit**2-u**2),base=margin+row(p.i)*g.court.v
  const wave=Math.sin(t*(1.15+p.i*.09))
  const v=g.mode==='solo'?row(p.i)*(base+(room-base)*(.51+.34*wave)):room*.76*wave
  const {x,y}=world(half(p.i)*u,v)
  const threat=g.shots.find(s=>s.target===p.i&&s.age>0&&distance(p,s)<s.r+32+s.spd*.19)
  const dash=threat&&!p.dash&&Math.sin(t*2.4)>.2
  return {x:(x-p.x)/40,y:(y-p.y)/32,fire:Math.cos(t*3.3)<.67&&g.time>.52+p.i*.34,
    dash,brace:threat&&!dash&&Math.cos(t*3)>.05,pin:Math.sin(t*1.5)>.7?(Math.floor(t/3)+p.i+1)%4:-1}
}
// Seconds to reload and wind up, ground speed, strain and base shove.
// One row per roster ID keeps the eight powers easy to tune together.
export const attacks=[
  {reload:1.48,wind:.30,speed:665,strain:14,force:53}, // Yorker
  {reload:1.40,wind:.33,speed:495,strain:14,force:55}, // Patang
  {reload:2.45,wind:.46,speed:407,strain:19,force:67}, // Baarish
  {reload:1.38,wind:.26,speed:625,strain:15,force:58}, // Flick
  {reload:1.91,wind:.50,speed:343,strain:17,force:70}, // Dhol
  {reload:1.71,wind:.28,speed:524,strain:14,force:52}, // Chamak
  {reload:1.37,wind:.36,speed:231,strain:15,force:57}, // Mirchi
  {reload:1.46,wind:.40,speed:526,strain:13,force:51}  // Metro
]
export const cooldown=attacks.map(a=>a.reload)
function attack(g,p,q){
  const id=p.id,stats=attacks[id]
  p.cd=stats.reload;p.cast=stats.wind+.13
  const theta=id===3?bankAngle(p,q):Math.atan2(q.y-p.y,q.x-p.x)
  const fan=id===2?[-.32,0,.32]:id===5?[0,0]:[0]
  fan.forEach((extra,k)=>{
    const arc=id===1?(p.i%2?-.58:.58):extra
    g.shots.push({key:g.time+':'+p.i+':'+k,x:p.x,y:p.y,o:p.i,team:p.team,id,target:q.i,age:-(stats.wind+(id===5?k*.29:0)),a:theta+arc,
      arc,range:distance(p,q),spd:stats.speed,r:[17,18,10,17,17,11,13,10][id],bank:false})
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
  if(banking&&s.fromX==null){s.fromX=s.x;s.fromY=s.y}
  if(banking&&x*x+y*y>radius**2)ricochet(s,step)
  else {s.x=x;s.y=y}
}
function hit(g,q,s){
  const power=attacks[s.id],phase=dashPhase(q)
  if(phase==='evade'){
    g.fx.push({x:q.x,y:q.y,id:s.id,evaded:true,ttl:.52})
    return
  }
  // Raising a shield just after a dash uses the better defense, never both.
  const shield=rules.braceScales[q.wear]*(q.perfect?rules.perfectFactor:1)
  const dash=phase==='graze'?rules.grazeFactor:1
  const blocked=q.brace&&shield<=dash
  const perfect=blocked&&q.perfect>0
  const grazed=!blocked&&phase==='graze'
  const scale=blocked?shield:dash
  const damage=Math.max(1,Math.round(power.strain*scale))
  if(blocked)q.wear=Math.min(q.wear+1,rules.braceScales.length-1)
  if(q.wear)q.recover=rules.braceReset
  // Flick's spin carries the rival away from the release point.
  // Keep a little lateral drift from the return angle of the bank.
  let aim=s.a
  if(s.id===3){
    const forward=Math.atan2(q.y-s.fromY,q.x-s.fromX)
    aim=forward+.40*Math.sin(s.a-forward)
  }
  // Give fresh heroes room to recover. Strain still makes later hits decisive.
  const force=scale*power.force*(rules.basePush+(q.strain/rules.strainScale)**2)
  q.hits++;q.strain+=damage
  q.flash=rules.recoil;q.guard=rules.hitShield;q.perfect=0;q.cast=0
  q.push={x:Math.cos(aim)*force,y:Math.sin(aim)*force,t:0,o:s.o,blocked}
  g.fx.push({x:q.x,y:q.y,c:paint(g.mode,s.o),id:s.id,damage,blocked,perfect,grazed,ttl:.52})
}
// Impulses are resolved together before shots. Walking never knocks a hero out.
function recoil(g,p,dt){
  const h=p.push,prev=h.t
  h.t=Math.min(1,prev+dt/rules.recoil)
  const travel=(1-prev)**2-(1-h.t)**2
  p.x+=h.x*travel;p.y+=h.y*travel
  constrain(g.mode,p,g.court,Infinity)
  if(Math.hypot(p.x,p.y)>=radius){
    p.out=g.rule==='time'?rules.respawn:-1
    g.p[h.o].score++
    const length=Math.hypot(h.x,h.y)
    g.fx.push({x:p.x,y:p.y,dx:h.x/length,dy:h.y/length,c:paint(g.mode,h.o),
      victim:p.i,scorer:h.o,ttl:1.15})
    p.push=null
    return true
  }
  if(h.t===1){p.push=null;constrain(g.mode,p,g.court)}
  return false
}
export function settle(g,dt){
  g.fx=g.fx.filter(f=>(f.ttl-=dt)>0)
  g.echoes=g.echoes.filter(e=>(e.ttl-=dt)>0)
  slideCourt(g.court,dt)
}
export function tick(g,inputs,dt=1/60){
  if(g.winner!==null)return
  g.time+=dt
  settle(g,dt)
  let du=0,dv=0
  for(const p of g.p){
    if(p.out){
      if(p.out>0&&(p.out-=dt)<=0)Object.assign(p,{hits:0,strain:0,...spawn(p.i,g.court),
        guard:rules.safe,cd:0,dash:0,...freshShield(),out:0,flash:0,run:0})
      continue
    }
    for(const k of ['cd','dash','guard','flash','cast','perfect','refocus','recover']){
      p[k]=p[k]>dt+1e-9?p[k]-dt:0
    }
    if(!p.recover)p.wear=0
    if(p.push){
      const attacker=p.push.o
      if(recoil(g,p,dt)){
        du+=(half(p.i)-half(attacker))/2
        dv+=(row(p.i)-row(attacker))/2
      }
    }else constrain(g.mode,p,g.court)
  }
  if(du||dv)shiftCourt(g,du,dv)
  for(const p of g.p){
    if(p.out)continue
    const u=inputs[p.i]??bot(g,p)
    const mag=move(g,p,u,dt)
    if(p.push)continue
    p.run=mag>.1?p.run+dt*15:0
    const q=lock(g,p,u.pin)
    p.aim=q?q.i:-1
    if(q){
      p.face=q.x>=p.x?1:-1
      // Ignore a stale network selection until the player sees the next mark.
      if(u.fire&&!p.cd&&!p.brace&&(!inputs[p.i]||u.pin==null||u.pin===-1||u.pin===q.i))attack(g,p,q)
    }
  }
  g.shots=g.shots.filter(s=>{
    const q=g.p[s.target]
    if(!q||q.out||q.team===s.team)return false
    const source=g.p[s.o]
    if(s.age<0&&source.out)return false
    if((s.age+=dt)<0){
      // Wind-up travels with the thrower. The target ID stays fixed.
      s.x=source.x;s.y=source.y
      s.range=Math.max(1,distance(s,q))
      s.a=s.id===3?bankAngle(s,q):Math.atan2(q.y-s.y,q.x-s.x)+s.arc
      return true
    }
    advance(s,q,dt)
    if(s.id!==7)for(const e of g.echoes){
      if(e.team!==s.team&&e.ttl>0&&distance(e,s)<s.r+34){
        e.ttl=0;g.fx.push({x:e.x,y:e.y,c:paint(g.mode,e.o),text:'SAVE',owner:e.o,ttl:.59});return false
      }
    }
    if((s.id!==3||s.bank)&&distance(q,s)<=s.r+26){
      if(q.guard)return false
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
    if(p.out)return 0
    // No cooldown on holding or raising the shield. Only the timing bonus
    // needs a short release, so tapping repeatedly can't refresh it.
    if(u.brace&&!p.brace&&!p.refocus)p.perfect=rules.perfectWindow
    p.brace=!!u.brace
    if(p.brace)p.refocus=rules.perfectReset
    else p.perfect=0
    if(p.push)return 0
    const x=u.x||0,y=u.y||0,mag=Math.hypot(x,y)
    const factor=Math.min(1,mag)/(Math.hypot(x,y/depth)||1)
    const dx=x*factor,dy=y/depth*factor
    const dash=u.dash&&!p.dash&&!p.brace
    if(dash){
      p.dash=rules.dashCooldown
      if(!preview)g.echoes.push({x:p.x,y:p.y,o:p.i,team:p.team,ttl:rules.echo})
    }
    const step=dt*rules.speed*(p.brace?rules.braceSpeed:1)+(dash?rules.dash:0)
    p.x+=dx*step
    p.y+=dy*step+(dash&&mag<.05?(p.y>0?-rules.dash:rules.dash):0)
    constrain(g.mode,p,g.court)
    return mag
}
