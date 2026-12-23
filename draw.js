const C=ctx
function rect(x,y,w,h,c){C.fillStyle=c;C.fillRect(x,y,w,h)}
function oval(x,y,w,h,c){C.beginPath();C.ellipse(x,y,w,h,0,0,7);C.fillStyle=c;C.fill()}
function shape(c,path){C.fillStyle=c;C.fill(new Path2D(path))}
function label(t,x,y,n=16,c='white'){C.font='bold '+n+'px system-ui';C.fillStyle=c;C.fillText(t,x,y)}
function jet(color){
 const w=Math.sqrt(p.wing/420),e=p.tail/30
 C.save();C.scale(1.18,1.18)
 // Orthographic starboard view. Opposite wing, engine and wheels are occluded.
 if(s.gear>0){
   C.save();C.translate(0,10);C.scale(1,s.gear);C.translate(0,-10)
   for(let x of [-18,95]){
     rect(x-1.6,8,3.2,21,'#33485d');rect(x-1,18,1.5,8,'#d2e2ea')
     rect(x-6,26,12,2,'#405064')
   }
   for(let x of [-26,-18,-10,95]){
     oval(x,29,4.2,4.2,'#122238');oval(x,29,2.2,2.2,'#879aaa');oval(x,29,.9,.9,'#324862')
     oval(x+2.5*Math.cos(s.x/1.2),29+2.5*Math.sin(s.x/1.2),.7,.7,'white')
   }
   C.restore()
 }
 shape(color,'M-114 -6L-132 -56Q-133 -59 -129 -59H-116Q-113 -59 -111 -56L-82 -20Q-77 -14 -63 -12Z')
 shape('#ffffff','M-122 -49L-100 -31L-115 -36L-116 -26Z')
 shape('#ffffff65','M-108 -48L-82 -18L-76 -15L-85 -16Z')
 const hull=C.createLinearGradient(0,-14,0,15)
 hull.addColorStop(0,'#ffffff');hull.addColorStop(.48,'#f5faff');hull.addColorStop(.8,'#d5e3ee');hull.addColorStop(1,'#9db6c9')
 shape(hull,'M-138 -8Q-136 -11 -108 -12L-76 -14H87Q104 -14 113 -5Q133 0 133 5Q132 12 112 14H-51Q-66 14 -79 9L-132 -4Q-138 -5 -138 -8Z')
 shape(color,'M-134 -7Q-88 2 -55 2H131Q129 5 121 6H-60Q-84 6 -134 -7')
 shape('#152e47','M102 -10Q107 -9 113 -4L105 -3L100 -9ZM93 -9L98 -9L102 -3H93ZM87 -8H91V-3H87Z')
 for(let x=-74;x<84;x+=4.6){
   if([-63,-17,36,78].some(v=>Math.abs(x-v)<4.3))continue
   C.beginPath();C.roundRect(x-1.2,-6.4,2.5,4,1);C.fillStyle='#233f59';C.fill()
 }
 C.lineWidth=.7;C.strokeStyle='#7996ad'
 for(let x of [-63,-17,36,78]){
   C.beginPath();C.roundRect(x-2.6,-9,5.2,14,1.3);C.stroke()
   rect(x-1,-6,2,2.5,'#314c63')
 }
 // Fixed tailplane and a hinged elevator seen edge-on.
 shape('#58778f','M-119 -7Q-111 -10 -89 -6L-97 -4L-119 -4Z')
 C.save();C.translate(-118,-5.6);C.rotate(s.delta)
 C.scale(e,1);shape('#3a5875','M0 -1.45L-23 -.2L-22 .7L0 1.45Z');C.restore()
 // Low swept wing projects to a thin chord with a small dihedral rise.
 C.save();C.scale(w,1)
 shape('#728da5','M-76 1L-51 4L-30 5Q12 4 26 9Q16 15 -19 15L-44 11L-76 4Z')
 shape('#d6e4ee','M-76 1L-39 5L-15 6Q15 5 26 9L-33 9Z')
 shape('#49657d','M-76 4L-35 9L-50 9Z')
 shape(color,'M-78 0L-67 2L-62 5L-76 4Z')
 oval(-77,1,1.2,1.2,'#fffbca');C.restore()
 // Pylon, exhaust, fan cowl and intake lip in profile.
 C.save();C.translate(0,-3)
 shape('#526980','M-3 12L24 9L36 17H3Z')
 shape('#374b60','M-7 20H12V28H-7L-13 25L-13 23Z')
 rect(-5,20,4,8,'#879daf')
 shape(color,'M1 17Q12 13 37 15Q40 16 40 23Q40 31 37 32Q15 33 1 29Z')
 shape('#ffffff50','M3 18Q15 14 37 16L37 18L3 20Z')
 shape('#10254045','M2 26Q23 30 39 26L37 32Q12 33 1 29Z')
 shape('#d5e0e8','M36 15H39Q42 22 39 32H36Q38 23 36 15')
 rect(9,17,1,13,'#ffffff50');C.restore()
 C.restore()
}

