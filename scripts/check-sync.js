import {spawnSync} from 'node:child_process'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))

function git(...args){
  const result=spawnSync('git',['--no-optional-locks',...args],{
    encoding:'utf8',timeout:30000,env:{...process.env,GIT_TERMINAL_PROMPT:'0'}
  })
  if(result.status!==0)throw Error('git '+args[0]+' failed. Check Git, repository access and connectivity.')
  return result.stdout.trimEnd()
}

function check(ok,message){
  if(!ok)throw Error(message)
}

function verify(){
  const branch=git('branch','--show-current')
  check(branch==='main','Expected main. Current checkout is '+(branch||'detached HEAD')+'.')
  const origin=git('remote','get-url','origin')
  check(/^(?:git@github\.com:|ssh:\/\/git@github\.com\/|https:\/\/github\.com\/)abarberenacpds\/inception-gully(?:\.git)?$/i.test(origin),
    'Check origin. Expected github.com/abarberenaCPDS/inception-gully.')
  const head=git('rev-parse','HEAD')
  const remote=git('ls-remote','--exit-code','origin','refs/heads/main').split(/\s/)[0]
  console.log('Local main ',head,'\nGitHub main',remote)
  check(!git('status','--porcelain=v1','--untracked-files=normal'),
    'Local changes found. Run git status --short and preserve your work before syncing.')
  check(head===remote,'Commits differ. Fetch and inspect git log --left-right --oneline HEAD...origin/main before pulling or pushing.')

  const deck='My Journey to AZ-204 - Team Session.pptx'
  const extras=readdirSync('docs').filter(name=>/\.pptx$/i.test(name)&&name!==deck&&!/^(~\$|\.~lock\.)/.test(name))
  check(!extras.length,'Multiple decks found in docs. Review and archive superseded presentations outside the checkout.')
  if(existsSync('.az204-work'))console.warn('Presentation workspace found. Keep generation output outside this checkout.')
  if(readdirSync('docs').some(name=>/^(~\$|\.~lock\.).*\.pptx/i.test(name)))console.warn('PowerPoint lock found. Save and close the deck before switching computers.')

  // Media tracks the last recorded session, which can differ from the package version.
  const capture='v1.9.1'
  for(const file of ['docs/'+deck,'docs/previews/arena-'+capture+'.png','docs/previews/lineup-'+capture+'.png',
    'docs/previews/practice-'+capture+'.mp4','Gully Storm.html']){
    check(existsSync(file)&&git('hash-object','--no-filters','--',file)===git('rev-parse',head+':'+file),
      'Missing file or byte mismatch: '+file)
    console.log('Verified',file)
  }
  const {version}=JSON.parse(readFileSync('package.json','utf8'))
  const lock=JSON.parse(readFileSync('package-lock.json','utf8'))
  check(version&&version===lock.version&&version===lock.packages[''].version,'Package versions differ. Review package.json and package-lock.json.')
  const build=spawnSync(process.execPath,['bundle.js','--check'],{stdio:'inherit'})
  check(build.status===0,'Offline build verification failed.')
  console.log('In sync with GitHub main. Offline build v'+version+' is reproducible.')
}

try{verify()}catch(error){
  console.error('Sync check failed:',error.message)
  process.exitCode=1
}
