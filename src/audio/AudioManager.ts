import {SynthEngine} from './SynthEngine'
export class AudioManager {
  private ctx?:AudioContext
  private master?:GainNode
  engine?:SynthEngine
  private volume=.72; private muted=false
  unlock(){
    const Context=window.AudioContext||(window as unknown as Window & {webkitAudioContext:typeof AudioContext}).webkitAudioContext
    const c=this.ctx??=new Context()
    const ready=c.resume()
    if(!this.engine){
      const master=this.master=c.createGain()
      master.gain.value=this.muted?0:this.volume
      const limiter=c.createDynamicsCompressor()
      limiter.threshold.value=-12
      limiter.ratio.value=5
      master.connect(limiter).connect(c.destination)
      this.engine=new SynthEngine(c,master)
    }
    return ready
  }
  mute(value:boolean){
    this.muted=value
    if(this.master&&this.ctx)this.master.gain.setTargetAtTime(value?0:this.volume,this.ctx.currentTime,.018)
  }
}


