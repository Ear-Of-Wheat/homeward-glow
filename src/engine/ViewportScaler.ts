export class ViewportScaler {
  width=0
  size=0
  left=0
  limit=0
  constructor(public canvas:HTMLCanvasElement){this.resize()}
  resize(){
    const {clientWidth:w,clientHeight:h}=this.canvas
    this.width=w
    this.size=h
    this.left=(w-h)/2
    this.limit=Math.min(.2,Math.max(0,w/h/2-.058))
    this.canvas.width=Math.round(w*devicePixelRatio)
    this.canvas.height=Math.round(h*devicePixelRatio)
  }
  clamp(x:number){return Math.max(.5-this.limit,Math.min(.5+this.limit,x))}
  point(e:PointerEvent){return [(e.clientX-this.left)/this.size,e.clientY/this.size]}
}
