import {FinaleScore} from './finaleScore'
export class SynthEngine {
  private noise: AudioBuffer
  private layers:GainNode[]
  private beat=0
  private next:number
  private lastWind=-1
  private stride=0
  constructor(private c:AudioContext,private out:GainNode){
    this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate)
    const samples=this.noise.getChannelData(0)
    for(let i=0;i<samples.length;i++) samples[i]=2*Math.random()-1
    this.layers=Array.from({length:5},(_,i)=>{
      const g=c.createGain()
      g.gain.value=i===0?1:0
      g.connect(out)
      return g
    })
    this.next=c.currentTime+.025
    this.schedule()
    window.setInterval(()=>this.schedule(),80)
  }
  progress(level:number){
    const now=this.c.currentTime
    this.layers.forEach(({gain},i)=>{
      gain.cancelScheduledValues(now)
      gain.setValueAtTime(gain.value,now)
      gain.linearRampToValueAtTime(i<=level?1:0,now+1.5)
    })
  }
  private envelope(dest:AudioNode,t:number,peak:number,attack:number,len:number){
    const g=this.c.createGain()
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(peak,t+attack)
    if(len>=6&&attack>.3)g.gain.linearRampToValueAtTime(peak*.65,t+3.38)
    g.gain.exponentialRampToValueAtTime(.00003,t+len)
    g.connect(dest)
    return g
  }
  private tone(f:number,amp:number,len:number,t=this.c.currentTime,dest=this.out,attack=.008,end=f,type:OscillatorType='sine'){
    const osc=this.c.createOscillator()
    osc.type=type
    osc.frequency.setValueAtTime(f,t)
    osc.frequency.exponentialRampToValueAtTime(end,t+Math.min(.16,len))
    osc.connect(this.envelope(dest,t,amp,attack,len))
    osc.start(t);osc.stop(t+len+.01)
  }
  private air(freq:number,amp:number,len:number,t:number,dest=this.out,attack=.01){
    const source=this.c.createBufferSource(),filter=this.c.createBiquadFilter()
    source.buffer=this.noise;source.loop=true
    filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.85
    source.connect(filter).connect(this.envelope(dest,t,amp,attack,len))
    source.start(t,Math.random());source.stop(t+len)
  }
  private night=false
  private rain?:GainNode
  tea(active:boolean){
    this.night=active
    this.progress(0)
    this.beat=0;this.next=this.c.currentTime+.04
    if(!this.rain){
      const rain=this.rain=this.c.createGain()
      rain.gain.value=0;rain.connect(this.out)
      const src=this.c.createBufferSource(),filter=this.c.createBiquadFilter()
      src.buffer=this.noise;src.loop=true;filter.frequency.value=2750
      src.connect(filter).connect(rain);src.start()
    }
    this.weather(active)
  }
  weather(on:boolean){this.rain?.gain.setTargetAtTime(on?.126:0,this.c.currentTime,on?.28:.57)}
  glass(i:number){
    const f=[587.33,659.26,739.99,880][i]
    this.tone(f,.24,2.4);this.tone(f*2.008,.07,1.46)
  }
  spark(){
    const t=this.c.currentTime
    this.air(4300,.23,.21,t)
    this.tone(1680,.092,.51,t+.025)
    this.tone(293.66,.155,2.2,t,this.out,.13)
    this.tone(440,.079,1.8,t+.06,this.out,.12)
  }
  splash(){
    const t=this.c.currentTime
    this.tone(520,.18,.29,t,this.out,.005,1130)
    this.tone(760,.145,.32,t+.105,this.out,.006,1470)
  }
  rustle(){
    const t=this.c.currentTime
    for(let i=0;i<4;i++){
      this.air(2900+i*220,.16,.44,t+i*.11,this.out,.072)
      this.tone(1050+i*170,.055,.29,t+.23+i*.087)
    }
  }
  flap(){
    const t=this.c.currentTime
    for(let i=0;i<4;i++)this.air(1150,.22,.45,t+i*.24,this.out,.09)
    this.tone(880,.143,2.3,t);this.tone(1318,.104,2.9,t+.2)
  }
  private breeze?:GainNode
  private echo?:GainNode
  private surf?:GainNode
  ocean(on:boolean){
    const t=this.c.currentTime
    if(on&&!this.surf){
      const wave=this.c.createBufferSource(),filter=this.c.createBiquadFilter()
      const tide=this.c.createOscillator(),depth=this.c.createGain(),amp=this.c.createGain()
      wave.buffer=this.noise;wave.loop=true;filter.type='lowpass';filter.frequency.value=660
      tide.frequency.value=.12;depth.gain.value=.104;amp.gain.value=.175
      tide.connect(depth).connect(amp.gain);tide.start()
      this.surf=this.c.createGain();this.surf.gain.value=0
      wave.connect(filter).connect(amp).connect(this.surf).connect(this.out);wave.start()
    }
    this.surf?.gain.setTargetAtTime(on?1:0,t,.17)
    if(on)for(const [i,f] of [880,1318.5,1174.66].entries())this.tone(f,.04,5,t+i*.64,this.surf,.05)
  }
  shoreStep(room:number,y:number){
    if(room===1||!room&&y>=.65){this.foot(room?2:3);return}
    this.step()
    if(room===2)this.tone(1210,.035,.33)
  }
  cog(){
    const t=this.c.currentTime
    this.air(2500,.16,.07,t,this.out,.002)
    this.tone(681,.082,.088,t,this.out,.003,513)
    this.tone(1618,.03,.11,t+.012)
  }
  pour(){
    const t=this.c.currentTime
    this.air(1340,.16,.51,t,this.out,.085)
    this.tone(630+Math.random()*280,.055,.21,t,this.out,.018,1160)
  }
  seagull(){
    const t=this.c.currentTime
    this.tone(1430,.085,.5,t,this.out,.048,811,'triangle')
    this.tone(1280,.056,.43,t+.28,this.out,.045,776)
  }
  creak(){
    this.tone(214,.091,.64,this.c.currentTime,this.out,.066,117,'triangle');this.splash()
  }
  beacon(){
    this.tone(98,.21,4,this.c.currentTime,this.out,.12,147)
    this.spark();this.gift()
  }
  gardenBrickStep(){
    const t=this.c.currentTime
    this.tone(209+23*Math.random(),.086,.18,t,this.out,.009,139)
    this.air(810,.11,.13,t,this.out,.006)
  }
  snip(){
    const t=this.c.currentTime
    this.air(3180,.2,.096,t,this.out,.004)
    this.tone(1240,.075,.17,t,this.out,.004,890)
  }
  gardenBird(volume=1){
    const t=this.c.currentTime
    this.tone(1570,.061*volume,.2,t,this.out,.02,2180)
    this.tone(1760,.048*volume,.22,t+.24,this.out,.024,2410)
  }
  musicbox(){
    const t=this.c.currentTime
    const notes=[784,988,1175,1047,880,784,659,587,698,880,1047,1175,988,880,698,523]
    notes.forEach((note,i)=>{
      this.tone(note,.074,1.65,t+i*.282)
      this.tone(note*2.007,.022,.61,t+i*.282)
    })
  }
  private ending?:FinaleScore
  private finalePlaying=false
  finale(level:number){
    this.finalePlaying=true;this.progress(-1)
    this.ending??=new FinaleScore(this.c,this.out)
    this.ending.start(level)
  }
  finaleLevel(level:number,ending=false){this.ending?.level(level,ending)}
  finaleStop(){this.ending?.stop();if(this.finalePlaying){this.finalePlaying=false;this.progress(0)}}
  homeDoor(){
    const t=this.c.currentTime
    this.creak();this.air(480,.15,2.6,t+.14,this.out,.48)
    this.tone(130.81,.09,2.8,t+.2,this.out,.4)
  }
  farewellCall(kind:string){
    const t=this.c.currentTime
    const f=kind==='owl'?415:kind==='fox'?880:320
    for(let i=0;i<2;i++)this.tone(f,.066,.28,t+i*.27,this.out,.043,f*.73)
  }
  preview(index:number){
    if(index===5)this.finale(0);else this.finaleStop()
    this.ocean(index===3)
    const t=this.c.currentTime
    if(!this.breeze){
      this.breeze=this.c.createGain();this.breeze.gain.value=0;this.breeze.connect(this.out)
      const wind=this.c.createBufferSource(),filter=this.c.createBiquadFilter()
      wind.buffer=this.noise;wind.loop=true;filter.type='bandpass';filter.frequency.value=490
      wind.connect(filter).connect(this.breeze);wind.start()
      this.echo=this.c.createGain();this.echo.connect(this.out)
    }
    this.breeze.gain.setTargetAtTime(index===4?.10:index===0?.075:0,t,.16)
    this.echo!.gain.setTargetAtTime(index===1?1:0,t,.14)
    if(index===1)for(const f of [220,440,524,664])this.tone(f,.048,7,t,this.echo,.28)
    if(index===2&&!this.rain)this.tea(false)
    this.weather(index===2)
    if(index===4){this.gardenBird(.61);this.tone(1468,.023,3.3,t+.76,this.breeze,.11)}
  }
  purr(){
    for(let i=0;i<24;i++)this.tone(94+5*Math.sin(i*.3),.135,.082,this.c.currentTime+i*.045,this.out,.015,77,'triangle')
  }
  foot(i:number){
    const f=[275,137,188,156][i]*(.94+Math.random()*.12)
    this.tone(f,.165,[.12,.26,.18,.23][i],this.c.currentTime,this.out,.006,f*.61,'triangle')
    this.air([2100,650,940,1500][i],.21,.13,this.c.currentTime)
    if(i===0||i===3)this.air(2970,.125,.21,this.c.currentTime+.045)
  }
  private nightBeat(n:number,t:number){
    const [base,piano,zither,cello,end]=this.layers
    const root=[146.83,123.47,110,146.83][n>>2]
    if(n%4===0){
      for(const f of [root,root*1.5,root*2])this.tone(f,.089,6,t,base,.64)
      this.tone(root*.5,.13,6,t,cello,.5,root*.501,'triangle')
      this.tone(root,.058,6,t,cello,.6,root*.998,'triangle')
    }
    const f=[293.66,369.99,440,493.88,329.63,293.66,440,369.99,329.63,440,587.33,493.88,440,369.99,329.63,293.66][n]
    if(n%2===0)this.tone(f,.127,3.7,t,piano,.025)
    this.tone(f*2,.094,2,t+.18,zither,.006,f*2.006,'triangle')
    this.tone(f*4.01,.036,.64,t+.18,zither)
    if(n%4!==1)this.tone(f*1.002,.107,3.4,t+.46,end,.17)
  }
  private schedule(){
    this.ending?.tick()
    const now=this.c.currentTime
    if(this.next<now)this.next=now+.01
    const beat=60/(this.night?66:70)
    while(this.next<now+.25){
      const t=this.next, n=this.beat%16
      if(this.night){this.nightBeat(n,t);this.next+=beat;this.beat++;continue}
      const [pad,keys,pluck,flute,light]=this.layers
      const chord=[[146.83,220,369.99],[123.47,185,293.66],[98,146.83,246.94],[110,164.81,293.66]][n>>2]
      if(n%4===0){
        for(const f of chord){
          this.tone(f,.115,7,t,pad,.38,f,'triangle')
          this.tone(f*2.004,.045,6,t,pad,.72)
          this.tone(f*2,.048,5,t,light,.45)
        }
        this.air(520,.072,6,t,pad,.7)
      }
      const melody=[440,0,587,494,370,330,0,294,330,440,494,0,659,587,440,0][n]
      if(n%2===0)this.tone(chord[2]*2,.104,2.8,t,keys,.018)
      this.tone(chord[[0,2,1,2][n%4]]*2,.085,1.22,t+.08,pluck,.009)
      if(melody)this.tone(melody,.105,2.6,t,flute,.19,melody*1.002,'triangle')
      if(n%4===3)this.tone(chord[2]*4,.046,2.9,t+.38,light)
      this.next+=beat;this.beat++
    }
  }
  drop(){
    this.tone(530,.29,.32,this.c.currentTime,this.out,.006,1220)
    this.tone(920,.095,.5,this.c.currentTime+.074)
  }
  step(){
    const t=this.c.currentTime
    const f=[195,168,214,182][this.stride++%4]*(.96+Math.random()*.08)
    this.tone(f,.21,.145,t,this.out,.005,f*.57)
    this.air(f*8,.31,.105,t)
    this.air(720,.21,.135,t+.036)
  }
  wind(){
    const t=this.c.currentTime
    if(t-this.lastWind<.12)return
    this.lastWind=t
    this.air(1050+Math.random()*500,.29,.56,t,this.out,.09)
  }
  leaf(i:number){
    const f=[587.33,659.26,880][i]
    this.tone(f,.255,2.35)
    this.tone(f*2.01,.092,1.42,this.c.currentTime+.034)
    this.tone(f*3,.04,.86)
  }
  chirp(){
    const now=this.c.currentTime
    for(const [i,f] of [1318,1760,1479].entries())
      this.tone(f,.08,.26,now+i*.15,this.out,.024,f*1.32)
  }
  turn(){this.air(1450,.21,.32,this.c.currentTime,this.out,.065)}
  gift(){
    for(const [i,f] of [587.33,880,1174.66,1760].entries())
      this.tone(f,.135,2.35,this.c.currentTime+i*.105)
  }
  bell(){
    const t=this.c.currentTime
    this.air(1600,.24,.22,t)
    ;[1,2,2.39,3.01,4.13,5.43,6.8,9.2].forEach((ratio,i)=>{
      const f=146.83*ratio
      this.tone(f,.33/(1+i*.61),10-i,t)
      this.tone(f+1.25,.09/(1+i),9-i,t+.02)
    })
  }
}






