const rad=Math.PI/180,clip=(x,a,b)=>Math.max(a,Math.min(b,x))
// In radians. At rest the runway carries the load and no airborne trim exists.
function angleBias(Q,S,A,m){return Q>0 ? m*9.81/(Q*S*A) : 0}
function aero(p,V){
 const S=p.wing,E=p.tail/30,c=8*Math.sqrt(S/420)
 // The mass slider sets T₂ and the angle bias. Reference mass
 // remains independent of that slider for inertia, trim and ground forces.
 const m=1000*p.mass,refMass=1000*(190+.055*(S-420)+.16*(p.tail-30)),I=refMass*14+200000*E
 const Q=.6125*V*V, A=5.5*Math.sqrt(S/420), ma=A*(p.cg/100-.25)-.86*420/S*8/c
 const mq=-9.5*420/S*(8/c)**2,md=1.65*E*420/S*8/c,F=Q*S*c/I
 // At rest there is no aerodynamic time constant. Ground mode never uses T.
 const T=V>0?m*V/(Q*S*A):0,K=-F*ma,B=V>0?-F*mq*c/(2*V):0
 const bias=angleBias(Q,S,A,m)
 const stiffness=K+p.ka,damping=B+p.kq
 return {bias,S,E,c,m,refMass,I,Q,A,ma,mq,md,F,T,K,B,stiffness,damping,vs:Math.sqrt(refMass*9.81/(.6125*S*1.89))}
}
function initial(){
 return {x:0,h:0,V:0,t:0,q:0,g:0,u:0,air:false,delta:0,gear:1,down:true,roll:false,brake:false,dist:0,
         time:0,wind:0,alpha:0,rawAlpha:0,bias:0,r:0,v:0,trim:0,level:0,impact:0}
}
function gearSwitch(s){
 if(!s.air||s.roll)return false
 s.down=!s.down
 return true
}
function landingBonus(metres){return Math.max(0,Math.round(30*(1-metres/2200)))}
function contact(s,end){
 // Record the outcome at impact, but keep integrating until the aircraft stops.
 s.runway=end;s.impact=s.x;s.dist=0;s.touchTime=s.time
 s.sink=Math.max(0,-s.V*Math.sin(s.g))
 s.surface=landingSurface(s)
 s.decel=0
 s.skid=s.gear<.999||!s.down
 s.fault=s.x<end?'Short of the runway':s.x>end+2200?'Missed the runway':
   s.skid?'Gear up':s.sink>5.5||s.t< -3*rad||s.t>14*rad||s.V>115?'Hard landing':''
 s.bias=0
 s.V=Math.max(0,s.V*Math.cos(s.g))
 s.air=false;s.roll=true;s.h=s.g=s.q=s.v=s.r=s.wind=s.u=s.delta=0
 s.alpha=s.t;s.rawAlpha=s.t-s.bias
 s.brake=false
 if(s.skid){s.down=false;s.gear=0}
 return s.fault
}
function landingSurface(s){
 return (s.x>=s.runway&&s.x<=s.runway+2200)||(s.x>=0&&s.x<2350)?'Runway':'Grass'
}
function rollout(s,d,dt){
 const paved=s.surface==='Runway'
 // Spoilers unload the wing. As lift falls, more weight rests on the wheels.
 const normal=Math.max(0,9.81-d.Q*d.S*.18/d.refMass)
 const rolling=s.skid ? .36 : paved ? .065 : .19
 const braking=s.brake&&!s.skid ? (paved ? .43 : .23) : 0
 const drag=d.Q*d.S*.105/d.refMass
 s.decel=normal*(rolling+braking)+drag
 const oldV=s.V
 s.V=Math.max(0,s.V-s.decel*dt)
 s.x+=(oldV+s.V)*dt/2;s.dist=s.x-s.impact
 s.surface=landingSurface(s)
 if(s.x>s.runway+2200&&!s.fault)s.fault='Runway overrun'
 // Settle the nose over the first seconds of rollout, including nose-low arrivals.
 const pitch=s.t
 s.t-=clip(s.t,-dt*.095,dt*.095)
 s.q=(s.t-pitch)/dt
 s.bias=0
 s.rawAlpha=s.t-s.bias;s.alpha=s.t
}

