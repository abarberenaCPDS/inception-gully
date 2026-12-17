import {createHash} from 'node:crypto'

export const repo='abarberenaCPDS/inception-gully'
export const owner='43246964'
export const fingerprint=key=>createHash('sha256').update(key).digest('hex')

export function eligible(run,key,now=Date.now()){
  const age=now-Date.parse(run.created_at)
  return /^[a-f0-9]{64}$/.test(key)&&age>=0&&age<600000&&run.event==='workflow_dispatch'&&
    run.head_repository?.id===1499755013&&run.head_branch==='main'&&String(run.actor?.id)===owner&&run.conclusion==='success'&&
    run.display_title==='Host '+fingerprint(key)
}

// Only the public run title is verified. No GitHub credential ever leaves the host CLI.
export function authorizer(){
  let pending,refresh=0
  return async key=>{
    if(typeof key!=='string'||!/^[a-f0-9]{64}$/.test(key))return false
    if(!pending||Date.now()>refresh){
      refresh=Date.now()+65000
      pending=fetch('https://api.github.com/repos/'+repo+'/actions/workflows/host.yml/runs?branch=main&event=workflow_dispatch&per_page=10',{
        headers:{'User-Agent':'Gully-Storm-Arcade'},signal:AbortSignal.timeout(7500)
      }).then(async r=>{
        if(!r.ok)throw Error('Host verification unavailable')
        return (await r.json()).workflow_runs
      })
    }
    const ok=(await pending).some(r=>eligible(r,key))
    if(ok)pending=null
    return ok
  }
}
