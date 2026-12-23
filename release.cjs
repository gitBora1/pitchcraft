const fs=require('node:fs'),v=process.argv[2]
if(!/^v\d+\.\d+\.\d+$/.test(v))throw Error('Use vX.Y.Z')
let html=fs.readFileSync('index.html','utf8').replaceAll(/v\d+\.\d+\.\d+/g,v)
const standalone=html.replace(/src="([\w.]+\.mp3)"/g,(_,file)=>
 'src="data:audio/mpeg;base64,'+fs.readFileSync(file).toString('base64')+'"')
 .replace(/<script src=([\w.]+)><\/script>/g,(_,file)=>'<script>'+fs.readFileSync(file,'utf8')+'</script>')
fs.writeFileSync(v+'.html',standalone,{flag:'wx'})
fs.writeFileSync('index.html',html)