const portrait=matchMedia('(max-width: 600px) and (orientation: portrait)')
function draw(){
 const compact=portrait.matches,width=compact?720:1200,cx=compact?212:285
 if(C.canvas.width!==width)C.canvas.width=width
 let [top,light,far,near,sea,livery]=[['#40b4ed','#fff8da','#76afc6','#337e89','#16babc','#087995'],['#624596','#ffb179','#bb6a89','#59477d','#473b72','#ed5134'],['#318ad9','#eefbff','#84a8ce','#375d82','#b8dcec','#db3445']][mission]
 let sky=C.createLinearGradient(0,0,0,365);sky.addColorStop(0,top);sky.addColorStop(1,light);rect(0,0,1200,480,sky)
 oval(width-249,119,74,74,'#ffffff29');oval(width-249,119,56,56,mission===1?'#ffe08a':'#fffbce')
 for(let i=0;i<8;i++){let x=(i*243+3600-s.x*.042)%1800-200,y=85+i*47%125;oval(x,y,90,10,'#ffffffbb');oval(x-19,y-9,38,16,'#ffffffbb');oval(x+17,y-16,27,22,'#ffffffbb')}
 for(let j=0;j<2;j++)for(let i=-1;i<8;i++){
 let x=i*238-s.x*(j?.12:.045)%238,y=185+65*j+37*Math.sin(i*4+j)
 C.save();C.translate(x,y);shape(j?near:far,'M-220 222L-103 75L-70 62L0 0L86 73L110 68L250 222Z')
 shape('#10274520','M0 0L86 73L110 68L250 222H80Z')
 if(mission===2&&!j)shape('#f2fbff','M-70 62L0 0L86 73L24 43L8 54L-12 35Z');C.restore()}
 rect(0,355,1200,125,sea)
 for(let i=0;i<64;i++)rect((i*183+16000-s.x*.26)%1400-120,357+i*31%120,15+i%7*12,2,'#ffffff45')
 let scale=.83,Y=399-Math.min(180,s.h*scale),ground=Y+s.h*scale,X=x=>cx+(x-s.x)*scale
 // A textured shoulder keeps the ground moving under the wheels after an overrun.
 if(ground<480){
   rect(0,ground,width,90,mission===2?'#c3dadd':'#688651')
   for(let i=0;i<65;i++){
     const z=(i*137+40000-s.x*scale)%(width+50)-25
     rect(z,ground+5+(i*23)%72,12+i%15,3,'#233e423a')
   }
 }
 for(let [a,b] of [[-700,2350],[end,end+2200]]){
 let x=X(a),w=(b-a)*scale
 if(x>1250||x+w<0)continue
 for(let i=0;i<32;i++){let z=x+i*86;if(mission===2){C.save();C.translate(z,ground);shape('#215766','M-22 0L0 -75L22 0Z');C.restore()}else{rect(z,ground-26,82,26,'#8099ab');rect(z,ground-22,80,7,'#304962')}}
 let z=x+795;rect(z,ground-100,19,100,'#e0e9ed');rect(z-12,ground-117,44,20,'#2b4b67');rect(z-14,ground-120,48,4,livery);rect(z+8,ground-145,2,25,'#364962')
 rect(x,ground,w,100,'#344359');rect(x,ground,w,5,'white');rect(x,ground+62,w,22,'#253449')
 for(let i=0;i<w;i+=100){rect(x+i,ground+25,Math.min(57,w-i),5,'white');oval(x+i,ground-3,4,4,'#ffe56e')}
 for(let i=0;i<8;i++)rect(x+12+i*13,ground+8,7,43,'white')
 }
 if(s.air&&Math.abs(s.wind)>.5*rad){
   C.save();C.globalAlpha=Math.min(.62,Math.abs(s.wind)*15);C.strokeStyle='#f8ffff';C.lineWidth=2
   for(let i=0;i<14;i++){
     const x=width+80-((s.x*1.55+i*131)%(width+180)),y=92+(i*73)%345
     C.beginPath();C.moveTo(x,y);C.lineTo(x-25-i*2,y-s.wind*115);C.stroke()
   }
   C.restore()
 }
 if(s.roll){
   const remain=clip(end+2200-s.x,0,2200)
   const status=s.V===0?'STOPPED':s.skid?'SLIDING':s.brake?'BRAKING':'COASTING'
   rect(cx-147,94,294,93,'#081c31ee')
   label(status,cx-131,119,17,s.brake?'#ffcf61':'#65e8da')
   label(s.surface.toUpperCase(),cx+36,119,15)
   label('Roll '+Math.round(s.dist)+' m',cx-131,144,16)
   label(Math.round(remain)+' m left',cx+24,144,16)
   rect(cx-131,158,262,8,'#425973')
   rect(cx-131,158,262*remain/2200,8,remain<450?'#ff9471':'#60e1d3')
 }
 if(!s.roll)for(let g of gates){if(g.hit)continue;let x=X(g.x),y=ground-39-g.h*scale;if(x<0||x>1260)continue
 C.beginPath();C.arc(x,y,(40-mission*5)*scale,0,7);C.lineWidth=7;C.strokeStyle='#ffbe28';C.stroke();C.lineWidth=2;C.strokeStyle='#fff2aa';C.stroke();label('+5',x-12,y+6,17,'#704522')}
 if(s.h<100)oval(cx-5,ground+8,145,8,'#10203944')
 const offset=(p.cg-28)*.9
 const contactX=(s.t>=0?-26:95)+offset
 const clearance=s.skid?31:1.18*(33.2*Math.cos(s.t)-contactX*Math.sin(s.t))
 const bodyY=Y-(s.air?39:clearance)
 C.save();C.translate(cx,bodyY);C.rotate(-s.t);C.translate(offset,0);jet(livery);C.restore()
 if($('overlay').checked)flightOverlay(cx,bodyY,width,compact)
 if(compact){
   rect(12,12,696,56,'#0c223ad9')
   label(s.roll?'ROLL OUT':'RWY  '+(s.x<end?((end-s.x)/1000).toFixed(2)+' km':'LAND'),28,49,23)
   rect(230,39,340,4,'#ffffff55')
   rect(230,39,340*clip(s.x/end,0,1),4,'#55e5d1')
   for(let g of gates)oval(230+340*g.x/end,41,6,6,g.hit?'#5cecd7':'#ffd05c')
   oval(230+340*clip(s.x/end,0,1),41,8,8,'white')
   label('◉  '+earned,610,49,23)
 }else{
 rect(24,20,1150,42,'#0c223acc');label($('route').selectedOptions[0].text,42,47,17)
 rect(315,40,525,3,'#ffffff55');rect(315,40,525*clip(s.x/end,0,1),3,'#55e5d1')
 for(let g of gates)oval(315+525*g.x/end,41,5,5,g.hit?'#5cecd7':'#ffd05c')
 oval(315+525*clip(s.x/end,0,1),41,7,7,'white')
 label((s.roll?'ROLL OUT':'RWY  '+(s.x<end?((end-s.x)/1000).toFixed(2)+' km':'LAND NOW'))+'     ◉  '+earned,875,47)
 }
 let next=gates.find(g=>!g.hit&&g.x>s.x)
 flightInfo(next)
 showControls()
 let hud=[['Airspeed',s.V*1.944,'kt'],['Altitude',s.h,'m'],['Vertical speed',s.V*Math.sin(s.g),'m/s'],['Pitch',s.t/rad,'°'],['AoA',s.alpha/rad,'°'],['Pitch rate',s.q/rad,'°/s']]
 if(s.roll)hud=[['Ground speed',s.V*1.944,'kt'],['Roll',s.dist,'m'],['Deceleration',s.V?s.decel:0,'m/s²'],['Pitch',s.t/rad,'°'],['Sink at contact',s.sink,'m/s'],['Time on ground',s.time-s.touchTime,'s']]
 $('hud').innerHTML=hud.map(([k,v,u],i)=>'<div><small>'+k+'</small><b>'+v.toFixed(i>1&&i<6?1:0)+' '+u+'</b></div>').join('')
}
reset();let last=performance.now(),acc=0
function loop(now){engineFrame(now);acc+=Math.min(.1,(now-last)/1000)*Number($('pace').value);last=now;while(acc>=1/120){if(mode==='run')tick(1/120);acc-=1/120}draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop)
