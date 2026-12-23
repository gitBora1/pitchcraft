const rad=Math.PI/180,clip=(x,a,b)=>Math.max(a,Math.min(b,x))
function aero(p,V){
 const S=p.wing,E=p.tail/30,c=8*Math.sqrt(S/420),m=1000*(p.mass+.055*(S-420)+.16*(p.tail-30)),I=m*185+1800000*E
 const Q=.6125*V*V, A=5.5, ma=A*(p.cg/100-.25)-.86*420/S*8/c,
 mq=-24*420/S*(8/c)**2, md=1.65*E*420/S*8/c,F=Q*S*c/I
 const a=F*(ma-md*p.ka),b=F*(mq*c/(2*Math.max(V,1))-md*p.kq),w=Math.sqrt(-a)
 return {S,E,c,m,I,Q,A,ma,mq,md,F,a,b,w,z:-b/(2*w),vs:Math.sqrt(m*9.81/(.6125*S*1.89))}
}
function initial(){return {x:0,h:0,V:0,t:0,q:0,g:0,u:0,air:false,delta:0}}
function step(s,p,stick,dt){
 const d=aero(p,s.V),alpha=s.t-s.g,da=alpha-5*rad
 s.delta=clip(.29*stick-p.kq*s.q-p.ka*da,-.4,.4)
 s.q+=dt*d.F*(d.ma*da+d.mq*d.c*s.q/(2*Math.max(1,s.V))+d.md*s.delta)
 s.t+=dt*s.q
 if(!s.air){if(s.t<0||s.V<d.vs*.85)s.t=s.q=0
 if(s.t>12*rad){s.t=12*rad;s.q=0}}
 const cl=clip(.45+d.A*alpha,-1.2,1.89)*clip(1-2.4*Math.max(0,Math.abs(alpha)-.262),.35,1)
 const L=d.Q*d.S*cl,D=d.Q*d.S*(.024+.002*d.E+.048*cl*cl+.09*s.delta**2),T=650000*s.u
 const normal=(L+T*Math.sin(alpha))/d.m-9.81*Math.cos(s.g)
 if(normal>0&&s.V>30)s.air=true
 if(s.air)s.g+=dt*normal/Math.max(20,s.V)
 s.V=Math.max(0,s.V+dt*((T*Math.cos(alpha)-D)/d.m-9.81*Math.sin(s.g)-(s.air?0:.18)))
 s.x+=dt*s.V*Math.cos(s.g);s.h+=dt*s.V*Math.sin(s.g)
}
if(typeof module!='undefined')module.exports={initial,aero,step}
