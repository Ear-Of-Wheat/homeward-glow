import type {Point} from './paths'

export interface WorkshopDrawing {
 sprite:(id:string,x:number,y:number,h:number,pivot?:number,rotation?:number)=>void
 text:(s:string,x:number,y:number,size?:number,color?:string)=>void
 halo:(x:number,y:number,r:number,strength?:number)=>void
 image:(id:string)=>HTMLImageElement|HTMLCanvasElement|undefined
}
const crops={
 window:{id:'bg_skylight_gallery_4d',rect:[.04,0,.88,.48]},
 water:{id:'bg_spring_pavilion_4c',rect:[.56,.36,.42,.40]},
 bloom:{id:'bg_conservatory_atrium_4b',rect:[.25,.40,.50,.45]},
} as const
export type PaintedMechanism=keyof typeof crops
export const waterTracks:Point[]=[[.463,.535],[.557,.490]]
export const pumpHandle:Point=[.715,.422]
export const chainX=.783
export const chainY=(progress:number)=>.508+progress*.205
export const dewHome:Point=[.28,.411]
export const canHome:Point=[.711,.405]
export const vineTargets:Point[]=[[.33,.34],[.49,.345],[.65,.33]]
const tau=2*Math.PI
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
function oval(c:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,color:string){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=color;c.fill()
}
function drop(c:CanvasRenderingContext2D,x:number,y:number,r:number,active:boolean){
 c.save();c.translate(x,y);c.scale(r,r)
 const fill=c.createLinearGradient(0,-1.4,0,1)
 fill.addColorStop(0,active?'#fffac8':'#ede0b9');fill.addColorStop(1,active?'#8fc6a5':'#c6a976')
 const silhouette=new Path2D('M0 -1.45 C.4 -.72 1.02 -.06 .86 .49 C.63 1.36 -.63 1.36 -.86 .49 C-1.02 -.06 -.4 -.72 0 -1.45Z')
 c.fillStyle=fill;c.fill(silhouette);c.strokeStyle=active?'#f8f6c6':'#98754b';c.lineWidth=.13;c.stroke(silhouette)
 c.strokeStyle=active?'#fffde4':'#fff5ce';c.lineWidth=.14;c.beginPath();c.moveTo(-.38,-.46);c.quadraticCurveTo(-.70,.1,-.52,.44);c.stroke();c.restore()
}
function ring(c:CanvasRenderingContext2D,x:number,y:number,r:number,alpha:number){
 c.save();c.globalAlpha=clamp(alpha);c.strokeStyle='#fff7bb';c.lineWidth=.0018
 c.beginPath();c.ellipse(x,y,r,r*.33,0,0,tau);c.stroke();c.restore()
}
export function parchment(c:CanvasRenderingContext2D,kind:PaintedMechanism,draw:WorkshopDrawing){
 const paper=c.createLinearGradient(.112,.12,.85,.876)
 paper.addColorStop(0,'#fff3cf');paper.addColorStop(.55,'#ead4a5');paper.addColorStop(1,'#ccaa72')
 c.fillStyle=paper;c.fillRect(.11,.11,.78,.78)
 c.fillStyle='#98724124'
 for(let i=0;i<1100;i++)c.fillRect(.12+(.618*i%1)*.76,.125+(.397*i%1)*.747,.0011,.00065)
 c.strokeStyle='#99734f';c.lineWidth=.0017
 c.beginPath();c.roundRect(.123,.132,.754,.731,.043);c.stroke()
 c.save();c.beginPath();c.roundRect(.139,.231,.722,.523,.018);c.clip()
 const crop=crops[kind],image=draw.image(crop.id)
 if(image){
   const [a,b,w,h]=crop.rect
   c.drawImage(image,a*image.width,b*image.height,w*image.width,h*image.height,.139,.231,.722,.523)
 }
 const shade=c.createLinearGradient(0,.231,0,.754)
 shade.addColorStop(0,'#fff3cf22');shade.addColorStop(.67,'#ffdfa50b');shade.addColorStop(1,'#6c472d35')
 c.fillStyle=shade;c.fillRect(.139,.231,.722,.523);c.restore()
 c.strokeStyle='#876944';c.lineWidth=.0022
 c.beginPath();c.roundRect(.139,.231,.722,.523,.018);c.stroke()
}
function beam(c:CanvasRenderingContext2D,power:number,rainbow=false){
 c.save();c.beginPath();c.roundRect(.139,.231,.722,.523,.018);c.clip();c.globalAlpha=power
 const glow=c.createLinearGradient(.75,.24,.42,.75)
 glow.addColorStop(0,'#fff9dcab');glow.addColorStop(.66,'#ffe4a561');glow.addColorStop(1,'#fff1ad03')
 c.fillStyle=glow;c.fill(new Path2D('M.64 .231H.81L.52 .754H.24Z'))
 if(rainbow){
   const colors=['#f4a79d52','#ffcf8f66','#ffed9f66','#cde8aa55','#a6dacf44','#cfbae744']
   colors.forEach((color,i)=>{
     c.save();c.translate(i*.012,0);c.fillStyle=color;c.fill(new Path2D('M.64 .231H.653L.352 .754H.326Z'));c.restore()
   })
 }
 c.restore()
}
export function paintedWindow(c:CanvasRenderingContext2D,t:number,draw:WorkshopDrawing,progress:number,cuts:Map<number,number>,pointer?:Point){
 const edge=.754-progress*.523
 c.save();c.beginPath();c.roundRect(.139,.231,.722,.523,.018);c.clip()
 if(edge>.231){
   const mist=c.createLinearGradient(0,.231,0,edge)
   mist.addColorStop(0,'#747d77a8');mist.addColorStop(.85,'#d2d8d1a2');mist.addColorStop(1,'#cccfc970')
   c.fillStyle=mist;c.fill(new Path2D('M.139 .231H.861V'+edge+' Q.55 '+(edge+.028)+' .139 '+edge+'Z'))
 }
 c.restore()
 beam(c,progress*.94)
 for(const [i,[x,y]] of vineTargets.entries()){
   const cut=cuts.get(i)
   if(cut===undefined){
     c.save();c.translate(x,y)
     const vine=new Path2D('M-.036 -.11 C.065 -.066 -.076 -.039 .005 -.004 S-.041 .077 -.009 .137')
     c.strokeStyle='#61452d';c.lineWidth=.011;c.stroke(vine)
     c.strokeStyle='#b69a65';c.lineWidth=.003;c.stroke(vine)
     for(let j=0;j<7;j++){
       const side=j%2?1:-1
       c.save();c.translate(Math.sin(j*1.7)*.024,-.087+j*.032);c.rotate(side*.68)
       c.fillStyle=j%2?'#91764c':'#a88b54'
       c.fill(new Path2D('M0 0 Q-.026 -.01 -.013 -.041 Q.009 -.029 0 0Z'))
       c.restore()
     }
     c.restore()
     draw.halo(x,y,.031,.48)
   }else if(t-cut<1.12)for(let j=0;j<5;j++){
     const p=clamp((t-cut+j*.048)/1.12)
     c.save();c.globalAlpha=1-p;c.translate(x+Math.sin(j*3+p*6)*.039,y+p*.25);c.rotate(j+p*4)
     oval(c,0,0,.012,.006,'#aa8455');c.restore()
   }
 }
 if(cuts.size<3){
   draw.sprite('obj_shears',pointer?pointer[0]+.044:.25,pointer?pointer[1]+.071:.675,.121,.5,-.28)
 }else{
   const end=chainY(progress)
   for(let y=.399;y<end-.012;y+=.014){
     c.beginPath();c.ellipse(chainX,y,.006,.009,0,0,tau)
     c.strokeStyle='#6d4b27';c.lineWidth=.004;c.stroke()
     c.strokeStyle='#e9c487';c.lineWidth=.0017;c.stroke()
   }
   draw.halo(chainX,end,.056,.75+.16*Math.sin(t*3))
   oval(c,chainX,end,.018,.014,'#a87542');oval(c,chainX,end-.002,.011,.006,'#f6da9c')
 }
}
export function paintedWater(c:CanvasRenderingContext2D,t:number,draw:WorkshopDrawing,bamboo:boolean[],pumps:number,crank:number,splashAt:number){
 const outlet:Point=[.416,.565]
 const canAt:Point=[.354,.627]
 for(const [i,[x,y]] of waterTracks.entries()){
   c.save();c.translate(x,y)
   const slant=-.44+(bamboo[i]?0:i?.65:-.60)
   c.rotate(slant)
   const oak=c.createLinearGradient(0,-.022,0,.022)
   oak.addColorStop(0,'#e8c590');oak.addColorStop(.29,'#ae834f');oak.addColorStop(.64,'#866440');oak.addColorStop(1,'#cfab77')
   c.fillStyle=oak;c.strokeStyle='#755536';c.lineWidth=.0027
   c.beginPath();c.roundRect(-.053,-.016,.106,.032,.008);c.fill();c.stroke()
   for(let j=0;j<6;j++){
     const v=-.012+j*.0046
     c.beginPath();c.moveTo(-.044,v);c.bezierCurveTo(-.018,v+.004,.018,v-.003,.044,v+.002)
     c.strokeStyle=j%2?'#eed2a093':'#74533280';c.lineWidth=.0015;c.stroke()
   }
   c.restore()
   if(!bamboo[i])draw.halo(x,y,.041,.40+.19*Math.sin(t*2.7+i))
 }
 draw.sprite('obj_watering_can',...canAt,.201)
 if(bamboo.every(Boolean)){
   const y=pumpHandle[1]+crank*.115
   draw.halo(pumpHandle[0],y,.048,.56+.22*Math.sin(t*3))
   c.save();c.globalAlpha=.73
   c.beginPath();c.moveTo(.659,.319);c.quadraticCurveTo(.687,.372,pumpHandle[0],y)
   c.strokeStyle='#85623c';c.lineWidth=.008;c.lineCap='round';c.stroke()
   c.strokeStyle='#e4bd83';c.lineWidth=.0035;c.stroke()
   c.restore()
 }
 const pulse=clamp(1-(t-splashAt)/.62)
 if(pulse>0){
   c.save();c.globalAlpha=pulse
   for(let i=0;i<6;i++){
     const x=outlet[0]-.010+i*.004
     c.beginPath();c.moveTo(x,outlet[1]);c.quadraticCurveTo(x-.011,.574+i*.004,.400+i*.004,.601)
     c.strokeStyle=i%2?'#f4ffede8':'#b4e4e9dc';c.lineWidth=.0016+(i%3)*.0008;c.stroke()
   }
   for(let i=0;i<21;i++){
     const p=(t*2.2+i*.17)%1,a=i*2.4
     const x=.41+Math.cos(a)*p*.079,y=.603-Math.sin(p*Math.PI)*(.025+i%5*.009)+p*.011
     oval(c,x,y,.0027,.0045,'#edfff4')
   }
   ring(c,.41,.600,.016+(1-pulse)*.041,.85)
   c.restore()
 }
 for(let i=0;i<4;i++)drop(c,.768,.561+i*.043,.012,i<pumps)
}
export function paintedBloom(c:CanvasRenderingContext2D,t:number,draw:WorkshopDrawing,dews:number[],water:number,growth:number,
 can:Point|undefined,tilt:number,pouring:boolean){
 beam(c,.92,true)
 const [potX,potY]=[.49,.733]
 const soilY=.619
 oval(c,potX,potY-.002,.056+.014*growth,.012,'#573a252b')
 if(growth<1){
   c.save();c.globalAlpha=1-growth
   draw.sprite('obj_sunflower_bud',potX,potY,.523*.56,.97)
   c.restore()
 }
 if(growth>0){
   draw.halo(.49,.473,.225,growth*.64)
   c.save();c.globalAlpha=growth
   draw.sprite('obj_sunflower_bloom',potX,potY,.32+.093*growth,.97)
   c.restore()
   for(let i=0;i<19;i++){
     const p=(growth+i/19)%1
     draw.halo(.49+Math.cos(i*2.4)*p*.189,.57-p*.29,.010,.75*Math.sin(Math.PI*p))
   }
 }
 if(water>0&&growth<1){
   oval(c,potX,soilY,.046,.011,'rgba(108,72,42,'+(.33*water)+')')
   oval(c,potX+.012,soilY-.003,.032,.0035,'rgba(255,234,172,'+(.41*water)+')')
 }
 const falling=dews.some(at=>t-at<.52)
 if(dews.length<3||falling)draw.sprite('obj_dew_bottle',...dewHome,.187,.5,-.32)
 else if(growth<1){
   const position=can??canHome
   const h=.206
   draw.sprite('obj_watering_can',...position,h,.5,tilt)
   if(pouring){
     const img=draw.image('obj_watering_can')
     const width=h*(img?img.width/img.height:1.47)
     const dx=-.436*width,dy=-.317*h
     const sx=position[0]+dx*Math.cos(tilt)-dy*Math.sin(tilt),sy=position[1]+dx*Math.sin(tilt)+dy*Math.cos(tilt)
     for(let i=0;i<6;i++)for(let j=0;j<5;j++){
       const f=(t*(1.28+i*.035)+j/5+i*.071)%1
       const end=potX+(i-2.5)*.013
       const u=mix(sx+i*.003,end,f),v=mix(sy,soilY,f)-Math.sin(Math.PI*f)*(.068+i*.009)
       oval(c,u,v,.0022,.0045,'rgba(252,255,243,'+(.98-f*.31)+')')
       if(j%2===0)draw.halo(u,v,.007,.45*(1-f))
     }
     ring(c,potX,soilY,.012+(t*1.9%1)*.029,.5*(1-t*1.9%1))
   }
 }
 for(const stamp of dews){
   const age=t-stamp
   if(age<.48){
     const p=clamp(age/.48)
     const x=mix(.31,potX,p),y=mix(.501,soilY,p*p)
     draw.halo(x,y,.025,.75);drop(c,x,y,.008,true)
   }else if(age<.94)ring(c,potX,soilY,.008+(age-.48)*.075,1-(age-.48)/.46)
 }
 for(let i=0;i<3;i++)drop(c,.45+i*.05,.784,.011,i<dews.length)
}
