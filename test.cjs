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
