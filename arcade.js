const paints=[['Route colors',null,0],['Coral Rush','#f74849',35],['Royal Plum','#804ce4',60],['Solar Gold','#e59612',90],['Midnight','#17284c',125]]
save.owned??=[0];save.paint??=0;save.stars??=[0,0,0]
const runSound=$('pickup')
function playPickup(){
 if(save.chime===false)return
 runSound.preservesPitch=false;runSound.currentTime=0;runSound.volume=.42
 runSound.playbackRate=.92+Math.min(10,run.chain)*.075
 runSound.play().catch(()=>{})
}
function chimeText(){$('chime').textContent=save.chime===false?'Chime off':'Chime on'}
$('chime').onclick=()=>{save.chime=save.chime===false;bank();chimeText();if(save.chime)playPickup();else runSound.pause()}
chimeText()
function paintShop(){
 const box=$('paints')
 box.replaceChildren()
 paints.forEach(([title,c,cost],i)=>{
  const owned=save.owned.includes(i),b=document.createElement('button')
  b.style.borderBottom='4px solid '+(c||'#4dddd7')
  b.textContent=title+(i===save.paint?' ✓':owned?'':' · '+cost+' ◉')
  b.disabled=!owned&&save.coins<cost
  b.onclick=()=>{
    if(!owned){if(save.coins<cost)return;save.coins-=cost;save.owned.push(i)}
    save.paint=i;bank();paintShop();playPickup()
  }
  box.append(b)
 })
}
function badge(x,y,w,h,color,r=10){
 C.beginPath();C.roundRect(x,y,w,h,r);C.fillStyle=color;C.fill()
}
function token(x,y,rare,star,k,clock){
 C.save();C.translate(x,y);C.scale(k,k)
 const a=rare?'#43fff1':'#ffda45',b=rare?'#0ca7b2':'#e8950b',c=rare?'#065877':'#a55712'
 const pulse=1+.06*Math.sin(clock*4)
 oval(0,0,28*pulse,28*pulse,rare?'#72fff855':'#ffe88344')
 C.scale(.7+.3*Math.abs(Math.cos(clock*2.2)),1)
 oval(0,2,20,20,c);oval(0,0,20,20,'#fff4bc');oval(0,0,18,18,a);oval(0,1,14,14,c);oval(0,2,13,13,b)
 shape('#fff6b7','M0 -11L3 -3L12 -2L5 4L7 12L0 7L-7 12L-5 4L-12 -2L-3 -3Z')
 if(rare){shape('#f1ffff','M0 -12L10 0L0 12L-10 0Z');shape('#1cbeb9','M0 -6L5 0L0 6L-5 0Z')}
 C.restore()
 if(star){C.beginPath();C.arc(x,y,31*k,0,7);C.strokeStyle='#fff9d4';C.lineWidth=3;C.stroke()}
 if(Math.sin(clock*3)>.15){C.save();C.translate(x+14*k,y-15*k);C.scale(k,k);shape('white','M0 -11L2 -2L10 0L2 2L0 10L-2 2L-11 0L-2 -2Z');C.restore()}
}
function trails(X,ground,scale,width,cx,cy){
 if(s.roll)return
 const Y=h=>ground-39-h*scale
 for(const key of ['h','high']){
   const rare=key==='high'
   C.save();C.beginPath();C.rect(0,65,width,415);C.clip()
   C.beginPath()
   for(let i=1;i<gates.length;i++){
     const a=gates[i-1],b=gates[i]
     if(b.hit||b.missed||a[key]===null&&b[key]===null)continue
     C.moveTo(X(a.x),Y(a[key]??a.h));C.lineTo(X(b.x),Y(b[key]??b.h))
   }
   C.setLineDash([3,11]);C.lineCap='round';C.lineWidth=3;C.strokeStyle=rare?'#93fffc':'#fff6b5';C.stroke();C.restore()
   for(const g of gates){
     if(g.hit||g.missed||g[key]===null)continue
     const x=X(g.x),y=Y(g[key])
     if(x<0||x>width+40||y<71||y>510)continue
     token(x,y,rare,g.star,g.star?1.16:1,s.time+g.index*.61)
   }
 }
 const next=gates.find(g=>!g.hit&&!g.missed)
 if(next&&s.air){
   const target=next.high!==null&&s.h>(next.h+next.high)/2?next.high:next.h
   const y=Y(target)
   if(y<85||y>449||X(next.x)>width){
     const top=y<cy
     const ty=clip(y,100,446),tx=clip(X(next.x),cx+56,width-133)
     badge(tx-4,ty-17,125,32,'#102643ec')
     label((top?'▲ ':'▼ ')+target+' m',tx+7,ty+5,17,'#ffdd62')
   }
 }
}
function sparks(cx,cy){
 for(const item of run.recent){
   const f=(s.time-item.time)/1.5
   if(f<0||f>=1)continue
   C.save();C.globalAlpha=1-f*f
   const tint=item.top?'#81fff7':'#ffdf5c'
   for(let j=0;j<17;j++){
     const a=j*2.4,r=(34+j%4*21)*Math.sqrt(f)
     const x=cx+r*Math.cos(a)-75*f,y=cy+r*Math.sin(a)+30*f*f
     line(x,y,x+Math.cos(a)*7,y+Math.sin(a)*7,j%3?tint:'white',3)
   }
   const y=cy-64-39*f,x=cx-38-20*f
   badge(x,y-23,77,31,'#102441ed');label('+'+item.value+' ◉',x+9,y,21,tint)
   C.restore()
 }
 if(s.air&&s.time<run.magnetUntil){
   C.save();C.setLineDash([5,7]);C.strokeStyle='#fef3b8';C.lineWidth=2;C.beginPath();C.arc(cx,cy,70,0,Math.PI*2);C.stroke();C.restore()
 }
 if(run.chain>=4&&s.air){
   for(let i=0;i<2;i++)for(let j=0;j<14;j++){
     const x=cx-141-j*14,y=cy+143*Math.sin(s.t)-9+i*6+Math.sin(j*.35+s.time*3)*4
     C.globalAlpha=.7-j*.045;rect(x,y,14,3,run.chain>=8?'#ffce47':'#80fff7')
   }
   C.globalAlpha=1
 }
}
function ribbon(width,compact){
 const x=compact?14:24,y=16,w=width-x*2
 badge(x,y,w,47,'#0a2039e8',12)
 const left=compact?174:270,right=compact?width-185:width-271
 label(s.roll?'ROLL OUT':routes[mission].name,x+14,y+30,compact?19:20,'white')
 const progress=clip(s.x/end,0,1)
 badge(left,y+21,right-left,6,'#47617a',3)
 if(progress>0)badge(left,y+21,(right-left)*progress,6,'#66edda',3)
 for(let g of gates)oval(left+(right-left)*g.x/end,y+24,g.star?5:3,g.star?5:3,g.hit?'#61f6d5':g.missed?'#7e8391':g.star?'#ffbd3b':'#ffe59e')
 const pos=left+progress*(right-left)
 C.save();C.translate(pos,y+24);shape('white','M-10 -2L-16 -10H-11L-1 -3H4L-2 -12H3L11 -3Q23 0 11 3H3L-4 12H-9L-4 3H-10Z');C.restore()
 label(Math.max(0,(end-s.x)/1000).toFixed(1)+' km',right+24,y+30,compact?17:18)
 label('◉ '+earned,width-(compact?94:128),y+30,20,'#ffdb5e')
 if(mode==='run'&&s.air){
   badge(x,76,compact?184:221,57,'#0c2139e6')
   if(s.time<run.magnetUntil){
     badge(x,137,compact?155:183,29,'#fff2be')
     label('MAGNET  '+(run.magnetUntil-s.time).toFixed(1)+' s',x+12,157,16,'#624213')
   }
   label(run.count+' / '+gates.length+'   •   ×'+run.boost,x+13,102,21,run.boost>1?'#ffdd5e':'white')
   for(let i=0;i<8;i++)badge(x+14+i*(compact?20:24),113,compact?16:20,7,i<run.chain?'#ffd84e':'#37546b',2)
 }
}
function briefing(width,compact){
 const ready=mode==='ready',won=mode==='over'&&s.roll&&!s.fault
 if(!ready&&mode!=='over'&&mode!=='pause')return
 const left=compact?24:44,top=compact?84:94
 C.save();C.translate(left,top);if(compact)C.scale(.81,.81)
 const size=ready?438:426
 badge(0,0,size,155,'#0b2039e9',17)
 badge(0,20,5,44,ready?'#61ebd3':'#ffc84b',2)
 const stars=won?gradeRun(run,gates.length):save.stars[mission]
 label(ready?'0'+(mission+1)+'   /   '+routes[mission].tag:mode==='pause'?'FLIGHT PAUSED':won?'TOUCHDOWN   /   SAFE STOP':'FLIGHT REPORT',20,29,15,'#7af0da')
 label('★'.repeat(stars)+'☆'.repeat(3-stars),size-92,31,21,'#ffd25c')
 C.font='italic 900 35px Arial';C.fillStyle='white'
 C.fillText(ready?routes[mission].name:mode==='pause'?'Ready to resume?':won?'Cleared the route!':s.fault||'Try another run',20,70,size-36)
 if(ready){
   label(gates.length+' pickups   /   Climb for bonus diamonds',20,103,17,'#d7e8f5')
   label('Ring = 5s magnet   /   Best '+save.best[mission]+' ◉',20,133,16,'#ffd25c')
 }else{
   label(run.count+' of '+gates.length+' picked up   ·   '+run.high+' diamonds',20,102,17)
   label('Best chain '+run.record+'   /   '+earned+' ◉ in flight',20,133,16,'#ffda58')
 }
 C.restore()
 if(ready&&compact){
   for(let i=0;i<4;i++)token(440+i*65,305-19*i,i>=2,i===3,.76,performance.now()/1000+i*.5)
 }
 if(ready&&!compact){
   for(let i=0;i<5;i++)token(546+i*65,248-24*i+Math.sin(i)*8,i>=3,i===4,.78,performance.now()/1000+i*.52)
 }
}
