import {limit,radius,lanes,world,margin,project,unproject,groundStep,maxGround,half,row,shiftCourt,posts,spawn} from './public/arena.js'
import test from 'node:test'
import {soundEvents} from './public/audio.js'
import {nametag,fillHeroes} from './public/lineup.js'
import assert from 'node:assert/strict'
import {smoothFrame,tick,make,heroes,rules,points,cycleTarget,lock,move,attacks,braceThreat,dashPhase,resultSeats} from './public/game.js'

const idle=()=>[{},{},{},{}]
test('names must be visible and randomized seats preserve human choices',()=>{
  for(const invalid of ['','   ','\u200b','\u3164','\u2800',null,123,'abcdefghijklmnopq'])assert.equal(nametag(invalid),'')
  assert.equal(nametag('  ரவி  '),'ரவி')
  assert.deepEqual(fillHeroes([5,null,0,null],()=>0),[5,1,0,2])
  assert.deepEqual(fillHeroes([5,null,0,null],()=>.99),[5,7,0,6])
})
test('remote frames blend walking and shots without delaying local movement, dashes or damage',()=>{
 const a=make(),b=make()
 b.time=.05
 for(const p of b.p)p.x+=6
 b.p[2].dash=2
 b.p[3].push={t:.1}
 a.shots=[{key:1,x:0,y:1,age:.1}]
 b.shots=[{key:1,x:20,y:3,age:.15}]
 const copy=structuredClone(b),v=smoothFrame(a,b,0,.025)
 assert.ok(Math.abs(v.p[1].x-a.p[1].x-3)<1e-8)
 assert.equal(v.shots[0].x,10)
 for(const i of [0,2,3])assert.equal(v.p[i].x,b.p[i].x)
 assert.deepEqual(b,copy)
 assert.equal(smoothFrame(a,b,0,.1),b)
})
test('network Brace hint compensates for a measured round trip with a fixed upper bound',()=>{
 const g=make(),p=g.p[0]
 const s={target:0,id:0,r:14,x:p.x+87,y:p.y,spd:100,age:0}
 g.shots.push(s)
 assert.equal(braceThreat(g,p),false)
 assert.equal(braceThreat(g,p,.21),true)
 s.x+=25
 assert.equal(braceThreat(g,p,5),false)
})
test('confirmed sound events distinguish local Brace, distant dash and the final seconds',()=>{
  const g=make(),before=structuredClone(g)
  before.time=84.9;g.time=85
  Object.assign(g.p[0],{hits:1,push:{blocked:true,o:2}})
  g.p[3].dash=2
  assert.deepEqual(soundEvents(before,g,0),[['last'],['brace',false],['dash',true]])
  assert.deepEqual(soundEvents(g,g,0),[])
})
function steps(g,n,u=idle()){
 for(let i=0;i<n;i++)tick(g,u)
}
function incoming(g,attacker=2,victim=0,id=0){
 const p=g.p[victim],dir=world(half(victim),0)
 g.shots.push({x:p.x-dir.x*10,y:p.y-dir.y*10,age:0,spd:1,o:attacker,target:victim,
   team:g.p[attacker].team,r:13,a:0,id})
}
function strike(g,attacker=2,victim=0,id=0){
 incoming(g,attacker,victim,id)
 tick(g,idle())
}
function checkPosition(g,p){
 if(p.out)return
 const {u,v}=lanes(p)
 assert.ok(Math.hypot(p.x,p.y)<=(p.push?radius:limit)+1e-7)
 assert.ok(half(p.i)*(u-g.court.u)>=margin-1e-7)
 if(g.mode==='solo')assert.ok(row(p.i)*(v-g.court.v)>=margin-1e-7)
}
for(const mode of ['duo','solo']){
 test(mode+' keeps walking, dashes and prediction inside the moving court',()=>{
  const g=make(mode)
  for(const du of [-10,10])for(const dv of [-10,10]){
   shiftCourt(g,du,dv)
   for(let i=0;i<200;i++){
    const m={x:Math.cos(i*.11),y:Math.sin(i*.11),dash:true}
    tick(g,g.p.map(()=>m))
    for(const p of g.p){
     checkPosition(g,p)
     const future={...p,dash:0}
     move(g,future,m,.16,true)
     checkPosition(g,future)
     assert.equal(g.echoes.some(e=>e.ttl>rules.echo),false)
     assert.equal(p.out,0)
    }
   }
   assert.equal(Math.abs(g.court.u),maxGround)
   assert.equal(Math.abs(g.court.v),mode==='duo'?0:maxGround)
   for(const cross of [true,false])for(const x of posts(g.court,cross)){
    assert.ok(Math.abs(Math.hypot(x.x,x.y)-radius)<1e-6)
   }
  }
 })
}
test('position and accumulated strain decide ring-outs, not a hit count',()=>{
 const g=make(),p=g.p[0]
 Object.assign(p,world(-60,0))
 strike(g,1,0);assert.equal(p.strain,0)
 let prev=0
 for(let i=1;i<=3;i++){
   const start=lanes(p).u
   strike(g);assert.equal(p.hits,i)
   steps(g,55)
   assert.equal(p.out,0)
   const distance=start-lanes(p).u
   assert.ok(distance>prev);prev=distance
 }
 assert.equal(g.court.u,0)
 assert.equal(points(g,1),0)
 const edge=make()
 Object.assign(edge.p[0],world(-limit,0),{strain:65})
 strike(edge);assert.equal(edge.p[0].out,0)
 steps(edge,18)
 assert.ok(edge.p[0].out>0)
 assert.equal(points(edge,1),1)
})
test('holding a shield slows walking and prevents firing and dashing until release',()=>{
 const g=make(),p=g.p[0],start={...p},u=idle()
 u[0]={brace:true,fire:true,dash:true,x:1}
 steps(g,30,u)
 assert.ok(Math.abs(p.x-start.x-203*.4*.5)<1e-7)
 assert.equal(p.brace,true)
 assert.equal(p.perfect,0)
 assert.equal(g.shots.length,0)
 assert.equal(g.echoes.length,0)
 tick(g,[{fire:true,dash:true},{},{},{}])
 assert.equal(p.brace,false)
 assert.equal(g.shots.length,1)
 assert.equal(g.echoes.length,1)
})
test('staggered hits wear down a held shield and two quiet seconds restore it',()=>{
 for(const mode of ['duo','solo']){
  const g=make(mode),p=g.p[0],u=idle()
  Object.assign(p,world(-60,-60))
  u[0]={brace:true}
  steps(g,90,u)
  for(const [i,scale] of [.15,.30,.45,.65,.65].entries()){
   const before=p.strain
   incoming(g,i%2?3:2)
   tick(g,u)
   assert.equal(p.strain-before,Math.round(14*scale))
   assert.ok(Math.abs(Math.hypot(p.push.x,p.push.y)-53*scale*(.5+(before/70)**2))<1e-7)
   assert.equal(p.brace,true)
   assert.equal(p.wear,Math.min(i+1,3))
   if(i<4)steps(g,59,u)
  }
  steps(g,119,u);assert.equal(p.wear,3)
  tick(g,u);assert.equal(p.wear,0)
  assert.equal(p.brace,true)
  incoming(g);tick(g,u)
  assert.equal(g.fx.at(-1).damage,2)
 }
})
test('releasing does not clear fatigue and rapid taps cannot repeat a perfect block',()=>{
 const g=make(),p=g.p[0],u=idle()
 u[0]={brace:true}
 incoming(g);tick(g,u)
 assert.equal(g.fx.at(-1).perfect,true)
 assert.equal(p.strain,1)
 tick(g,idle())
 assert.equal(p.brace,false)
 tick(g,u)
 assert.equal(p.brace,true)
 assert.equal(p.perfect,0)
 assert.equal(p.wear,1)
 steps(g,55)
 incoming(g);tick(g,u)
 assert.equal(g.fx.at(-1).perfect,true)
 assert.equal(g.fx.at(-1).damage,2)
 assert.equal(p.wear,2)
 steps(g,60)
 strike(g)
 assert.equal(g.fx.at(-1).damage,14)
 steps(g,60)
 assert.equal(p.wear,2)
})
test('a fresh shield can still lose at the rim and respawns restore its strength',()=>{
 for(const strain of [0,185]){
  const g=make(),p=g.p[0]
  Object.assign(p,world(-limit,0),{strain})
  const u=[{brace:true},{},{},{}]
  steps(g,20,u)
  incoming(g,2,0,7);tick(g,u)
  assert.equal(p.strain,strain+2)
  steps(g,20)
  assert.equal(!!p.out,strain>0)
  if(p.out){
   steps(g,125)
   assert.equal(p.wear,0)
   assert.equal(p.recover,0)
   assert.equal(p.brace,false)
   assert.equal(p.strain,0)
  }
 }
})
test('the shield cue allows a sustained block against all eight powers',()=>{
 for(const {id,name} of heroes){
  const g=make('duo','time',[id,0,1,2]),q=g.p[2]
  tick(g,[{fire:true,pin:2},{},{},{}])
  assert.equal(braceThreat(g,q),false)
  const u=idle()
  for(let i=0;i<200&&!q.hits;i++){
   assert.equal(braceThreat(g,g.p[3]),false)
   if(braceThreat(g,q))u[2]={brace:true}
   tick(g,u)
  }
  assert.ok(q.push?.blocked,name)
  const scale=g.fx.at(-1).perfect?.075:.15
  assert.equal(q.strain,Math.round(attacks[id].strain*scale),name)
  assert.equal(q.hits,1,name)
  assert.equal(braceThreat(g,q),false)
 }
})
test('a ring-out cancels an unfinished wind-up but leaves released shots in play',()=>{
 for(const released of [true,false]){
  const g=make()
  tick(g,[{fire:true,pin:2},{},{},{}])
  if(released)steps(g,26)
  g.p[0].out=rules.respawn
  steps(g,80)
  assert.equal(g.p[2].hits,released?1:0)
  assert.equal(g.shots.length,0)
 }
})
test('each power needs about two more clean hits from spawn, with more room near the divider',()=>{
 const oldSpawn=[4,4,3,5,3,4,4,4],oldInside=[6,6,5,5,5,6,5,6]
 const totals=[0,0]
 for(const {id,name} of heroes){
  let fromSpawn
  for(const inside of [false,true]){
   const g=make('duo','time',[id,(id+1)%8,(id+2)%8,(id+3)%8])
   if(inside){
    Object.assign(g.p[0],world(-212,0))
    Object.assign(g.p[2],world(60,0))
   }
   const inputs=[{fire:true,pin:2},{},{},{}]
   for(let i=0;i<1800&&!g.p[2].out;i++)tick(g,inputs)
   assert.equal(g.p[0].score,1,name)
   const extra=g.p[2].hits-(inside?oldInside:oldSpawn)[id]
   assert.ok(extra>=1&&extra<=3,name+' gained '+extra+' hits')
   if(inside)assert.ok(g.p[2].hits>fromSpawn,name)
   else fromSpawn=g.p[2].hits
   totals[Number(inside)]+=extra
  }
 }
 assert.deepEqual(totals,[16,16])
})
for(const mode of ['duo','solo'])for(const rule of ['time','last']){
 test(mode+' '+rule+' keeps playing after a ring-out and stops only at the result',()=>{
  const g=make(mode,rule)
  Object.assign(g.p[0],world(-430,-110),{strain:90})
  strike(g)
  steps(g,30)
  assert.equal(g.p[2].score,1)
  assert.equal(g.winner,null)
  assert.ok(g.fx.some(f=>f.victim===0&&f.scorer===2))
  const at=g.time
  tick(g,[{},{fire:true},{dash:true},{}])
  assert.equal(g.time,at+1/60)
  assert.ok(g.p[1].cd>0&&g.p[2].dash>0)
  steps(g,150)
  assert.equal(g.p[0].out,rule==='time'?0:-1)
  if(rule==='time')g.time=rules.seconds-1/60
  else g.p[1].out=g.p[3].out=-1
  tick(g,idle())
  assert.equal(g.winner,g.p[2].team)
  assert.deepEqual(resultSeats(g,[0,1,2,3]),mode==='duo'?[2,3]:[2])
  assert.deepEqual(resultSeats(g,[0,1]),[0])
  assert.deepEqual(resultSeats(g,[1]),[1])
  assert.deepEqual(resultSeats(g,[]),[])
  const final=structuredClone(g)
  steps(g,120,[{fire:true},{dash:true},{x:1},{brace:true}])
  assert.deepEqual(g,final)
 })
}
test('no one can advance live play and the host handles a draw',()=>{
 const g=make()
 assert.deepEqual(resultSeats(g,[0,1]),[])
 g.time=rules.seconds
 tick(g,idle())
 assert.equal(g.winner,-1)
 assert.deepEqual(resultSeats(g,[0,1]),[0])
})
test('a team earns a shared band, a counter scores it back and respawns respect the line',()=>{
 const g=make()
 Object.assign(g.p[0],world(-limit,0),{strain:65})
 Object.assign(g.p[1],world(-margin,60))
 strike(g);steps(g,21)
 assert.ok(g.court.u<0&&g.court.u>-groundStep)
 steps(g,38)
 assert.equal(g.court.u,-groundStep)
 assert.ok(lanes(g.p[1]).u<=-groundStep-margin+1e-6)
 steps(g,82)
 const p=g.p[0]
 assert.equal(p.out,0);assert.equal(p.strain,0)
 assert.equal(p.x,spawn(0,g.court).x)
 strike(g);assert.equal(p.hits,0)
 Object.assign(g.p[2],world(limit,0),{strain:65})
 strike(g,1,2);steps(g,62)
 assert.equal(g.court.u,0)
 assert.equal(points(g,0),1);assert.equal(points(g,1),1)
 Object.assign(g.p[1],world(-limit,0),{strain:65})
 strike(g,3,1);steps(g,rules.seconds*60)
 assert.equal(g.winner,1)
})
test('solo transfers ground only along axes separating winner and victim',()=>{
 for(const [i,du,dv] of [[1,0,1],[2,1,0],[3,1,1]]){
  const g=make('solo')
  Object.assign(g.p[i],world(half(i)*430,row(i)*110),{strain:90})
  strike(g,0,i);steps(g,64)
  assert.equal(g.court.u,du*groundStep)
  assert.equal(g.court.v,dv*groundStep)
  assert.equal(g.p[0].score,1)
  for(const p of g.p)checkPosition(g,p)
 }
})
test('dash evades for 12 ticks, then takes a quarter impact for 12, even against Metro',()=>{
 for(const [frame,phase,scale] of [[0,'evade',0],[11,'evade',0],[12,'graze',.25],[23,'graze',.25],[24,'',1]]){
  const g=make(),p=g.p[0],u=idle()
  u[0]={dash:true,x:-1}
  if(frame){
   tick(g,u)
   steps(g,frame-1)
  }
  incoming(g,2,0,7)
  if(!frame)g.shots[0].x-=rules.dash
  tick(g,frame?idle():u)
  assert.equal(dashPhase(p),phase)
  assert.equal(g.shots.length,0)
  assert.equal(p.strain,Math.round(13*scale))
  assert.equal(p.hits,scale?1:0)
  assert.equal(g.echoes.length,1)
  if(!scale){
   assert.equal(p.push,null)
   assert.equal(p.guard,0)
   assert.ok(g.fx.at(-1).evaded)
   steps(g,30)
   assert.equal(p.hits,0)
  }else assert.ok(Math.abs(Math.hypot(p.push.x,p.push.y)-51*.5*scale)<1e-7)
 }
})
test('raising a shield during a dash uses just the stronger defense',()=>{
 for(const wear of [0,3]){
  const g=make(),p=g.p[0]
  Object.assign(p,{wear,recover:1})
  tick(g,[{dash:true},{},{},{}])
  steps(g,12)
  incoming(g,2,0,7)
  tick(g,[{brace:true},{},{},{}])
  assert.equal(p.strain,wear?3:1)
  assert.equal(g.fx.at(-1).grazed,!!wear)
  assert.equal(g.fx.at(-1).perfect,!wear)
 }
})
test('dash recharges at 2.5 seconds and its echo lasts only 0.8 seconds',()=>{
 const g=make(),u=[{dash:true},{},{},{}]
 tick(g,u)
 steps(g,49)
 assert.equal(g.echoes.length,0)
 steps(g,99)
 tick(g,u)
 assert.equal(g.echoes.length,0)
 tick(g,u)
 assert.equal(g.echoes.length,1)
})
test('one echo blocks one shot aimed at a teammate, except Metro',()=>{
 for(const id of [0,7]){
  const g=make()
  const [p,q]=g.p
  q.x=p.x;q.y=p.y
  const u=idle();u[0]={x:-1,dash:true};tick(g,u)
  assert.equal(g.p[0].dash,2.5)
  g.shots.push({x:q.x,y:q.y,age:0,spd:1,o:2,target:1,team:1,r:13,a:0,id})
  tick(g,idle())
  assert.equal(q.hits,id===7?1:0)
  if(id===0){strike(g,2,1);assert.equal(q.hits,1)}
 }
})
test('last standing wins, same-tick double out and timed ties draw',()=>{
 for(const mode of ['duo','solo']){
  const g=make(mode,'last')
  for(let i=1;i<4;i++)g.p[i].out=-1
  tick(g,idle());assert.equal(g.winner,0)
  const h=make(mode,'last');h.p[1].out=h.p[3].out=-1
  for(const i of [0,2]){
   Object.assign(h.p[i],world(half(i)*430,-100),{strain:88})
   incoming(h,2-i,i)
  }
  steps(h,25);assert.equal(h.winner,-1);assert.equal(h.court.goalU,0)
  const t=make(mode);steps(t,rules.seconds*60+2);assert.equal(t.winner,-1)
 }
})
test('all eight attacks reach a stationary target',()=>{
 for(const {name,id} of heroes){
  const g=make('duo','time',[id,0,1,2])
  const u=idle();u[0]={fire:true,pin:2};tick(g,u)
  assert.ok(g.shots[0].age<0)
  steps(g,180);assert.equal(g.p[2].hits,1,name)
 }
})
test('each power tracks the chosen runner even after a switch during wind-up',()=>{
 for(const {name,id} of heroes){
  const g=make('duo','time',[id,0,1,2])
  tick(g,[{fire:true,pin:2},{},{},{}])
  assert.ok(g.shots.length>0&&g.shots.every(s=>s.target===2),name)
  for(let i=0;i<260;i++){
   tick(g,[{pin:3},{},{x:1,y:i<95?1:-1},{}])
   assert.equal(g.p[0].aim,3)
  }
  assert.deepEqual(g.p.map(p=>p.hits),[0,0,1,0],name)
  assert.equal(g.shots.length,0)
 }
})
test('a closer rival cannot intercept a shot, even in individual play',()=>{
 for(const mode of ['solo','duo']){
  const g=make(mode)
  Object.assign(g.p[0],world(-270,-150))
  Object.assign(g.p[2],world(80,-45))
  Object.assign(g.p[3],world(380,45))
  tick(g,[{pin:3,fire:true},{},{},{}])
  steps(g,110)
  assert.deepEqual(g.p.map(p=>p.hits),[0,0,0,1])
 }
})
test('an eliminated target cancels pending hits instead of passing them to a rival',()=>{
 const g=make()
 tick(g,[{pin:2,fire:true},{},{},{}])
 g.p[2].out=2
 steps(g,20)
 assert.equal(g.shots.length,0)
 assert.equal(g.p[0].aim,3)
 steps(g,120)
 assert.deepEqual(g.p.map(p=>p.hits),[0,0,0,0])
})
test('a stale, allied or invalid mark cannot redirect an attack on the server',()=>{
 const g=make()
 g.p[2].out=2
 for(const pin of [0,1,2,99]){
  tick(g,[{fire:true,pin},{},{},{}])
  assert.equal(g.shots.length,0)
  assert.equal(g.p[0].cd,0)
 }
 tick(g,[{fire:true,pin:3},{},{},{}])
 assert.equal(g.shots[0].target,3)
})
test('a shield absorbs a guided shot without a delayed hit when it expires',()=>{
 const g=make()
 g.p[2].guard=1
 tick(g,[{pin:2,fire:true},{},{},{}])
 steps(g,100)
 assert.equal(g.p[2].guard,0)
 assert.equal(g.p[2].hits,0)
 assert.equal(g.shots.length,0)
})

