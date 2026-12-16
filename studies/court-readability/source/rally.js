// Scripted controls, one input per simulation tick. No changes to actor state.
import {make,tick} from '../../../public/game.js'
export const duration=300, dashFrame=158
export function replay(dodge){
 const g=make('duo','time',[0,2,4,1]), frames=[structuredClone(g)]
 for(let f=1;f<=duration;f++){
  const span=(a,b)=>Number(f>=a&&f<b)
  const inputs=[
   {x:-span(3,25)+span(211,231)-span(276,298),
    y:-span(213,245),dash:dodge&&f===dashFrame,fire:f===21||f===215,pin:2},
   {x:span(10,38)-span(118,135)+span(204,222),y:-span(28,44)+span(103,135)-span(242,262),fire:f===110,pin:3},
   {x:span(2,28)-span(200,226),y:span(23,49)-span(77,98)+span(192,220)-span(280,314),fire:f===90,pin:0},
   {x:-span(17,40)+span(133,159)-span(252,280),y:span(40,54)-span(163,190)+span(231,256),fire:f===60,pin:1}
  ]
  tick(g,inputs)
  frames.push(structuredClone(g))
 }
 return frames
}
