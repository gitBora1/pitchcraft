const $=id=>document.getElementById(id),ctx=$('scene').getContext('2d'),keys={},base={mass:190,wing:420,tail:30,cg:28,kq:.6,ka:.25}
let save={coins:0,kq:1,ka:.5,p:{...base},best:[0,0,0]}
try{Object.assign(save,JSON.parse(localStorage.pitchcraft))}catch{}
let p=save.p,s,mode,tab=0,mission,gates,end,earned,stick,ref=95
function bank(){try{localStorage.pitchcraft=JSON.stringify(save)}catch{}$('wallet').textContent='◉  '+save.coins+' coins'}
const fmt=x=>x.toFixed(3)
function inspect(){
 let d=aero(p,ref)
 if(tab===2)plots(d)
 $('note').textContent='Loaded mass '+(d.m/1000).toFixed(1)+' t · Stall ≈ '+Math.round(d.vs*1.944)+' kt. More wing reduces stall speed but adds weight and parasite drag. A larger elevator adds authority, inertia and drag. Aft CG reduces restoring moment. More payload earns a landing bonus. Feedback uses available elevator travel.'
 $('math').textContent=tab!==2?'':`Short-period estimate • fixed speed and flight path • angles in radians
α = θ − γ     q = θ̇     Δα = α − 5°     Q = ½ρV²     ρ = 1.225 kg/m³
δ = clamp(0.29 stick − Kq q − Kα Δα, ±0.40)     positive nose-up
θ̈ = QS c/Iyy [Cmα Δα + Cmq qc/(2V) + Cmδ δ]
Cmα = 5.5(CG/100 − .25) − .86(420/S)(8/c) = ${fmt(d.ma)}
Cmq = −24(420/S)(8/c)² = ${fmt(d.mq)}     Cmδ = 1.65(E/30)(420/S)(8/c) = ${fmt(d.md)}
c = ${fmt(d.c)} m     Iyy = ${Math.round(d.I)} kg m²     Q = ${Math.round(d.Q)} Pa
Pole equation λ² − bλ − a = 0     Δα̇ = q at fixed γ
Step responses Q(s)/U(s) = Gs/(s² − bs − a), Δα(s)/U(s) = G/(s² − bs − a)
Unsaturated Δθ̈ = a Δθ + b Δθ̇ + G stick
a = QS c/Iyy (Cmα − Cmδ Kα) = ${fmt(d.a)} s⁻²
b = QS c/Iyy (Cmq c/(2V) − Cmδ Kq) = ${fmt(d.b)} s⁻¹     G = ${fmt(d.F*d.md*.29)}
${d.a<0?'ωn = √(−a) = '+fmt(d.w)+' rad/s     ζ = −b/(2ωn) = '+fmt(d.z):'No restoring stiffness • unstable or neutral'}
L = QS CL     CL ≈ .45 + 5.5α before stall     CD = .024 + .002 E/30 + .048 CL² + .09δ²
mVγ̇ = L + T sin α − mg cos γ     mV̇ = T cos α − D − mg sin γ
Illustrative transport model with design-specific trim. Admin changes are a free sandbox.`
}
let sandbox
function panel(i){
 if(mode==='run')pause()
 releaseControls();$('analysis').hidden=i!==2;$('lab').classList.toggle('admin',i===2)
 tab=i;p=i===2?(sandbox??={...save.p}):save.p
 document.querySelectorAll('nav button').forEach((b,j)=>b.className=i===j?'active':'')
 $('lab').hidden=!i;$('title').textContent=i===2?'Dynamics lab · sandbox':'Airframe & avionics'
 $('params').replaceChildren();$('shop').replaceChildren()
 for(let [k,name,min,max,inc] of [['mass','Base mass · t',160,235,5],['wing','Wing · m²',320,540,5],['tail','Elevator · m²',15,48,1],['cg','CG · % MAC',15,46,1],['kq','Pitch rate Kq · s',0,i===2?4:save.kq,.05],['ka','Angle of attack Kα',0,i===2?2:save.ka,.05],['ref','Analysis speed · m/s',60,175,1]]){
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
function reset(){
 releaseControls()
 mission=$('route').selectedIndex;end=8500+mission*1400
 gates=[[65,135,145,90,40],[85,210,120,190,75,35],[80,245,155,310,185,95,40]][mission].map((h,i)=>({x:2600+i*1250,h}))
 s=initial();stick=earned=0;mode='ready';$('start').textContent='Start flight';bank()
}
function pause(){releaseControls();mode='pause';$('start').textContent='Resume'}
function toggle(){if(tab)panel(0);if(mode==='run')return pause();if(mode==='over')reset();mode='run';$('start').textContent='Pause'}
$('route').onchange=reset;$('start').onclick=toggle;$('reset').onclick=reset
onkeydown=e=>{if(e.target.matches('input,select'))return
 let k=e.key.length===1?e.key.toLowerCase():e.key
 if(['ArrowUp','ArrowDown',' ','w','s','r'].includes(k)){e.preventDefault();keys[k]=true;if(!e.repeat){if(k===' ')toggle();if(k==='r')reset()}}}
onkeyup=e=>keys[e.key.length===1?e.key.toLowerCase():e.key]=false
onblur=()=>{releaseControls();if(mode==='run')pause()}
function finish(msg,ok=false){
 mode='over';$('start').textContent='Fly again'
 if(ok){let bonus=10+Math.floor((p.mass-160)/5);save.coins+=bonus;save.best[mission]=Math.max(save.best[mission],earned+bonus);msg+=' +'+bonus+' landing bonus · Best '+save.best[mission];bank()}
 $('hint').textContent=msg
}
function tick(dt){
 s.u=clip(s.u+dt*.42*((keys.w?1:0)-(keys.s?1:0)),0,1)
 stick+=dt*4*((manualStick??((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0)))-stick)
 step(s,p,stick,dt)
 for(let g of gates)if(!g.hit&&Math.hypot(g.x-s.x,g.h-s.h)<40-mission*5){g.hit=true;earned+=5;save.coins+=5;bank()}
 if(!s.air&&s.x>2350)return finish('Runway overrun · Pull earlier or reduce mass.')
 if(s.air&&s.h<=0){s.h=0;let ok=s.x>=end&&s.x<=end+2200&&s.V*Math.sin(s.g)>-5&&s.t>=-2*rad&&s.t<13*rad&&s.V<115
 finish(ok?'Landed!':s.x<end?'Short of the runway':'Hard landing · Aim for −5 to 0 m/s, −2° to 13°, under 224 kt',ok)}
 else if(s.x>end+2200||Math.abs(s.t)>1.4||s.V>195)finish('Flight envelope or runway exceeded')
}
