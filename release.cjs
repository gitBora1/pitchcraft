const fs=require('node:fs'),v=process.argv[2]
if(!/^v\d+\.\d+\.\d+$/.test(v))throw Error('Use vX.Y.Z')
let html=fs.readFileSync('index.html','utf8').replaceAll(/v\d+\.\d+\.\d+/g,v)
const fan='data:audio/mpeg;base64,'+fs.readFileSync('turbofan.mp3').toString('base64')
const audio='data:audio/mpeg;base64,'+fs.readFileSync('skyline.mp3').toString('base64')
fs.writeFileSync(v+'.html',html.replace('src="turbofan.mp3"','src="'+fan+'"').replace('src="skyline.mp3"','src="'+audio+'"').replace(/<script src=([\w.]+)><\/script>/g,(_,f)=>'<script>'+fs.readFileSync(f,'utf8')+'</script>'),{flag:'wx'})
fs.writeFileSync('index.html',html)
