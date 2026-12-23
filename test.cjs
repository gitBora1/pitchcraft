const {aero,initial,step,contact,gearSwitch,landingBonus,rad}=require('./model')
const {shortPeriod}=require('./analysis'),assert=require('node:assert/strict')
const p={mass:190,wing:420,tail:30,cg:28,kq:.6,ka:.25}
const d=aero(p,95),change=x=>aero({...p,...x},95)
assert(change({mass:215}).T>d.T)
assert(change({wing:500}).T<d.T)
assert(change({wing:500}).A>d.A&&change({wing:320}).A<d.A)
assert(change({wing:500}).bias<d.bias&&change({mass:215}).bias>d.bias)
assert.equal(d.bias,d.m*9.81/(d.Q*d.S*d.A))
assert(change({cg:36}).K<d.K)
assert(change({tail:45}).E>d.E)
assert.equal(aero(p,190).bias,d.bias/4)
assert.equal(aero(p,0).bias,0)
assert.equal(d.T,d.m*95/(d.Q*d.S*d.A))
assert.equal(d.stiffness,d.K+p.ka)
assert.equal(d.damping,d.B+p.kq)
assert.equal(change({ka:2}).damping,d.damping)
assert.equal(change({kq:4}).stiffness,d.stiffness)
for(const mass of [160,215,235]){
 const m=change({mass})
 for(const key of ['refMass','I','K','B','vs','stiffness','damping'])assert.equal(m[key],d[key])
 for(const closed of [false,true]){
   const a=shortPeriod(d,.05,12,closed),b=shortPeriod(m,.05,12,closed)
   assert.deepEqual(a.poles,b.poles)
   assert.notEqual(-1/m.T,-1/d.T)
   assert.equal(a.at(3)[2],b.at(3)[2])
   assert.notEqual(a.at(.3)[1],b.at(.3)[1])
 }
}
const near=(x,y)=>assert(Math.abs(x-y)<1e-6*Math.max(1,Math.abs(y)),x+' differs from '+y)
// Compare the analytic solutions to independent RK4 integration with direct feedback.
for(const plant of [d,change({cg:46,wing:540}),change({kq:3}),{...d,K:1,B:2,stiffness:1,damping:2}]){
 for(const closed of [true,false]){
 const {K,T,B}=plant,u=-.032
 const {at,poles,A,B:den}=shortPeriod(plant,u,12,closed)
 for(const [x,y] of poles){near(x*x-y*y+den*x+A,0);near((2*x+den)*y,0)}
 const h=.002
 function f([r,v,g]){
   const feedback=closed?(plant.stiffness-K)*r+(plant.damping-B)*v:0
   return [v,A*u-K*r-B*v-feedback,r]
 }
 const add=(x,k,a)=>x.map((v,j)=>v+k[j]*a)
 let state=[0,0,0]
 for(let i=0;i<=6000;i++){
   if(i%250===0){
     const [r,v,g]=state
     at(i*h).forEach((value,j)=>near(value,[T*r,r+T*v,g][j]/rad))
   }
   const a=f(state),b=f(add(state,a,h/2)),c=f(add(state,b,h/2)),e=f(add(state,c,h))
   state=state.map((v,j)=>v+h*(a[j]+2*b[j]+2*c[j]+e[j])/6)
 }
 }
}
console.log('Pole and step checks passed')
for(const level of [0,1,2]){
 const end=8500+level*1400,s=initial()
 s.level=level
 let raised=false,extended=false,wind=0
 assert(!gearSwitch(s))
 for(let i=0;i<24000;i++){
   const target=Math.min(145,(end+340-s.x)*.038)
   const climb=Math.max(-4,Math.min(8,(target-s.h)*.18))
   const cmd=3.8*(Math.asin(climb/Math.max(60,s.V))-s.g)-2.7*s.r
   s.u=Math.max(0,Math.min(1,.21+(88-s.V)*.075))
   if(s.air&&s.h>20&&!raised){raised=gearSwitch(s)}
   if(s.air&&s.x>end-1900&&!extended){extended=gearSwitch(s)}
   step(s,p,s.air?Math.max(-1,Math.min(1,cmd)):s.V<70?0:1,1/120)
   near(s.t-s.alpha,s.g)
   near(s.alpha,s.rawAlpha+s.bias)
   near(s.bias,s.air?aero(p,s.V).bias:0)
   wind=Math.max(wind,Math.abs(s.wind))
   if(s.air&&s.h<=0)break
 }
 console.log('Touchdown',level,s.x,s.V,s.g*s.V,s.t/rad,wind/rad)
 assert(s.air&&s.h<=0&&raised&&extended&&wind>0)
 assert.match(contact({...s,gear:0},end),/Gear up/)
 assert.equal(contact(s,end),'')
 const coast={...s};s.brake=true
 for(let i=0;i<15000;i++){step(s,p,0,1/120);step(coast,p,0,1/120)}
 assert(s.V===0&&s.x<end+2200&&s.dist>0&&s.dist<coast.dist)
 assert(landingBonus(s.dist)>landingBonus(coast.dist))
 assert.equal(coast.V,0)
 assert.equal(coast.fault,'Runway overrun')
 assert.equal(coast.surface,'Grass')
 console.log('Braking vs coasting',Math.round(s.dist),Math.round(coast.dist))
}

