const $=id=>document.getElementById(id),ctx=$('scene').getContext('2d'),keys={},base={mass:190,wing:420,tail:30,cg:28,kq:.6,ka:.25}
let save={coins:0,kq:1,ka:.5,p:{...base},best:[0,0,0]}
try{Object.assign(save,JSON.parse(localStorage.pitchcraft))}catch{}
let p=save.p,s,mode,run,tab=0,mission,gates,end,earned,stick,ref=95
function bank(){try{localStorage.pitchcraft=JSON.stringify(save)}catch{}$('wallet').textContent='◉  '+save.coins+(save.coins===1?' coin':' coins')}
const fmt=x=>x.toFixed(3)
function inspect(){
 let d=aero(p,ref)
 if(tab===2)plots(d)
 $('note').textContent='Reference mass '+(d.refMass/1000).toFixed(1)+' t · Stall ≈ '+Math.round(d.vs*1.944)+' kt. Mass sets T₂ and the AoA bias. Faster flight and larger wings reduce level-flight AoA. At fixed speed, more mass moves the pitch-rate zero toward the origin. Aft CG reduces restoring stiffness. A larger elevator increases control authority and drag.'
 $('math').textContent=tab!==2?'':`Local transfer functions · fixed speed, small disturbances, no saturation or gusts
Q = ½ρV² = ${fmt(d.Q)} Pa    ρ = 1.225 kg/m³    CLα = 5.5 √(S/420) = ${fmt(d.A)}/rad
m = ${Math.round(d.m)} kg    S = ${d.S} m²    c = ${fmt(d.c)} m    Iyy = 14 mref + 200000 E = ${Math.round(d.I)} kg m²
E = elevator area / 30 m² = ${fmt(d.E)}    stk = 0.32 E × fractional stick travel
T₂ = m V/(Q S CLα) = ${d.T.toFixed(5)} s    V = ${ref} m/s    q zero = −1/T₂ = ${fmt(-1/d.T)} s⁻¹
δα = m g/(Q S CLα) = ${d.bias.toFixed(5)} rad = ${fmt(d.bias/rad)}°    g = 9.81 m/s²
αactual = α + δα     γ = θ − αactual
The bias is constant at a fixed test speed. The step plots show changes from that operating point.
Cmα = CLα(CG/100 − .25) − .86(420/S)(8/c) = ${fmt(d.ma)}
Cmq = −9.5(420/S)(8/c)² = ${fmt(d.mq)}    F = Q S c / Iyy = ${fmt(d.F)}
Mα₀ = −F Cmα = ${fmt(d.K)} s⁻²    Mq₀ = −F Cmq c/(2V) = ${fmt(d.B)} s⁻¹
Open loop     Mα = Mα₀    Mq = Mq₀
Closed loop   Mα = Mα₀ + Kα = ${fmt(d.stiffness)} s⁻²    Mq = Mq₀ + Kq = ${fmt(d.damping)} s⁻¹
ωsp = √Mα    ζ = Mq/(2ωsp)    D(s) = s² + Mq s + Mα
Open D₀(s) = s² + ${fmt(d.B)}s + (${fmt(d.K)})    Closed D(s) = s² + ${fmt(d.damping)}s + (${fmt(d.stiffness)})
Use each loop’s Mα and Mq in its own transfer functions. Negative Mα gives an unstable pair.
q/stk = Mα(T₂s + 1)/D
Δα/stk = (q/stk)/(s + 1/T₂) = Mα T₂/D
Δγ = Δθ − Δαactual    Δθ = q/s    Δγ/stk = Mα/(s D)
The integrator in γ represents a changing flight path under a sustained step.
Flight schedules coefficients with speed and adds trim changes, gear drag, gusts and stall loss.`
}