function gust(t,level){
 return (1.25+.55*level)*(.56*Math.sin(1.8*t)+.35*Math.sin(3.17*t+.4)+.32*Math.sin(.62*t))*rad
}
// Schedule the same short-period realization as Admin at the current airspeed.
// r = Δα/T₂, v = ṙ. At fixed trim, γ̇ = r and q = r + T₂ v.
function step(s,p,stick,dt){
 const d=aero(p,s.V),{Q,S,A,refMass:m,vs,T,stiffness,damping}=d
 s.time+=dt
 s.gear=clip(s.gear+(s.down?1:-1)*dt/.95,0,1)
 if(s.roll)return rollout(s,d,dt)
 const thrust=860000*s.u
 const previous=s.t
 if(!s.air){
   const authority=clip((s.V/vs-.78)*4,0,1)
   s.q+=dt*(authority*stick*.5*d.E-3*s.q-.95*s.t)
   s.t=clip(s.t+dt*s.q,0,13*rad)
   if(s.t===0)s.q=0
   s.delta=.32*stick
   const lift=Q*S*(.45+A*s.t)+thrust*Math.sin(s.t)
   if(lift>m*9.81&&s.V>vs*.96){
     s.air=true;s.g=.002;s.trim=s.t-s.g-d.bias;s.r=0;s.v=s.q/T
   }
 }else{
   const fade=clip(s.h/38,0,1)
   const priorBodyAoA=s.rawAlpha-s.wind
   s.wind=gust(s.time,s.level)*fade
   const cmd=.32*d.E*stick
   // Direct increments to the restoring and damping coefficients, once.
   const accel=stiffness*(cmd-s.r)-damping*s.v-stiffness*s.wind/Math.max(T,.1)
   s.delta=clip(cmd-(p.kq*s.v+p.ka*s.r)/Math.max(1,Math.abs(stiffness)),-.55,.55)
   s.v+=dt*accel
   s.r+=dt*s.v
   // Only the liftoff transition needs an offset. At level trim, αactual = mg/(QS CLα).
   const equilibrium=d.bias*(Math.cos(s.g)-1)
   s.trim+=(equilibrium-s.trim)*Math.min(1,dt*1.8)
   s.rawAlpha=s.trim+T*s.r+s.wind
   const alpha=s.rawAlpha+d.bias
   const stall=Math.max(0,1-(s.V/vs)**2)
   const liftGust=Q*S*A*s.wind/(m*Math.max(20,s.V))
   const pitchIncrement=dt*(s.r+liftGust-9.81*stall/Math.max(20,s.V)-.55*Math.max(0,alpha-.27))
   s.t+=pitchIncrement+(s.trim+T*s.r-priorBodyAoA)
   s.alpha=alpha
   s.g=s.t-s.alpha
   s.q=(s.t-previous)/dt
 }
 if(!s.air||s.h===0){s.alpha=s.t-s.g;s.rawAlpha=s.alpha-(s.air?d.bias:0)}
 const cl=clip((s.air?0:.45)+A*s.alpha,-1.2,1.89)
 const drag=Q*S*(.023+.002*d.E+.048*cl*cl+.09*s.delta**2+.018*s.gear)
 const friction=s.air?0:.024*Math.max(0,9.81-Q*S*cl/m)
 s.V=Math.max(0,s.V+dt*((thrust*Math.cos(s.alpha)-drag)/m-9.81*Math.sin(s.g)-friction))
 // Apply the new airspeed's bias to the independent pitch and raw AoA states.
 s.bias=s.air?angleBias(.6125*s.V*s.V,S,A,d.m):0
 if(!s.air)s.rawAlpha=s.t-s.bias
 s.alpha=s.rawAlpha+s.bias
 s.g=s.t-s.alpha
 if(!s.air){s.g=0;s.alpha=s.t}
 s.x+=dt*s.V*Math.cos(s.g);s.h+=dt*s.V*Math.sin(s.g)
}
if(typeof module!=='undefined')module.exports={initial,aero,step,contact,gearSwitch,landingBonus,rad}