for(const [fault,props] of [['Hard landing',{g:-.13}],['Short of the runway',{x:8400}],['Gear up',{gear:0,down:false}],['Missed the runway',{x:10800}]]){
 const s={...initial(),x:8700,t:.12,g:-.04,V:85,air:true,...props}
 assert.equal(contact(s,8500),fault)
 const touchdown=s.V
 for(let j=0;j<120;j++)step(s,p,0,1/120)
 assert(s.roll&&s.dist>70&&s.V>0&&s.V<touchdown)
 s.brake=true
 for(let j=0;j<6000&&s.V>0;j++)step(s,p,0,1/120)
 assert.equal(s.V,0)
 assert.equal(s.fault,fault)
}
console.log('Continuous rollout checks passed')

const {course,newRun,collect,gradeRun}=require('./routes')
for(const level of [0,1,2])for(const top of [false,true]){
 const end=8500+level*1400,s=initial(),gates=course(level,end),run=newRun()
 s.level=level
 let raised=false,extended=false,score=0
 const path=[{x:700,h:0},...gates.map(g=>({x:g.x,h:top&&g.high!==null?g.high:g.h})),{x:end-800,h:50},{x:end+580,h:-4}]
 for(let i=0;i<24000;i++){
   const ahead=360
   const x=s.x+ahead
   let j=path.findIndex(pt=>pt.x>x)
   if(j<1)j=path.length-1
   const a=path[j-1],b=path[j]
   const target=a.h+(b.h-a.h)*(x-a.x)/(b.x-a.x)
   const desired=Math.atan2(target-s.h,ahead)
   const cmd=4.4*(desired-s.g)-2.7*s.r
   s.u=Math.max(0,Math.min(1,.21+(88-s.V)*.075))
   if(s.air&&s.h>20&&!raised){raised=gearSwitch(s)}
   if(s.air&&s.x>end-1900&&!extended){extended=gearSwitch(s)}
   step(s,p,s.air?Math.max(-1,Math.min(1,cmd)):s.V<70?0:1,1/120)
   score+=collect(s,gates,run,level)
   if(s.air&&s.h<=0)break
 }
 assert.equal(run.count,gates.length)
 assert.equal(run.record,gates.length)
 assert.equal(run.boost,3)
 assert.equal(gradeRun(run,gates.length),top?3:2)
 assert.equal(contact(s,end),'')
 s.brake=true
 for(let i=0;i<4000&&s.V>0;i++)step(s,p,0,1/120)
 assert.equal(s.V,0)
 assert.equal(s.fault,'')
 console.log('Route',level,top?'high':'gold',run.count,'pickups',score,'coins')
}

const testRoute=course(0,8500),streak=newRun()
for(let i=0;i<6;i++){
 const s={...initial(),air:true,x:testRoute[i].x,h:testRoute[i].h,time:i}
 assert(collect(s,testRoute,streak,0)>0)
 assert.equal(collect(s,testRoute,streak,0),0)
}
assert.equal(streak.boost,2)
assert.equal(streak.magnetUntil,10)
assert(collect({air:true,x:testRoute[6].x,h:testRoute[6].h-70,time:6},testRoute,streak,0)>0)
collect({air:true,x:testRoute[7].x+90,h:5,time:12},testRoute,streak,0)
assert.equal(streak.boost,1)
assert.equal(streak.chain,0)
