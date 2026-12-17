import {randomBytes} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'
import {repo,owner,fingerprint} from '../room/auth.js'

const gh=(...args)=>execFileSync('gh',args,{encoding:'utf8',timeout:30000}).trim()
if(gh('api','user','--jq','.id')!==owner)throw Error('Sign in to gh as the arcade owner.')
const secret=randomBytes(32).toString('hex')
const hash=fingerprint(secret)
gh('workflow','run','host.yml','--repo',repo,'--ref','main','-f','fingerprint='+hash)
console.log('Waiting for GitHub to confirm the host account…')
for(let i=0;i<40;i++){
  await delay(4000)
  const run=JSON.parse(gh('run','list','--repo',repo,'--workflow','host.yml','--limit','10','--json','displayTitle,conclusion'))
    .find(r=>r.displayTitle==='Host '+hash)
  if(!run?.conclusion)continue
  if(run.conclusion!=='success')throw Error('GitHub did not authorize this room.')
  console.log('Open privately within 10 minutes. Share only the team invitation from the lobby.')
  console.log('https://abe-arcade.blueglacier-8ff0d289.westus2.azurecontainerapps.io/room/#host='+secret)
  process.exit(0)
}
throw Error('GitHub did not finish in time. Try npm run host again.')
