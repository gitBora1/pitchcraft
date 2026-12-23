// Three parallax landscapes. Distant silhouettes move more slowly than the field.
function wrap(x,span){return (x%span+span)%span}
function gradient(y1,y2,...colors){
 const g=C.createLinearGradient(0,y1,0,y2)
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
 return g
}
function line(x,y,u,v,c,w=1){
 C.beginPath();C.moveTo(x,y);C.lineTo(u,v);C.strokeStyle=c;C.lineWidth=w;C.stroke()
}
function balloon(x,y,k,color){
 C.save();C.translate(x,y);C.scale(k,k)
 line(-10,11,-4,31,'#52374c',1.6);line(10,11,4,31,'#52374c',1.6)
 rect(-5,29,10,7,'#774236')
 shape(color,'M0 23C-35 -4 -21 -27 0 -27C21 -27 35 -4 0 23')
 shape('#fff0c4','M0 23C-19 -7 -11 -27 0 -27C11 -27 19 -7 0 23')
 shape('#40214d2b','M0 23Q30 -5 12 -23Q38 -4 0 23')
 rect(-5,19,10,4,color);C.restore()
}
function pine(x,y,k,c){
 C.save();C.translate(x,y);C.scale(k,k)
 shape(c,'M0 -62L-13 -33H-8L-19 -15H-11L-22 0H22L11 -15H19L8 -33H13Z')
 C.restore()
}
function lighthouse(x,y){
 C.save();C.translate(x,y)
 shape('#31787d','M-115 7Q-81 -16 -33 -13L-8 -18L35 -16L87 7Z')
 shape('#fff6df','M-13 -12L-8 -80H9L14 -12Z')
 shape('#ec5748','M-11 -36L-10 -53H11L12 -36Z')
 rect(-12,-83,25,5,'#174561');rect(-8,-96,17,13,'#223959');rect(-5,-94,11,10,'#ffdf73')
 shape('#e94b40','M-13 -96L0 -106L14 -96Z')
 rect(-3,-24,7,12,'#17405d');oval(0,-89,16,16,'#ffe19b30')
 for(let i=0;i<3;i++){rect(15+i*12,-29,12,16,'#fce2ad');rect(18+i*12,-24,4,8,'#39889b')}
 shape('#d95a45','M10 -28L19 -37H48L57 -28Z')
 C.restore()
}
function landscape(width){
 const sunset=mission===1,alpine=mission===2
 const palette=[['#299de3','#77d8fb','#fff3c9'],['#4a3388','#da6897','#ffd180'],['#3a77cd','#94d7fd','#fffcdf']][mission]
 const phase=s.time,dx=s.x,alt=Math.min(64,s.h*.11)
 rect(0,0,width,480,gradient(0,337,...palette))
 const sunX=width*.62-dx*.005,sunY=151+alt*.27
 const glow=C.createRadialGradient(sunX,sunY,0,sunX,sunY,178)
 glow.addColorStop(0,'#fffbbb9e');glow.addColorStop(1,'#fffbd200')
 rect(sunX-180,sunY-180,360,360,glow)
 oval(sunX,sunY,sunset?65:45,sunset?65:45,sunset?'#ffce78':'#fffbd8')
 if(sunset)for(let i=0;i<42;i++)oval(wrap(i*173-dx*.008,1300),i*71%168,1.1,1.1,'#fff9d4bf')
 for(let i=0;i<10;i++){
   const x=wrap(315*i-dx*.048-phase*2.2,2100)-200,y=93+i*47%146+alt*.35
   C.save();C.translate(x,y);C.scale(.54+(i%4)*.18,.54+(i%4)*.18)
   shape(sunset?'#ffb49c88':'#ffffffbc','M-124 3Q-84 -9 -42 -8Q-26 -43 6 -20Q44 -69 72 -12Q119 -16 148 3Z')
   shape(sunset?'#be618680':'#d1effcaa','M-97 4L101 4L32 10L-64 7Z');C.restore()
 }
 for(let i=0;i<4;i++){
   const x=wrap(527+i*28-phase*8-dx*.12,1500),y=126+Math.sin(i*5+phase*.8)*9+alt
   const wing=5+Math.sin(i+phase*3)*3
   line(x-8,y-wing,x,y,'#264a6488',1.7);line(x,y,x+8,y-wing,'#264a6488',1.7)
 }
 const shore=323+alt
 for(let layer=0;layer<2;layer++){
  for(let i=-1;i<10;i++){
   const x=i*212-wrap(dx*(layer?.093:.042),212)
   const y=shore-(alpine?187:127)+layer*59+35*Math.sin((i+Math.floor(dx*(layer?.093:.042)/212))*7.8+layer*2)
   C.save();C.translate(x,y)
   const c=[['#78b9cb','#378b98'],['#a95a8a','#6a4680'],['#87b1d5','#4a78a0']][mission][layer]
   shape(c,'M-231 234L-174 129L-112 83L-81 72L-40 25L-21 20L0 0L26 29L43 33L104 86L141 98L226 230Z')
   shape('#14295724','M0 0L26 29L43 33L104 86L141 98L226 230H-42L17 105L-8 75L14 42Z')
   if(alpine)shape('#f2faff','M-72 62L-40 25L-21 20L0 0L26 29L43 33L86 70L40 55L26 64L5 34L-17 51L-29 41Z')
   C.restore()
  }
 }
 if(sunset){
   for(let i=0;i<52;i++){
    const x=wrap(i*38-dx*.17,1640)-70,h=23+Math.sin(i*33)**2*77
    rect(x,shore-h,34,h,'#433465')
    if(i%3===0){rect(x+7,shore-h-11,20,12,'#3d2c5a');rect(x+17,shore-h-30,2,22,'#48335f');oval(x+18,shore-h-31,2,2,'#ff9194')}
    for(let j=0;j<4;j++)for(let k=0;k<h-9;k+=11)if((i+j*3+k)%5<2)rect(x+4+j*7,shore-h+k+5,3,5,(i+j)%3?'#ffbc85':'#e278bc')
   }
   const x=wrap(720-dx*.21,1500)-60
   line(x-38,shore,x,shore-88,'#342354',7);line(x+38,shore,x,shore-88,'#342354',7)
   C.beginPath();C.arc(x,shore-88,72,0,7);C.strokeStyle='#ffbc82';C.lineWidth=3;C.stroke()
   for(let i=0;i<16;i++){const a=i*Math.PI/8+phase*.08,xx=x+72*Math.cos(a),yy=shore-88+72*Math.sin(a)
    line(x,shore-88,xx,yy,'#ffa19a',1.5);oval(xx,yy,6,6,i%2?'#fff58c':'#ff75bc')}
 }else if(alpine){
   for(let i=0;i<85;i++)pine(wrap(i*21-dx*.19,1650)-31,shore+2,.5+.6*Math.sin(i)**2,'#235b72')
   line(0,shore-74,1300,shore-234,'#295168',2)
   for(let i=0;i<5;i++){
    const x=wrap(i*330-dx*.19+phase*8,1650)-50,y=shore-74-x*.123
    rect(x-1,y,3,16,'#263c55');rect(x-14,y+14,30,23,'#ee5250');rect(x-11,y+17,24,12,'#253953');rect(x,y+17,2,12,'#f6d6a2')
   }
 }else{
   for(let i=0;i<48;i++){
     const x=wrap(i*33-dx*.17,1480)-60,y=shore-14-(i*19%36)
     rect(x,y,28,60,'#fff4d6');rect(x+2,y-4,24,5,'#dc8054')
     for(let j=0;j<3;j++)rect(x+5+j*7,y+6,4,8,'#428da1')
   }
 }
 rect(0,shore,width,480-shore,gradient(shore,480,...[['#60e4de','#077caa'],['#de718f','#433776'],['#e8f4fd','#8abbdf']][mission]))
 for(let i=0;i<86;i++){
   let y=shore+3+(i*31)%154
   rect(wrap(i*181-dx*.26,1400)-80,y,15+i%7*11,2,'#ffffff54')
   if(i<23)rect(sunX-45+Math.sin(i*2.3+phase*.5)*20,y,55+i%7*8,3,'#ffefb358')
 }
 if(!mission){
   lighthouse(wrap(800-dx*.23,1610)-75,shore)
   const x=wrap(790-dx*.32+phase*2,1480)-60,y=shore+33
   C.save();C.translate(x,y);shape('#fff9dc','M0 -60L0 -3H-40ZM5 -46L32 -3H5Z');shape('#245270','M-46 0H42L31 11H-25Z');C.restore()
 }
 if(!alpine)for(let i=0;i<3;i++)balloon(wrap(475+i*592-dx*.125,1850)-35,132+alt+Math.sin(phase*.54+i)*13+i*12,.62+i*.15,['#ff644b','#7846ac','#ffa022'][i])
}
