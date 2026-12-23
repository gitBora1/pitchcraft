// One angular scale for the horizon, pitch datum and flight-path marker.
// Expand the field of view on large excursions to keep both symbols visible.
function ladder(theta,gamma){
 const scale=Math.min(3.6,43/Math.max(1,Math.abs(theta/rad),Math.abs(gamma/rad)))
 const y=angle=>63-scale*angle/rad
 return {scale,y,pitchY:y(theta),pathY:y(gamma)}
}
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
 // The signed arc runs from the flight path to the body axis.
 const radius=arm-26
 const arc=Array.from({length:31},(_,i)=>at(s.g+s.alpha*i/30,radius))
 stroke(arc,'#241d39',5);stroke(arc,aoa,3)
 const [ax,ay]=at(s.t,radius)
 C.save();C.translate(ax,ay);C.rotate(-s.t+(s.alpha<0?Math.PI:0));shape(aoa,'M0 -4L-5 5H5Z');C.restore()
 oval(0,0,7,7,'#0b213a');oval(0,0,3.5,3.5,'white')
 const [tx,ty]=at(s.t,arm),[gx,gy]=at(s.g,arm+45)
 const [lx,ly]=at((s.g+s.t)/2,radius)
 rect(tx+6,ty-25,21,20,'#0b213add');label('θ',tx+11,ty-10,15,pitch)
 rect(gx+7,gy+3,21,20,'#0b213add');label('γ',gx+12,gy+17,15,path)
 const labelY=ly-10+(Math.abs(s.alpha)<.15?-25:0)
 const axLabel=lx-32;rect(axLabel-10,labelY,20,21,'#0b213add');label('α',axLabel-5,labelY+16,15,aoa)
 C.restore()
 // The W indicates θ and the aircraft symbol indicates γ above the horizon.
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
 C.save();C.beginPath();C.rect(86,7,148,112);C.clip()
 const mid=156,angles=ladder(s.t,s.g),py=angles.pitchY,fy=angles.pathY
 const spacing=angles.scale<1.25?20:angles.scale<2.6?10:5
 for(let a=-100;a<=100;a+=spacing){
   const y=angles.y(a*rad)
   if(y<9||y>116)continue
   C.setLineDash(a<0?[4,4]:[])
   const size=a===0?53:35
   for(let sign of [-1,1])stroke([[mid+sign*14,y],[mid+sign*size,y],[mid+sign*size,y+(a<0?-4:4)]],green,a===0?2.2:1.3)
   C.setLineDash([]);C.font='12px monospace';txt(String(a),mid+55,y+4)
 }
 // Keep both silhouettes readable even at zero angle of attack.
 const w=[[107,py],[130,py],[142,py+8],[156,py],[170,py+8],[182,py],[205,py]]
 stroke(w,'#112638',5);stroke(w,pitch,2.6)
 C.fillStyle='#0a2533';C.beginPath();C.arc(mid,fy,7,0,Math.PI*2);C.fill()
 C.beginPath();C.arc(mid,fy,7,0,Math.PI*2);C.strokeStyle=path;C.lineWidth=2.5;C.stroke()
 for(let sign of [-1,1])stroke([[mid+sign*7,fy],[mid+sign*18,fy]],path)
 stroke([[mid,fy-7],[mid,fy-15]],path)
 C.restore()
 stroke([[12,121],[318,121]],'#87d9c666',1)
 txt('GUST '+(s.wind>=0?'+':'')+deg(s.wind),14,143)
 txt(s.roll?'ROLL '+Math.round(s.dist)+' M':s.gear===1?'GEAR DOWN':s.gear===0?'GEAR UP':'GEAR MOVING',196,143,s.gear>0?green:paper)
 C.restore()
 if(s.flash>s.time)label('+5 ◉',cx-10,cy-97,24,'#fff397')
}
