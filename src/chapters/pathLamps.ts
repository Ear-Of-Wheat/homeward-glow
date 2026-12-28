import type {Point} from './paths'

// Each glass chamber is traced in the original 1024px illustration.
const fixtures=[
 {center:[143,547],width:61,height:66,glass:'M115 522L169 520L159 568L125 573Z',halo:.100},
 {center:[419,515],width:36,height:41,glass:'M401 497L436 496L430 530L409 533Z',halo:.072},
 {center:[613,495],width:22,height:31,glass:'M602 484L623 484L620 507L607 508Z',halo:.052},
 {center:[895,550],width:64,height:68,glass:'M865 523L926 522L915 572L876 575Z',halo:.105},
].map(entry=>({...entry,mask:new Path2D(entry.glass),pos:entry.center.map(n=>n/1024) as Point}))
export const lamps=fixtures.map(fixture=>fixture.pos)

export function paintPathLamp(c:CanvasRenderingContext2D,i:number,lit:boolean,t:number,intensity:number,asset?:HTMLImageElement|HTMLCanvasElement){
 const {center:[x,y],pos:[a,b],width,height,mask,halo}=fixtures[i]
 c.save();c.scale(1/1024,1/1024);c.clip(mask)
 // The frame is already painted on the background. Replace only its glass.
 c.fillStyle=lit?'#422b1a':'#40382d70'
 c.fillRect(x-width,y-height,width*2,height*2)
 if(lit&&asset){
   c.drawImage(asset,.28*asset.width,.42*asset.height,.44*asset.width,.42*asset.height,
     x-width*.61,y-height*.59,width*1.22,height*1.18)
 }
 c.restore()
 c.save()
 c.globalCompositeOperation='screen'
 const radius=lit?halo:.014
 const glow=c.createRadialGradient(a,b,0,a,b,radius)
 glow.addColorStop(0,'#ffdc90');glow.addColorStop(.32,'#ffbf6b88');glow.addColorStop(1,'#ffb15500')
 c.fillStyle=glow;c.globalAlpha=lit?.58*intensity*(.92+.08*Math.sin(t*2+i)):.27+.22*Math.sin(t*2.2+i)
 c.fillRect(a-radius,b-radius,radius*2,radius*2)
 if(!lit){
   c.globalAlpha=.54+.17*Math.sin(t*2.2+i)
   c.strokeStyle='#f5d493';c.lineWidth=.0012;c.setLineDash([.002,.0035])
   c.beginPath();c.ellipse(a,b,.014,.012,0,0,Math.PI*2);c.stroke()
   c.setLineDash([])
   for(let j=0;j<2;j++){
     const orbit=t*.9+i+j*Math.PI
     c.fillStyle='#ffdaa3';c.beginPath()
     c.arc(a+Math.cos(orbit)*.023,b+Math.sin(orbit)*.017,.0018,0,Math.PI*2);c.fill()
   }
 }
 c.restore()
}
