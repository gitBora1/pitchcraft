const C=ctx
function rect(x,y,w,h,c){C.fillStyle=c;C.fillRect(x,y,w,h)}
function oval(x,y,w,h,c){C.beginPath();C.ellipse(x,y,w,h,0,0,7);C.fillStyle=c;C.fill()}
function shape(c,path){C.fillStyle=c;C.fill(new Path2D(path))}
function label(t,x,y,n=16,c='white'){C.font='bold '+n+'px system-ui';C.fillStyle=c;C.fillText(t,x,y)}
function jet(color){
 let w=p.wing/420,e=p.tail/30
 C.save();C.scale(1.18,1.18)
 if(s.h<35)for(let x of [-20,-12,87]){rect(x,9,3,20,'#465977');oval(x,28,5,5,'#172740');oval(x,28,2,2,'#91a8bc')}
 C.save();C.scale(w,1);shape('#819cba','M32 0L-61 -27L-73 -27L-28 3Z');C.restore()
 shape(color,'M-112 0L-133 -57Q-133 -60 -116 -58L-71 -8Z')
 shape('#ffffff','M-124 -48L-97 -28L-116 -34L-120 -25Z')
 shape('#b2c9de','M-137 -9L-78 -15H89Q107 -15 119 -4Q151 6 116 14Q99 19 -52 16L-130 -1Z')
 shape('#fafcff','M-137 -9L-78 -15H89Q107 -15 119 -4Q146 4 122 8L-67 9Z')
 shape(color,'M-126 -5L-65 3L127 3L115 7L-61 8Z')
 shape('#193653','M95 -11L105 -10L116 -3H96ZM88 -11H93V-3H88Z')
 for(let x=-71;x<84;x+=5)if(![-56,14,74].includes(x))rect(x,-6,2.7,4,'#1b394f')
 for(let x of [-58,12,72]){C.strokeStyle='#6b8699';C.strokeRect(x,-10,6,16)}
 C.save();C.translate(-91,-3);C.rotate(s.delta);C.scale(e,1);shape('#587894','M6 0L-44 10L-60 9L-18 -3Z');C.restore()
 C.save();C.scale(w,Math.sqrt(w));shape('#547491','M-25 4L34 4L-80 39L-97 38Z');shape('#d4e4f0','M-21 3L32 3L-83 35L-97 35Z');shape(color,'M-97 35L-108 27L-101 28L-84 35Z');C.restore()
 shape('#708ba5','M-1 10L25 7L29 21H-3Z');rect(-9,18,24,12,'#3a5168')
 shape(color,'M-4 15Q11 10 36 13V34Q10 37 -4 31Z');oval(36,23,7,11,'#dce9f6');oval(37,23,5,9,'#183351');oval(38,23,2,3,'#8196aa');rect(0,16,26,2,'#ffffff88');C.restore()
}
function draw(){
 let [top,light,far,near,sea,livery]=[['#40b4ed','#fff8da','#76afc6','#337e89','#16babc','#087995'],['#624596','#ffb179','#bb6a89','#59477d','#473b72','#ed5134'],['#318ad9','#eefbff','#84a8ce','#375d82','#b8dcec','#db3445']][mission]
 let sky=C.createLinearGradient(0,0,0,365);sky.addColorStop(0,top);sky.addColorStop(1,light);rect(0,0,1200,480,sky)
 oval(951,119,74,74,'#ffffff29');oval(951,119,56,56,mission===1?'#ffe08a':'#fffbce')
 for(let i=0;i<8;i++){let x=(i*243+3600-s.x*.042)%1800-200,y=85+i*47%125;oval(x,y,90,10,'#ffffffbb');oval(x-19,y-9,38,16,'#ffffffbb');oval(x+17,y-16,27,22,'#ffffffbb')}
 for(let j=0;j<2;j++)for(let i=-1;i<8;i++){
 let x=i*238-s.x*(j?.12:.045)%238,y=185+65*j+37*Math.sin(i*4+j)
 C.save();C.translate(x,y);shape(j?near:far,'M-220 222L-103 75L-70 62L0 0L86 73L110 68L250 222Z')
 shape('#10274520','M0 0L86 73L110 68L250 222H80Z')
 if(mission===2&&!j)shape('#f2fbff','M-70 62L0 0L86 73L24 43L8 54L-12 35Z');C.restore()}
 rect(0,355,1200,125,sea)
 for(let i=0;i<64;i++)rect((i*183+16000-s.x*.26)%1400-120,357+i*31%120,15+i%7*12,2,'#ffffff45')
 let scale=.83,Y=399-Math.min(180,s.h*scale),ground=Y+s.h*scale,X=x=>285+(x-s.x)*scale
 for(let [a,b] of [[-700,2350],[end,end+2200]]){
 let x=X(a),w=(b-a)*scale
 if(x>1250||x+w<0)continue
 for(let i=0;i<32;i++){let z=x+i*86;if(mission===2){C.save();C.translate(z,ground);shape('#215766','M-22 0L0 -75L22 0Z');C.restore()}else{rect(z,ground-26,82,26,'#8099ab');rect(z,ground-22,80,7,'#304962')}}
 let z=x+795;rect(z,ground-100,19,100,'#e0e9ed');rect(z-12,ground-117,44,20,'#2b4b67');rect(z-14,ground-120,48,4,livery);rect(z+8,ground-145,2,25,'#364962')
 rect(x,ground,w,100,'#344359');rect(x,ground,w,5,'white');rect(x,ground+62,w,22,'#253449')
 for(let i=0;i<w;i+=100){rect(x+i,ground+25,57,5,'white');oval(x+i,ground-3,4,4,'#ffe56e')}
 for(let i=0;i<8;i++)rect(x+12+i*13,ground+8,7,43,'white')
 }
 for(let g of gates){if(g.hit)continue;let x=X(g.x),y=ground-39-g.h*scale;if(x<0||x>1260)continue
 C.beginPath();C.arc(x,y,(40-mission*5)*scale,0,7);C.lineWidth=7;C.strokeStyle='#ffbe28';C.stroke();C.lineWidth=2;C.strokeStyle='#fff2aa';C.stroke();label('+5',x-12,y+6,17,'#704522')}
 if(s.h<100)oval(280,ground+8,145,8,'#10203944')
 C.save();C.translate(285,Y-39);C.rotate(-s.t);jet(livery);C.restore()
 rect(24,20,1150,42,'#0c223acc');label($('route').selectedOptions[0].text,42,47,17)
 rect(315,40,525,3,'#ffffff55');rect(315,40,525*clip(s.x/end,0,1),3,'#55e5d1')
 for(let g of gates)oval(315+525*g.x/end,41,5,5,g.hit?'#5cecd7':'#ffd05c')
 oval(315+525*clip(s.x/end,0,1),41,7,7,'white')
 label('RWY  '+(s.x<end?((end-s.x)/1000).toFixed(2)+' km':'LAND NOW')+'     ◉  '+earned,875,47)
 let next=gates.find(g=>!g.hit&&g.x>s.x)
 if(mode!=='over')$('hint').textContent=mode==='pause'?'Paused':!s.air?'Full throttle · Pull gently at '+Math.ceil(aero(p,90).vs*2.05)+' kt':(s.t-s.g>.262?'STALL · Push nose down':next?'Next ring · '+next.h+' m altitude in '+Math.round(next.x-s.x)+' m':'Land on runway · Sink ≤ 5 m/s · Pitch −2° to 13° · Under 224 kt')
 let hud=[['Airspeed',s.V*1.944,'kt'],['Altitude',s.h,'m'],['Vertical speed',s.V*Math.sin(s.g),'m/s'],['Pitch',s.t/rad,'°'],['AoA',(s.t-s.g)/rad,'°'],['Pitch rate',s.q/rad,'°/s'],['Throttle',100*s.u,'%']]
 $('hud').innerHTML=hud.map(([k,v,u],i)=>'<div><small>'+k+'</small><b>'+v.toFixed(i>1&&i<6?1:0)+' '+u+'</b></div>').join('')
}
reset();let last=performance.now(),acc=0
function loop(now){acc+=Math.min(.1,(now-last)/1000);last=now;while(acc>=1/120){if(mode==='run')tick(1/120);acc-=1/120}draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop)

