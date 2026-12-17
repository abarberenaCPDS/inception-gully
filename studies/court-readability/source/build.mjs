// Read-only snapshot of the game's renderer, simulation and fonts.
import {readFileSync, writeFileSync} from 'node:fs'
import {relative} from 'node:path'
import {fileURLToPath} from 'node:url'
const read=(name,encoding='utf8')=>readFileSync(new URL(name,import.meta.url),encoding)
const game=name=>'../../../public/'+name
const script=name=>read(name).replace(/^import .*$/gm,'').replace(/^export /gm,'')
const fonts=['BarlowCondensed-ExtraBoldItalic','Barlow-Medium','Barlow-Bold'].map((name,i)=>
  "@font-face{font-family:"+(i?'Barlow':'Display')+";font-weight:"+(i===2?700:400)+";src:url(data:font/ttf;base64,"+read(game(name+'.ttf'),'base64')+")}").join('\n')
const code=[script('baseline/game.js'),script('baseline/art.js'),script('rally.js'),read('concepts.js'),read('viewer.js')].join('\n')
const html=read('template.html').replace('/* FONTS */',()=>fonts).replace('/* PREVIEW */',()=>code)
const target=new URL('../Court Study.html',import.meta.url)
writeFileSync(target,html+'\n<!--\n'+read('../../../assets/barlow-OFL.txt')+'\n-->\n')
console.log('Created',relative(process.cwd(),fileURLToPath(target)))
