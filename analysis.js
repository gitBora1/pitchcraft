// For a fixed speed and trim, r=Δα/T₂, r'=v, γ'=r, q=r+T₂v.
// Output order is [Δα in deg, q in deg/s, Δγ in deg].
function shortPeriod(d,input=.05,duration=12,closed=true){
 const {K,T}=d, A=closed?d.stiffness:K, B=closed?d.damping:d.B
 const h=-B/2,disc=h*h-A,k=Math.sqrt(Math.abs(disc))
 const poles=disc<0?[[h,k],[h,-k]]:[[h+k,0],[h-k,0]]
 const f=input*K*180/Math.PI
 function at(t){
   if(t===0||f===0)return [0,0,0]
   let r,v,g
   if(A===0){
     v=B? -f*Math.expm1(-B*t)/B:f*t
     r=B?(f*t-v)/B:f*t*t/2
     g=B?(f*t*t/2-r)/B:f*t*t*t/6
   }else{
     if(disc>0){
       const r2=h-k,r1=A/r2
       r=f*(Math.expm1(r1*t)/r1-Math.expm1(r2*t)/r2)/(2*k)
       v=f*(Math.exp(r1*t)-Math.exp(r2*t))/(2*k)
     }else{
       v=f*Math.exp(h*t)*(k===0?t:Math.sin(k*t)/k)
       r=(f*(1-Math.exp(h*t)*Math.cos(k*t))+h*v)/A
     }
     g=(f*t-v-B*r)/A
   }
   return [T*r,r+T*v,g]
 }
 const samples=Array.from({length:601},(_,i)=>at(i*duration/600))
 return {poles,samples,at,duration,A,B,closed}
}
if(typeof module!=='undefined')module.exports={shortPeriod}
