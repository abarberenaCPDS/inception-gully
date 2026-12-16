import test from 'node:test'
import assert from 'node:assert/strict'
import {tick,make,heroes,rules,bounds,points} from './public/game.js'

const idle=()=>[{},{},{},{}]
function steps(g,n,u=idle()){for(let i=0;i<n;i++)tick(g,u)}
function strike(g,attacker=2,victim=0){
 const p=g.p[victim]
 g.shots.push({x:p.x,y:p.y,age:0,spd:1,o:attacker,team:g.p[attacker].team,r:13,a:0,id:0})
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
     const b=bounds(mode,p.i,hits)
     assert.ok(p.x>=b.left&&p.x<=b.right&&p.y>=b.top&&p.y<=b.bottom)
     assert.ok(p.i<2?p.x<600:p.x>600)
     if(mode==='solo')assert.ok(p.i%2?p.y>368:p.y<368)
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
  g.shots.push({x:q.x,y:q.y,age:0,spd:1,o:2,team:1,r:13,a:0,id})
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
   const p=h.p[i];p.hits=2
   h.shots.push({x:i?1000:200,y:p.y,a:0,spd:1,o:2-i,team:h.p[2-i].team,r:15,id:0,age:0})
   p.x=i?1000:200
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
