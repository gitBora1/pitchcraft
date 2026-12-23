let reference
const mint='#60e1d3',amber='#ffca69',steel='#ffc062'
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
 const data=series.map(item=>pole?item.poles:item.samples.map((v,i)=>[i*item.duration/600,v[axis]]))
 const points=data.flat(),xs=points.map(v=>v[0]),ys=points.map(v=>v[1])
 let xmin=0,xmax=series[0].duration,dx=xmax/5,lo=Math.min(0,...ys),hi=Math.max(.0001,...ys)
 let dy=tickSize((hi-lo)*1.05/4),ymin=Math.floor(lo/dy)*dy,ymax=Math.ceil(hi/dy)*dy
 if(pole){
   let left=Math.min(-1,...xs,...series.map(v=>v.zero)),right=Math.max(.1,...xs)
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
 if(pole)for(const [j,v] of series.entries()){
   if(j&&v.zero===series[0].zero)continue
   svg+='<path d="M0 -6L6 0L0 6L-6 0Z" fill="#0b1b30" stroke="'+(j?steel:'#ff94c2')+'" stroke-width="2" transform="translate('+X(v.zero)+' '+Y(0)+')"/>'
 }
 if(pole)svg+='<rect x="'+(X(0)-5)+'" y="'+(Y(0)-5)+'" width="10" height="10" fill="none" stroke="#dfb6ff" stroke-width="2"/>'
 $(id).innerHTML=svg
}
function rootsText(item){
 const [[r,i],[r2]]=item.poles
 return i?fmt(r)+' ± '+fmt(i)+'i':fmt(r)+', '+fmt(r2)
}
function plots(d){
 const pct=+$('amplitude').value,time=+$('duration').value,mode=$('compare').value
 $('ampValue').textContent=pct+'%';$('durationValue').textContent=time+' s'
 const response=(model,closed)=>({...shortPeriod(model,pct*.0032*model.E,time,closed),zero:-1/model.T})
 const live=response(d,mode!=='open')
 if(!reference)reference=d
 const series=[live]
 if(mode==='both')series.push(response(d,false))
 if(mode==='reference')series.push(response(reference,true))
 for(const [id,axis] of [['poles',-1],['rate',1],['alpha',0],['path',2]])chart(id,series,axis,mint)
 const tags=series.map((v,j)=>mode==='reference'&&j?'Pinned':v.closed?'Closed':'Open')
 $('roots').textContent=series.map((v,j)=>tags[j]+' '+rootsText(v)).join('\n')
 const status=$('stability')
 status.textContent=series.map((item,j)=>{
   const [[r,i],[r2]]=item.poles
   return tags[j]+' · '+(r>0?'unstable':r===0?'neutral':i?'underdamped':r===r2?'critically damped':'overdamped')
 }).join('   /   ')
 status.style.color=series.some(v=>v.poles[0][0]>=0)?'#ff9797':mint
 const extreme=(item,i)=>item.samples.reduce((a,b)=>Math.abs(b[i])>Math.abs(a)?b[i]:a,0)
 for(const [id,axis] of [['peakQ',1],['peakA',0],['peakG',2]]){
   $(id).textContent='Peak  '+series.map(item=>number(extreme(item,axis))+(axis===1?' °/s':'°')).join('  /  ')
 }
 $('tuning').textContent='CLα '+fmt(d.A)+' /rad  ·  δα '+d.bias.toFixed(4)+' rad ('+(d.bias/rad).toFixed(2)+'°)  ·  T₂ '+d.T.toFixed(3)+' s  ·  q zero '+fmt(-1/d.T)+' s⁻¹  ·  '+(live.A>0?'ωsp '+fmt(Math.sqrt(live.A))+' rad/s  ·  ζ '+fmt(live.B/(2*Math.sqrt(live.A))):'No restoring stiffness')
 $('legend').textContent='Solid × '+tags[0]+(series.length>1?'    /    Dashed ○ '+tags[1]:'')+'    ·    ◇ Pitch-rate zero. q and Δα share the short-period poles. Δγ also has the square pole at zero. Red shading marks the unstable half-plane.'
}
$('pin').onclick=()=>{reference=aero(p,ref);$('compare').value='reference';inspect();$('pin').textContent='Reference set'}
for(const id of ['amplitude','duration','compare'])$(id).oninput=()=>inspect()
