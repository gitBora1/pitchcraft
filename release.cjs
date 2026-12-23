const fs=require('node:fs'),v=process.argv[2]
if(!/^v\d+\.\d+\.\d+$/.test(v))throw Error('Use vX.Y.Z')
let html=fs.readFileSync('index.html','utf8').replaceAll(/v\d+\.\d+\.\d+/g,v)
fs.writeFileSync(v+'.html',html.replace(/<script src=([\w.]+)><\/script>/g,(_,f)=>'<script>'+fs.readFileSync(f,'utf8')+'</script>'),{flag:'wx'})
fs.writeFileSync('index.html',html)
