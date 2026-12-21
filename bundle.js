// Build or verify the standalone practice file on Windows and macOS.
import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync('public/'+file,'utf8').replaceAll('\r\n','\n')
const css=read('style.css').replace(/url\(([^)]+\.(ttf|webp))\)/g,(_,file,ext)=>{
  const type=ext==='ttf'?'font/ttf':'image/webp'
  return 'url(data:'+type+';base64,'+readFileSync('public/'+file).toString('base64')+')'
})
const js=['../sfx/synth.js','arena.js','game.js','art.js','lineup.js','audio.js','client.js'].map(file=>read(file).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
const html=read('index.html').replaceAll('{{version}}',JSON.parse(readFileSync('package.json')).version)
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="client.js"></script>',()=>'<script type="module">'+js+'</script>')
const output=Buffer.from(html+'\n<!-- Barlow fonts\n'+readFileSync('assets/barlow-OFL.txt','utf8').replaceAll('\r\n','\n')+'\n-->\n')
if(process.argv.includes('--check')){
  if(!output.equals(readFileSync('Gully Storm.html'))){
    console.error('Offline HTML differs from the build. Review the sources and run npm run build.')
    process.exitCode=1
  }
}else writeFileSync('Gully Storm.html',output)

