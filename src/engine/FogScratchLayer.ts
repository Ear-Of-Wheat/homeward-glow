const SIZE=160
type FogStyle='salt'|'clockDust'

export class FogScratchLayer {
  canvas=document.createElement('canvas')
  private c=this.canvas.getContext('2d',{willReadFrequently:true})!
  private total=0
  private prev?:number[]
  private brush?:HTMLCanvasElement
  constructor(private style:FogStyle='salt'){}
  private remaining(){
    const data=this.c.getImageData(0,0,SIZE,SIZE).data
    let sum=0
    for(let i=3;i<data.length;i+=4)sum+=data[i]
    return sum
  }
  reset(){
    this.canvas.width=this.canvas.height=SIZE
    this.c.fillStyle=this.style==='clockDust'?'rgba(232,226,213,.80)':'#f5f6f1'
    this.c.beginPath();this.c.arc(80,80,80,0,Math.PI*2);this.c.fill()
    if(this.style==='clockDust'){
      this.c.globalCompositeOperation='source-atop'
      for(let i=0;i<1100;i++){
        const x=(i*.618034%1)*SIZE,y=(i*.465571%1)*SIZE
        this.c.fillStyle=i%3?'#80735620':'#fff9e53b'
        this.c.fillRect(x,y,1+i%3*.61,.7+i%4*.27)
      }
      if(!this.brush){
        this.brush=document.createElement('canvas');this.brush.width=this.brush.height=64
        const c=this.brush.getContext('2d')!,ink=c.createRadialGradient(32,32,0,32,32,32)
        ink.addColorStop(0,'#000');ink.addColorStop(.52,'#000')
        ink.addColorStop(.78,'#0009');ink.addColorStop(1,'#0000')
        c.fillStyle=ink;c.fillRect(0,0,64,64)
      }
    }
    this.total=this.remaining()
    this.c.globalCompositeOperation='destination-out'
    this.c.lineCap='round';this.c.lineWidth=55;this.c.strokeStyle='black'
    this.end()
  }
  end(){this.prev=undefined}
  erase(dx:number,dy:number){
    const x=80+dx*80,y=80+dy*80
    const [a,b]=this.prev??[x,y]
    if(this.brush){
      const steps=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/6))
      for(let i=1;i<=steps;i++)this.c.drawImage(this.brush,a+(x-a)*i/steps-32,b+(y-b)*i/steps-32)
    }else{
      this.c.beginPath();this.c.moveTo(a,b);this.c.lineTo(x,y);this.c.stroke()
    }
    this.prev=[x,y]
    return 1-this.remaining()/this.total
  }
}
