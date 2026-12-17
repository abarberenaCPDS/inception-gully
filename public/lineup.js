// Shared by the local lineup and the room server.
export function nametag(raw){
  if(typeof raw!=='string')return ''
  const name=raw.normalize('NFC').replace(/[\p{C}\p{Default_Ignorable_Code_Point}\u2800]/gu,'').trim().replace(/\s+/gu,' ')
  if(!/[\p{L}\p{N}\p{So}]/u.test(name)||name.length>16)return ''
  return name
}
export function fillHeroes(ids,random=Math.random){
  const free=Array.from({length:8},(_,i)=>i).filter(i=>!ids.includes(i))
  return ids.map(id=>id??free.splice(Math.floor(random()*free.length),1)[0])
}
