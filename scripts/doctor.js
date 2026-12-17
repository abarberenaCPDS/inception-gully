import {spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'

function check(label,ok){
  console.log(ok?'OK   ':'CHECK',label)
  if(!ok)process.exitCode=1
}
check('Node 24 or newer ('+process.version+')',Number(process.versions.node.split('.')[0])>=24)
check('npm dependencies',existsSync(new URL('../node_modules/ws/package.json',import.meta.url)))
for(const [label,cmd] of [
  ['Git','git --version'],['Terraform','terraform version'],
  ['Docker engine','docker info'],['GitHub CLI login','gh auth status'],
  ['Azure CLI login','az account show'],['Azure Container Apps','az containerapp --help']
]){
  check(label,spawnSync(cmd,{shell:true,stdio:'ignore',timeout:20000}).status===0)
}