let sandbox
function panel(i){
 if(mode==='run')pause()
 releaseControls();$('analysis').hidden=i!==2;$('lab').classList.toggle('admin',i===2)
 tab=i;p=i===2?(sandbox??={...save.p}):save.p
 document.querySelectorAll('nav button').forEach((b,j)=>b.className=i===j?'active':'')
 $('lab').hidden=!i;$('title').textContent=i===2?'Dynamics lab · sandbox':'Airframe & avionics'
 $('paintBar').hidden=i!==1;if(i===1)paintShop()
 $('params').replaceChildren();$('shop').replaceChildren()
 for(let [k,name,min,max,inc] of [['mass','Mass · t',160,235,5],['wing','Wing · m²',320,540,5],['tail','Elevator · m²',15,48,1],['cg','CG · % MAC',15,46,1],['kq','Pitch rate Kq · s⁻¹',0,i===2?4:save.kq,.05],['ka','AoA Kα · s⁻²',0,i===2?2:save.ka,.05],['ref','Analysis speed · m/s',60,175,1]]){
 if(k==='ref'&&i!==2)continue
 let l=document.createElement('label');l.innerHTML=name+'<output></output><input type=range min='+min+' max='+max+' step='+inc+' value='+(p[k]??ref)+'>'
 let el=l.lastChild;l.querySelector('output').value=el.value
 el.name=k;el.oninput=()=>{$('pin').textContent='Set reference';l.querySelector('output').value=el.value;if(k==='ref')ref=+el.value;else p[k]=+el.value;inspect();bank();if(i===1)reset()}
 $('params').append(l)}
 function add(txt,fn,disabled=false){let b=document.createElement('button');b.textContent=txt;b.onclick=fn;b.disabled=disabled;$('shop').append(b)}
 if(i===1)for(let k of ['kq','ka']){let n=k==='kq'?.5:.25;add('Unlock '+(k==='kq'?'Kq':'Kα')+' +'+n+' · 10 ◉',()=>{save.coins-=10;save[k]+=n;p[k]=save[k];bank();reset();panel(1)},save.coins<10||save[k]>=8*n)}
 add(i===2?'Copy current aircraft':'Factory settings',()=>{if(i===2)sandbox={...save.p};else{save.p={...base};reset()}panel(i)})
 inspect()
}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>panel(i))
const song=$('song')
let soundOn=save.music!==false
song.volume=.22
function music(){
 engineSound()
 $('music').textContent=soundOn?'♫ On':'♫ Off'
 if(mode==='run'&&soundOn)song.play().catch(()=>{$('music').textContent='♫ Play'})
 else song.pause()
}
$('music').onclick=()=>{
 soundOn=mode==='run'&&song.paused?true:!soundOn
 save.music=soundOn;bank();music()
}
function reset(){
 releaseControls()
 mission=$('route').selectedIndex;end=8500+mission*1400
 gates=course(mission,end);run=newRun()
 s=initial();s.level=mission;stick=earned=0;mode='ready';$('start').textContent='Start flight';bank();music()
}
function pause(){releaseControls();mode='pause';$('start').textContent='Resume';music()}
function toggle(){if(tab)panel(0);if(mode==='run')return pause();if(mode==='over')reset();mode='run';$('start').textContent='Pause';music()}
function gear(){if(!tab&&mode==='run')gearSwitch(s)}
function brake(){if(!tab&&mode==='run'&&s.roll&&!s.skid)s.brake=!s.brake}
$('gear').onclick=gear;$('brake').onclick=brake
$('route').onchange=()=>{reset();$('route').blur()};$('pace').onchange=()=>$('pace').blur();$('start').onclick=toggle;$('reset').onclick=reset
onkeydown=e=>{
 let k=e.key.length===1?e.key.toLowerCase():e.key
 if(e.target.matches('input,select')&&tab)return
 if(e.target.matches('select')&&['ArrowUp','ArrowDown',' '].includes(k))return
 if(['ArrowUp','ArrowDown',' ','w','s','r','g','b','m','e'].includes(k)){
  e.preventDefault();keys[k]=true
  if(!e.repeat){
   if(k===' ')toggle()
   if(k==='r')reset()
   if(k==='g')gear()
   if(k==='b')brake()
   if(k==='e')$('engine').click()
   if(k==='m')$('music').click()
  }
 }
}
onkeyup=e=>keys[e.key.length===1?e.key.toLowerCase():e.key]=false
onblur=()=>{releaseControls();if(mode==='run')pause()}
function finish(msg,ok=false){
 mode='over';$('start').textContent='Fly again';music()
 if(ok){
   const rank=gradeRun(run,gates.length)
   save.stars[mission]=Math.max(save.stars[mission],rank)
   const short=landingBonus(s.dist),bonus=16+short
   save.coins+=bonus;save.best[mission]=Math.max(save.best[mission],earned+bonus)
   msg+=' · '+Math.round(s.dist)+' m roll · +'+bonus+' coins ('+short+' short-roll) · Best '+save.best[mission];bank()
 }
 $('hint').textContent=msg
}
function tick(dt){
 if(!s.roll)s.u=clip(s.u+dt*.42*((keys.w?1:0)-(keys.s?1:0)),0,1)
 stick+=dt*6*((manualStick??((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0)))-stick)
 step(s,p,stick,dt)
 if(s.roll){
   if(s.V===0){
     if(s.fault)finish(s.fault+' · Stopped after '+Math.round(s.dist)+' m')
     else finish('Stopped safely',true)
   }
   return
 }
 const coins=collect(s,gates,run,mission)
 if(coins){earned+=coins;save.coins+=coins;bank();playPickup()}
 if(!s.air&&s.x>2350)return finish('Runway overrun · Pull earlier or add wing area.')
 if(s.air&&s.h<=0){
   contact(s,end)
   releaseControls()
 }else if(s.x>end+5000||Math.abs(s.t)>1.4||Math.abs(s.g)>1.42||s.V>195)finish('Flight envelope or runway exceeded')
}
function flightInfo(next){
 const gearText=s.gear===1&&s.down?'Down':s.gear===0&&!s.down?'Up':s.down?'Extending':'Retracting'
 $('gear').textContent='G · Gear '+gearText
 $('gear').disabled=mode!=='run'||!s.air||!!tab
 $('brake').disabled=mode!=='run'||!s.roll||s.skid||!!tab
 $('brake').textContent=s.brake?'B · Braking':'B · Brake'
 $('brake').classList.toggle('active',s.brake)
 if(mode==='over')return
 let tip
 if(mode==='pause')tip='Paused'
 else if(s.roll)tip=(s.fault?s.fault+' · ':'')+(s.skid?'Sliding':s.brake?'Braking':'Press B to brake')+' · Roll '+Math.round(s.dist)+' m · '+Math.round(s.V*1.944)+' kt'
 else if(!s.air)tip='Full throttle · Pull at '+Math.ceil(aero(p,90).vs*2.22)+' kt'
 else if(s.alpha>.262||s.V<aero(p,s.V).vs)tip='STALL · Push down and add thrust'
 else if(end-s.x<2200&&!s.down)tip='Extend landing gear · G'
 else if(next)tip=(next.high!==null?'Gold '+next.h+' m / Diamond '+next.high+' m':'Gold '+next.h+' m')+' · '+Math.max(0,Math.round(next.x-s.x))+' m ahead'
 else tip='Follow the chevrons · Sink ≤ 5.5 m/s · Under 224 kt'
 $('hint').textContent=tip
}
