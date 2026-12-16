// Produce a stand-alone practice build for double-clicking on a Mac.
import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync('public/'+file,'utf8')
const css=read('style.css').replace(/url\(([^)]+.ttf)\)/g,(_,f)=>'url(data:font/ttf;base64,'+readFileSync('public/'+f).toString('base64')+')')
const js=['game.js','art.js','client.js'].map(file=>read(file).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="client.js"></script>',()=>'<script type="module">'+js+'</script>')
writeFileSync('Gully Storm.html',html+'\n<!-- Barlow fonts\n'+readFileSync('assets/barlow-OFL.txt','utf8')+'\n-->\n')

