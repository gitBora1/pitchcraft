// Earth-fixed side view. Gusts rotate the air-relative velocity away from γ.
function flightOverlay(cx,cy,width,compact){
 const pitch='#ffcf61',path='#63ffcd',aoa='#ff9bca'
 const at=(angle,length)=>[length*Math.cos(angle),-length*Math.sin(angle)]
 function stroke(points,color,w=2){
   C.beginPath()
   points.forEach(([x,y],i)=>i?C.lineTo(x,y):C.moveTo(x,y))
   C.strokeStyle=color;C.lineWidth=w;C.stroke()
 }
 function arrow(angle,length,color){
   C.save();C.rotate(-angle)
   stroke([[0,0],[length,0]],'#0a2138bb',5)
   stroke([[0,0],[length,0]],color,2.6)
   shape(color,'M'+(length+6)+' 0l-15 -6v12Z')
   C.restore()
 }
 C.save();C.translate(cx,cy)
 const arm=compact?185:220
 C.setLineDash([5,5]);stroke([[0,0],[arm+62,0]],'#132a46aa',1.5);C.setLineDash([])
 arrow(s.g,arm+45,path)
 arrow(s.t,arm,pitch)
 // α is an angle between the air-relative velocity and body axis.
 const windAxis=s.g-s.wind
 if(Math.abs(s.wind)>.0005){
   C.setLineDash([4,3]);stroke([[0,0],at(windAxis,arm-10)],aoa);C.setLineDash([])
 }
 const radius=arm-15
 const arc=Array.from({length:31},(_,i)=>at(windAxis+s.alpha*i/30,radius))
 stroke(arc,'#241d39',5);stroke(arc,aoa,3)
 const [ax,ay]=at(s.t,radius)
 C.save();C.translate(ax,ay);C.rotate(-s.t+(s.alpha<0?Math.PI:0));shape(aoa,'M0 -4L-5 5H5Z');C.restore()
 oval(0,0,7,7,'#0b213a');oval(0,0,3.5,3.5,'white')
 const [tx,ty]=at(s.t,arm),[gx,gy]=at(s.g,arm+45)
 const [lx,ly]=at((windAxis+s.t)/2,radius)
 rect(tx+6,ty-25,21,20,'#0b213add');label('θ',tx+11,ty-10,15,pitch)
 rect(gx+7,gy+3,21,20,'#0b213add');label('γ',gx+12,gy+17,15,path)
 rect(lx-12,ly-29,24,21,'#0b213add');label('α',lx-6,ly-13,15,aoa)
 C.restore()
 // Collimated-style pitch ladder and velocity vector, fixed aircraft datum.
 C.save()
 C.translate(width-(compact?297:355),compact?76:81)
 if(compact)C.scale(.88,.88)
 const green='#8bffbf',paper='#dfffee'
 C.beginPath();C.roundRect(0,0,330,153,13);C.fillStyle='#061e2fe0';C.fill()
 C.strokeStyle='#80eac095';C.lineWidth=1.5;C.stroke()
 C.font='bold 16px monospace'
 function txt(t,x,y,c=green){C.fillStyle=c;C.fillText(t,x,y)}
 function deg(a){return (a/rad).toFixed(1)+'°'}
 txt('IAS',18,25);txt(Math.round(s.V*1.944)+' KT',13,48,paper)
 txt('θ '+deg(s.t),235,26,pitch);txt('γ '+deg(s.g),235,52,path);txt('α '+deg(s.alpha),235,78,aoa)
 txt('ALT',18,85);txt(Math.round(s.h)+' M',13,108,paper)
 C.save();C.beginPath();C.rect(86,7,143,112);C.clip()
 const mid=156
 for(let a=-90;a<=90;a+=5){
   const y=64+(s.t/rad-a)*4
   if(y<9||y>116)continue
   C.setLineDash(a<0?[4,4]:[])
   const size=a===0?53:35
   for(let sign of [-1,1])stroke([[mid+sign*14,y],[mid+sign*size,y],[mid+sign*size,y+(a<0?-4:4)]],green,a===0?2.2:1.3)
   C.setLineDash([]);C.font='12px monospace';txt(String(a),mid+size+4,y+4)
 }
 stroke([[109,64],[134,64],[143,72],[156,64],[169,72],[178,64],[203,64]],pitch,2.5)
 const fy=clip(64+(s.t-s.g)/rad*4,16,106)
 C.beginPath();C.arc(mid,fy,7,0,Math.PI*2);C.strokeStyle=path;C.lineWidth=2.5;C.stroke()
 for(let sign of [-1,1])stroke([[mid+sign*7,fy],[mid+sign*20,fy]],path)
 stroke([[mid,fy-7],[mid,fy-15]],path)
 C.restore()
 stroke([[12,121],[318,121]],'#87d9c666',1)
 txt('GUST '+(s.wind>=0?'+':'')+deg(s.wind),14,143)
 txt(s.roll?'ROLL '+Math.round(s.dist)+' M':s.gear===1?'GEAR DOWN':s.gear===0?'GEAR UP':'GEAR MOVING',196,143,s.gear>0?green:paper)
 C.restore()
 if(s.flash>s.time)label('+5 ◉',cx-10,cy-97,24,'#fff397')
}
