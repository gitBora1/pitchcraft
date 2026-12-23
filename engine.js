// The audio runs on wall time. Smooth RPM independently of simulation speed.
const engine=$('engineAudio')
let engineEnabled=save.engine!==false,rpm=0,engineClock=0
engine.preservesPitch=false
engine.webkitPreservesPitch=false
function engineFrame(now){
 const dt=Math.min(.25,(now-engineClock)/1000)
 engineClock=now
 if(mode!=='run')return
 rpm+=(s.u-rpm)*(1-Math.exp(-dt/(s.u>rpm?.58:.85)))
 const speed=.65+.76*rpm
 const volume=.095+.49*rpm**1.35
 if(Math.abs(engine.playbackRate-speed)>.003)engine.playbackRate=speed
 if(Math.abs(engine.volume-volume)>.002)engine.volume=volume
}
function engineSound(){
 $('engine').textContent=engineEnabled?'Engine on':'Engine off'
 $('engine').setAttribute('aria-pressed',String(engineEnabled))
 if(mode==='ready')rpm=0
 if(mode!=='run'||!engineEnabled){engine.pause();return}
 engineFrame(performance.now())
 if(engine.paused)engine.play().catch(()=>{if(mode==='run'&&engineEnabled)$('engine').textContent='Play engine'})
}
$('engine').onclick=()=>{
 engineEnabled=mode==='run'&&engine.paused?true:!engineEnabled
 save.engine=engineEnabled;bank();engineSound()
}
