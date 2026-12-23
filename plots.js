let reference
const mint='#60e1d3',amber='#ffca69',steel='#91a8c2'
function tickSize(value){
 const unit=10**Math.floor(Math.log10(value))
 return [1,2,2.5,5,10].find(m=>m*unit>=value)*unit || 10*unit
}
function number(x){
 if(Math.abs(x)<1e-9)return '0'
 return Math.abs(x)>=1000||Math.abs(x)<.01?x.toExponential(1):String(+x.toFixed(3))
}
function chart(id,series,axis,color){
 const pole=axis===-1
 const data=series.map(item=>pole?item.poles:item.samples.map((v,i)=>[i/50,v[axis]]))
 const points=data.flat(),xs=points.map(v=>v[0]),ys=points.map(v=>v[1])
 let xmin=0,xmax=12,dx=2,lo=Math.min(0,...ys),hi=Math.max(.01,...ys)
 let dy=tickSize((hi-lo)*1.05/4),ymin=Math.floor(lo/dy)*dy,ymax=Math.ceil(hi/dy)*dy
 if(pole){
   let left=Math.min(-1,...xs),right=Math.max(.1,...xs)
   dx=tickSize((right-left)/5)
   xmin=Math.floor(left*1.08/dx)*dx;xmax=Math.ceil(right*1.08/dx)*dx
   dy=tickSize(Math.max(1,hi*1.1)/2)
   ymax=dy*2;ymin=-ymax
 }
 const X=x=>55+284*(x-xmin)/(xmax-xmin),Y=y=>13+153*(ymax-y)/(ymax-ymin)
 const line=(x1,y1,x2,y2,c)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}"/>`
 const text=(x,y,label,align='middle')=>`<text x="${x}" y="${y}" text-anchor="${align}">${label}</text>`
 let svg=pole?`<rect x="${X(0)}" y="13" width="${339-X(0)}" height="153" fill="#fc7070" opacity=".09"/>`:''
 for(let i=0;i<=Math.round((xmax-xmin)/dx);i++){
   const v=xmin+i*dx,x=X(v)
   svg+=line(x,13,x,166,pole&&Math.abs(v)<1e-8?'#a3bbce':'#253e56')+text(x,185,number(v))
 }
 for(let i=0;i<=Math.round((ymax-ymin)/dy);i++){
   const v=ymin+i*dy,y=Y(v)
   svg+=line(55,y,339,y,Math.abs(v)<1e-8?'#718ca8':'#253e56')+text(48,y+4,number(v),'end')
 }
 svg+=text(197,208,pole?'Real (1/s)':'Time (s)')
 for(let j=data.length-1;j>=0;j--){
   if(pole){
     for(let [x,y] of data[j]){
       svg+=j?`<circle cx="${X(x)}" cy="${Y(y)}" r="8" fill="none" stroke="${steel}" stroke-width="2"/>`:
         `<path d="M-5 -5L5 5M-5 5L5 -5" transform="translate(${X(x)},${Y(y)})" stroke="${x>=0?'#ff8585':color}" stroke-width="3"/>`
     }
   }else{
     const path=data[j].map(([x,y])=>X(x).toFixed(2)+','+Y(y).toFixed(2)).join(' ')
     svg+=`<polyline points="${path}" fill="none" stroke="${j?steel:color}" stroke-width="${j?2:2.6}" ${j?'stroke-dasharray="5 4"':''}/>`
   }
 }
 $(id).innerHTML=svg
}
function plots(d){
 const live=shortPeriod(d)
 if(!reference)reference=live
 const series=[live,reference]
 chart('poles',series,-1,mint)
 chart('rate',series,1,amber)
 chart('alpha',series,0,mint)
 const [[r,i],[r2]]=live.poles
 $('roots').textContent=i?fmt(r)+' ± '+fmt(i)+'i':fmt(r)+' , '+fmt(r2)
 const status=$('stability')
 status.textContent=r>0?'Unstable':r===0?'Neutral':i?'Underdamped':r===r2?'Critically damped':'Overdamped'
 status.style.color=r>=0?'#ff9797':mint
 const maximum=j=>Math.max(...live.samples.map(s=>s[j]))
 $('peakQ').textContent='Max '+number(maximum(1))+' °/s'
 $('peakA').textContent='Max +'+number(maximum(0))+'°'
 $('tuning').textContent=d.a<0?'ωn '+fmt(d.w)+' rad/s   ·   ζ '+fmt(d.z):'No restoring stiffness'
}
$('pin').onclick=()=>{reference=shortPeriod(aero(p,ref));inspect();$('pin').textContent='Reference set'}
