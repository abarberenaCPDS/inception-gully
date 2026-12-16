// Repeatable scrimmages. All eight heroes rotate through every seat.
import {make,tick,heroes} from './public/game.js'
for(const mode of ['duo','solo'])for(const rule of ['time','last']){
 const seconds=[],points=heroes.map(()=>0)
 let ties=0,unfinished=0
 for(const row of [[0,2,4,7],[0,1,2,3],[0,3,5,4],[0,4,3,6]]){
   for(let offset=0;offset<8;offset++){
     const g=make(mode,rule,row.map(n=>(n+offset)%8))
     for(let i=0;i<7200&&g.winner===null;i++)tick(g,[])
     if(g.winner===null)unfinished++
     if(g.winner===-1)ties++
     g.p.forEach(p=>points[p.id]+=p.score)
     seconds.push(g.time)
   }
 }
 seconds.sort((a,b)=>a-b)
 console.log(mode,rule,{games:seconds.length,unfinished,ties,medianSeconds:+((seconds[15]+seconds[16])/2).toFixed(1),
    range:[Math.round(seconds[0]),Math.round(seconds.at(-1))],ringOutsByHero:points.join(' ')})
}
