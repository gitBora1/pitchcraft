// Exact solution at fixed V and gamma, in degrees, for a step from trim.
// x = [Δα, q], A = [[0,1],[a,b]], B = [0,0.29 F Cmδ].
function shortPeriod(d, input=.05) {
 const {a,b}=d, h=b/2, disc=h*h+a, k=Math.sqrt(Math.abs(disc))
 const f=input*.29*d.F*d.md*180/Math.PI
 const poles=disc<0?[[h,k],[h,-k]]:[[h+k,0],[h-k,0]]
 function at(t){
   if(t===0)return [0,0]
   if(a===0){
     if(b===0)return [f*t*t/2,f*t]
     const q=f*Math.expm1(b*t)/b
     return [(q-f*t)/b,q]
   }
   if(disc>0){
     // Use the product of roots for the slow pole to avoid subtractive cancellation.
     const r2=h-k,r1=-a/r2
     return [f*(Math.expm1(r1*t)/r1-Math.expm1(r2*t)/r2)/(2*k),
             f*(Math.exp(r1*t)-Math.exp(r2*t))/(2*k)]
   }
   const q=f*Math.exp(h*t)*(k===0?t:Math.sin(k*t)/k)
   return [(f*(Math.exp(h*t)*Math.cos(k*t)-1)-h*q)/a,q]
 }
 const samples=Array.from({length:601},(_,i)=>at(i/50))
 return {poles,samples,at}
}
if(typeof module!=='undefined')module.exports={shortPeriod}
