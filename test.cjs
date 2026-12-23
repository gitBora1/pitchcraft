const {initial,step,aero}=require('./model'),assert=require('node:assert/strict')
const p={mass:190,wing:420,tail:30,cg:28,kq:.6,ka:.25}
const d=aero(p,95),change=x=>aero({...p,...x},95)
assert(change({wing:500}).vs<d.vs)
assert(change({cg:40}).a>d.a)
assert(change({mass:220}).vs>d.vs)
assert(change({tail:40}).md>d.md)
assert(change({kq:1}).b<d.b)
assert(change({ka:1}).a<d.a)
for(const end of [8500,9900,11300]){
 const s=initial()
 for(let i=0;i<22000;i++){
 const target=Math.max(-12,Math.min(145,(end+400-s.x)*.037))
 const climb=Math.max(-4,Math.min(9,(target-s.h)*.15))
 const alpha=(190000*9.81/(.6125*420*Math.max(75,s.V)**2)-.45)/5.5
 const cmd=(alpha-.0873)*2.3+.08*(climb-s.V*Math.sin(s.g))-.9*s.q
 s.u=Math.max(0,Math.min(1,.28+(91-s.V)*.07))
 step(s,p,s.V<76?0:Math.max(-1,Math.min(1,cmd)),1/120)
 if(s.air&&s.h<=0)break
 }
 console.log(end,s.x,s.h,s.V,s.g*s.V,s.t*57.3)
 assert(s.air&&s.h<=0&&s.x>=end&&s.x<=end+2200&&s.g*s.V>-5&&s.V<115&&s.t>-.034&&s.t<.226)
}

// Independently integrate the linear equations and compare with both plot outputs.
const {shortPeriod}=require('./analysis')
const near=(x,y)=>assert(Math.abs(x-y)<1e-7*Math.max(1,Math.abs(y)),x+' differs from '+y)
for(const model of [d,change({kq:4}),change({cg:46,ka:0,wing:540}),
                    {...d,a:-1,b:-2},{...d,a:0},{...d,a:0,b:0}]){
 const {a,b,F,md}=model,force=.05*F*md*.29*180/Math.PI
 const {poles,at}=shortPeriod(model)
 for(const [r,i] of poles){
   near(r*r-i*i-b*r-a,0)
   near(2*r*i-b*i,0)
 }
 const h=.002
 let x=0,q=0
 for(let j=0;j<=6000;j++){
   if(j%250===0){let state=at(j*h);near(state[0],x);near(state[1],q)}
   const accel=(x,q)=>a*x+b*q+force
   const k1=accel(x,q),q2=q+h*k1/2,k2=accel(x+h*q/2,q2)
   const q3=q+h*k2/2,k3=accel(x+h*q2/2,q3),q4=q+h*k3,k4=accel(x+h*q3,q4)
   x+=h*(q+2*q2+2*q3+q4)/6
   q+=h*(k1+2*k2+2*k3+k4)/6
 }
}
console.log('Pole and response checks passed')
