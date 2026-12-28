const beat=60/66, bar=4*beat
const chords=[[36,60,64,67,71],[41,53,57,60,64,67],[45,57,60,64,67],[43,55,59,62,64]]
const melody=[[76,79,81,79],[74,76,72,67],[76,81,84,79],[81,79,74,76]]
const hz=(n:number)=>440*2**((n-69)/12)

// A single audio clock keeps all five layers phase-aligned as lamps light.
export class FinaleScore {
 private layers:GainNode[]=[]
 private bus:GainNode
 private active=false
 private next=0
 private measure=0
 constructor(private context:AudioContext,out:AudioNode){
   this.bus=context.createGain();this.bus.gain.value=0
   const compressor=context.createDynamicsCompressor()
   compressor.threshold.value=-16;compressor.ratio.value=2.5
   this.bus.connect(compressor).connect(out)
   for(const [seconds,pan] of [[.28,-.8],[.41,.8]]){
     const delay=context.createDelay(.6),damp=context.createBiquadFilter(),feedback=context.createGain()
     const stereo=context.createStereoPanner(),wet=context.createGain()
     delay.delayTime.value=seconds;damp.type='lowpass';damp.frequency.value=1600
     feedback.gain.value=.28;stereo.pan.value=pan;wet.gain.value=.19
     this.bus.connect(delay).connect(damp).connect(feedback).connect(delay)
     damp.connect(stereo).connect(wet).connect(compressor)
   }
   this.layers=Array.from({length:5},(_,i)=>{
     const gain=context.createGain();gain.gain.value=i===0?1:0;gain.connect(this.bus);return gain
   })
   const wind=context.createBufferSource(),noise=context.createBuffer(1,context.sampleRate*6,context.sampleRate)
   const values=noise.getChannelData(0)
   let low=0,mid=0,high=0
   for(let i=0;i<values.length;i++){
     const w=Math.random()*2-1
     low=.997*low+w*.029;mid=.956*mid+w*.091;high=.68*high+w*.17
     values[i]=(low+mid+high+w*.14)*.32
   }
   wind.buffer=noise;wind.loop=true
   const filter=context.createBiquadFilter(),swell=context.createGain(),lfo=context.createOscillator(),depth=context.createGain()
   filter.type='lowpass';filter.frequency.value=260
   swell.gain.value=.30;lfo.frequency.value=.14;depth.gain.value=.17
   lfo.connect(depth).connect(swell.gain);wind.connect(filter).connect(swell).connect(this.layers[0]);wind.start();lfo.start()
 }
 start(level=0){
   const t=this.context.currentTime
   if(!this.active){this.next=t+.06;this.measure=0}
   this.active=true;this.bus.gain.setTargetAtTime(.86,t,.25);this.level(level)
 }
 stop(){
   this.active=false;this.bus.gain.setTargetAtTime(0,this.context.currentTime,.21)
 }
 level(level:number,ending=false){
   const t=this.context.currentTime
   this.layers.forEach(({gain},i)=>{
     if(typeof gain.cancelAndHoldAtTime==='function')gain.cancelAndHoldAtTime(t)
     else{const current=gain.value;gain.cancelScheduledValues(t);gain.setValueAtTime(current,t)}
     gain.linearRampToValueAtTime(ending?(i===0?.58:i===1?.18:0):i<=level?1:0,t+1.8)
   })
 }
 private note(track:number,note:number,t:number,length:number,amplitude:number,attack:number,shape:OscillatorType='sine',cutoff=0,detune=0,partial=1){
   const c=this.context,osc=c.createOscillator(),env=c.createGain()
   osc.type=shape;osc.frequency.value=hz(note)*partial;osc.detune.value=detune
   env.gain.setValueAtTime(.00001,t);env.gain.linearRampToValueAtTime(amplitude,t+attack)
   env.gain.exponentialRampToValueAtTime(.00001,t+length)
   osc.connect(env)
   if(cutoff){
     const filter=c.createBiquadFilter();filter.type='lowpass'
     filter.frequency.setValueAtTime(cutoff,t)
     if(track===2)filter.frequency.exponentialRampToValueAtTime(450,t+.38)
     env.connect(filter).connect(this.layers[track])
   }else env.connect(this.layers[track])
   osc.start(t);osc.stop(t+length+.025)
 }
 tick(){
   if(!this.active)return
   const t=this.context.currentTime
   if(this.next<t-.1)this.next=t+.05
   if(this.next>t+.18)return
   const chord=chords[this.measure%4],at=this.next
   this.note(0,chord[0],at,bar+.96,.112,.8)
   this.note(0,chord[0],at,bar+.89,.024,.8,'triangle',240)
   melody[this.measure%4].forEach((note,i)=>{
     const start=at+beat*[.20,1.25,2.12,3.19][i]
     this.note(1,note,start,1.6,.087,.01)
     this.note(1,note,start,1.18,.009,.01,'sine',0,0,2)
   })
   for(let i=0;i<5;i++){
     this.note(2,chord[1+i%(chord.length-1)]+(i%2?12:0),at+i*.69,1.35,.082,.014,'triangle',2200)
   }
   this.note(2,79,at+2.6,1.28,.017,.009,'sine',1600,0,1.47)
   chord.slice(1,4).forEach((n,i)=>this.note(3,n,at,bar+1.5,.044,1.15,'triangle',900,(i-1)*4))
   for(let i=0;i<7;i++){
     this.note(4,chord[1+i%(chord.length-1)]+12*Math.floor(i/(chord.length-1))+12,at+.18+i*.43,1.88,.066,.017,'triangle',2150)
   }
   this.measure++;this.next+=bar
 }
}
