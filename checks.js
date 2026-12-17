import {limit,lanes,world,constrain,margin,front,project,unproject} from './public/arena.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {tick,make,heroes,rules,points,cycleTarget,lock,move} from './public/game.js'

const idle=()=>[{},{},{},{}]
function steps(g,n,u=idle()){for(let i=0;i<n;i++)tick(g,u)}
function strike(g,attacker=2,victim=0){
 const p=g.p[victim]
 g.shots.push({x:p.x,y:p.y,age:0,spd:1,o:attacker,target:victim,team:g.p[attacker].team,r:13,a:0,id:0})
 tick(g,idle())
}
for(const mode of ['duo','solo']){
 test(mode+' keeps all four heroes in bounds, even dashing and losing strips',()=>{
  const g=make(mode)
  for(const hits of [0,1,2]){
   g.p.forEach(p=>p.hits=hits)
   for(const x of [-1,1])for(const y of [-1,1]){
    steps(g,240,g.p.map(()=>({x,y,dash:true})))
    g.p.forEach(p=>{
     checkPosition(p,mode)
    })
   }
  }
 })
}
test('friendly pass, three-hit ring-out, safe return and timed win',()=>{
 const g=make()
 strike(g,1,0);assert.equal(g.p[0].hits,0);g.shots=[]
 for(let i=1;i<=3;i++){
   strike(g);assert.equal(g.p[0].hits,i)
   if(i!==3)steps(g,55)
 }
 assert.equal(points(g,1),1)
 steps(g,122);assert.equal(g.p[0].out,0)
 strike(g);assert.equal(g.p[0].hits,0)
 steps(g,rules.seconds*60);assert.equal(g.winner,1)
})
test('one echo blocks one shot aimed at a teammate, except Metro',()=>{
 for(const id of [0,7]){
  const g=make()
  const [p,q]=g.p
  q.x=p.x;q.y=p.y
  const u=idle();u[0]={x:-1,dash:true};tick(g,u)
  assert.ok(g.p[0].dash>3)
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
   const p=h.p[i];p.hits=2;constrain(mode,p)
    h.shots.push({x:p.x,y:p.y,a:0,spd:1,o:2-i,target:i,team:h.p[2-i].team,r:15,id:0,age:0})

  }
  tick(h,idle());assert.equal(h.winner,-1)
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

function checkPosition(p,mode){
 const {u,v}=lanes(p)
 assert.ok(Math.hypot(p.x,p.y)<=limit+1e-7)
 assert.ok((p.i<2?-u:u)>=front(p.hits)-1e-7)
 if(mode==='solo')assert.ok((p.i%2?v:-v)>=margin-1e-7)
}
test('bots, knockback, respawn and movement prediction obey the same circular sectors',()=>{
 for(const mode of ['duo','solo']){
  const g=make(mode)
  for(let i=0;i<3600;i++){
   tick(g,[])
   for(const p of g.p)checkPosition(p,mode)
  }
  for(let i=0;i<4;i++){
   const h=make(mode),p=h.p[i],origin={...p}
   for(let hit=1;hit<=3;hit++){
    strike(h,(i+2)%4,i)
    checkPosition(p,mode)
    assert.equal(p.hits,hit)
    for(let a=0;a<360;a+=10){
     const future={...p}
     move(h,future,{x:Math.sin(a),y:Math.cos(a),dash:true},.16,true)
     checkPosition(future,mode)
    }
    assert.equal(h.echoes.length,0)
    steps(h,55)
   }
   steps(h,70)
   assert.equal(p.hits,0)
   assert.equal(p.x,origin.x)
   assert.equal(p.y,origin.y)
  }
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
