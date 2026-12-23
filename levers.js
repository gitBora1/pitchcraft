// Pointer IDs are independent so both thumbs can fly at once.
let manualStick=null
const levers=[$('throttle'),$('stick')]
function releaseControls(){
 manualStick=null
 for(const k in keys)keys[k]=false
 for(const el of levers){
   if(el.pointer!=null&&el.hasPointerCapture(el.pointer))el.releasePointerCapture(el.pointer)
   el.pointer=null
 }
}
levers.forEach((el,isStick)=>{
 const track=el.querySelector('.track')
 function move(e){
   if(e.pointerId!==el.pointer||s.roll)return
   const bounds=track.getBoundingClientRect()
   const y=clip((e.clientY-bounds.top)/bounds.height,0,1)
   if(isStick)manualStick=Math.abs(y-.5)<.025?0:2*y-1
   else s.u=1-y
 }
 el.onpointerdown=e=>{
   if(el.pointer!=null||e.button!==0||mode==='over'||tab)return
   e.preventDefault()
   el.setPointerCapture(e.pointerId)
   el.pointer=e.pointerId
   move(e)
 }
 el.onpointermove=move
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
   if(e.pointerId!==el.pointer)return
   el.pointer=null
   if(isStick){manualStick=null;if(mode!=='run')stick=0}
 }
 el.onkeydown=e=>{
   if(tab||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
   e.preventDefault();e.stopPropagation()
   const up=e.key==='ArrowUp'||e.key==='End'
   if(isStick)manualStick=up?-1:1
   else s.u=clip(e.key==='Home'?0:e.key==='End'?1:s.u+(up?.05:-.05),0,1)
 }
 el.onkeyup=el.onblur=()=>{if(isStick)manualStick=null}
})
function showControls(){
 levers.forEach((el,isStick)=>{
   const fraction=isStick?(mode==='run'?stick:manualStick??0):s.u
   const val=Math.round(fraction*100)
   if(el.lastValue===val)return
   el.lastValue=val
   const position=isStick?50+val/2:100-val
   el.style.setProperty('--at',position+'%')
   el.style.setProperty('--from',Math.min(position,isStick?50:100)+'%')
   el.style.setProperty('--to',isStick?100-Math.max(position,50)+'%':'0%')
   const desc=isStick?(val===0?'0%':(val>0?'↓':'↑')+Math.abs(val)+'%'):val+'%'
   el.querySelector('b').textContent=desc
   el.setAttribute('aria-valuenow',val)
   el.setAttribute('aria-valuetext',isStick?(val>0?'Pull ':val<0?'Push ':'Neutral ')+Math.abs(val)+'%':desc)
 })
}
