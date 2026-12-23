// A station is worth one pickup. At a fork, either altitude keeps the chain.
const routes=[
 {name:'Azure Bay',tag:'COASTAL DAYLIGHT',heights:[115,215,290,285,230,165,115],fork:105,reach:39},
 {name:'Neon Harbor',tag:'SUNSET ARCADE',heights:[135,255,350,310,275,355,285,185,125],fork:140,reach:35},
 {name:'Frostline Pass',tag:'ALPINE AIRFIELD',heights:[150,265,365,405,320,265,350,425,350,235,140],fork:170,reach:32}
]
function course(level,end){
 const {heights,fork}=routes[level],count=19+level*6
 return Array.from({length:count},(_,i)=>{
   const f=i/(count-1),u=f*(heights.length-1),j=Math.floor(u),t=u-j
   const h=Math.round(heights[j]+((heights[j+1]??heights[j])-heights[j])*t)
   const rise=fork*Math.sin(Math.PI*Math.max(0,Math.min((f-.16)/.68,1)))
   const high=rise>=54?Math.round(h+rise):null
   return {x:Math.round(1800+(end-4000)*f),h,high,star:i===count-1||i%6===5,index:i}
 })
}
function newRun(){
 return {count:0,chain:0,record:0,high:0,boost:1,recent:[],lastHit:-10,magnetUntil:0}
}
function pickup(run,g,height){
 const top=g.high!==null&&Math.abs(g.high-height)<Math.abs(g.h-height)
 g.hit=true;g.taken=top?g.high:g.h
 run.count++;run.chain++;run.record=Math.max(run.record,run.chain)
 if(top)run.high++
 run.boost=run.chain>=8?3:run.chain>=4?2:1
 return ((g.star?4:1)+(top?2:0))*run.boost
}
function collect(s,gates,run,level){
 let score=0
 for(const g of gates){
  if(g.hit||g.missed)continue
  const dx=g.x-s.x
  const magnet=s.time<run.magnetUntil
  if(dx>95)break
  if(dx< -55){g.missed=true;run.chain=0;run.boost=1;continue}
  const distance=Math.min(Math.abs(g.h-s.h),g.high===null?Infinity:Math.abs(g.high-s.h))
  if(s.air&&(g.high===null||dx<50)&&Math.hypot(dx,distance)<=(magnet?85:routes[level].reach+(run.chain>=4?7:0))){
    const value=pickup(run,g,s.h)
    run.recent.push({time:s.time,value,x:g.x,h:g.taken,top:g.taken!==g.h,stage:run.chain})
    if(g.star&&g.index<gates.length-1)run.magnetUntil=s.time+5
    run.lastHit=s.time;score+=value
  }
 }
 run.recent=run.recent.filter(v=>s.time-v.time<1.5)
 return score
}
function gradeRun(run,total){
 return 1+Number(run.count>=Math.ceil(total*.5))+Number(run.count>=Math.ceil(total*.8)&&run.high>=3)
}
if(typeof module!=='undefined')module.exports={routes,course,newRun,collect,gradeRun}