test('bot scrimmages and side-effect-free prediction respect all four seats',()=>{
 for(const mode of ['duo','solo']){
  const g=make(mode)
  for(let i=0;i<5400;i++){
   tick(g,[])
   for(const p of g.p)checkPosition(g,p)
  }
  assert.ok(g.p.some(p=>p.score))
  const start=make(mode)
  const before=structuredClone(start)
  for(const p of start.p)move(start,{...p},{x:.8,y:.7,dash:true},.16,true)
  assert.deepEqual(start,before)
 }
})
test('diagonal projection and pointer inverse agree in portrait and landscape',()=>{
 const v=world(0,100)
 assert.ok(v.x>0&&v.y>0)
 for(const view of [{cx:195,cy:460,scale:.35},{cx:640,cy:390,scale:.88}]){
  for(const p of make().p){
   const screen=project(view,p)
   const result=unproject(view,screen.x,screen.y)
   assert.ok(Math.hypot(p.x-result.x,p.y-result.y)<1e-7)
  }
  const g=make(),p=g.p[0],start=project(view,p)
  move(g,p,{x:1,y:1},1/60)
  const end=project(view,p)
  assert.ok(Math.abs(end.x-start.x-(end.y-start.y))<1e-6)
 }
})
test('target cycling skips allies and eliminated players, then recovers after respawn',()=>{
 const g=make(),p=g.p[0]
 assert.equal(lock(g,p,1).i,2)
 assert.equal(cycleTarget(g,p),3)
 assert.equal(cycleTarget(g,p,3),2)
 g.p[2].out=2
 assert.equal(lock(g,p,2).i,3)
 assert.equal(cycleTarget(g,p,3),3)
 g.p[3].out=-1
 assert.equal(cycleTarget(g,p),-1)
 steps(g,122)
 assert.equal(cycleTarget(g,p),2)
 const h=make('solo')
 assert.deepEqual([1,2,3].map(i=>cycleTarget(h,h.p[0],i)),[2,3,1])
})
test('Flick banks off the circular rim once and hits across the diagonal',()=>{
 const g=make('duo','time',[3,2,0,1])
 tick(g,[{fire:true,pin:2},{},{},{}])
 const shot=g.shots[0],initial=shot.a
 for(let i=0;i<180&&!shot.bank;i++)tick(g,idle())
 assert.ok(shot.bank&&shot.a!==initial)
 assert.ok(Math.hypot(shot.x,shot.y)<=500)
 steps(g,140)
 assert.equal(g.p[2].hits,1)
})
test('Flick can drive a rival at the edge off the court after the rebound',()=>{
 const g=make('duo','last',[3,2,0,1]),q=g.p[2]
 Object.assign(q,world(limit,0),{strain:90})
 tick(g,[{fire:true,pin:2},{},{},{}])
 steps(g,165)
 assert.equal(q.out,-1)
 assert.equal(g.p[0].score,1)
})
