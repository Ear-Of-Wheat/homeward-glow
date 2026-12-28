import {canHome,chainX,chainY,dewHome,paintedBloom,paintedWater,paintedWindow,parchment,pumpHandle,vineTargets,waterTracks,type PaintedMechanism,type WorkshopDrawing} from './gardenWorkshopArt'
import type {Point} from './paths'
import type {SynthEngine} from '../audio/SynthEngine'

export type GardenMechanism='window'|'water'|'mortar'|'prism'|'bloom'
const names={window:'打开天窗',water:'接取清泉',mortar:'研磨春日花露',prism:'双棱镜引光',bloom:'唤醒向日葵'}
const targetAngles=[.74,-.61]
const dials:Point[]=[[.35,.45],[.65,.51]]
const tau=2*Math.PI
const limit=(x:number)=>Math.max(0,Math.min(1,x))
const angle=(a:Point,b:Point)=>Math.atan2(a[1]-b[1],a[0]-b[0])
const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const delta=(a:number,b:number)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
export class GardenWorkshop {
 readonly kind:GardenMechanism
 private cuts=new Map<number,number>()
 private bamboo=[false,false]
 private pumps=0
 private rotations=0
 private mirrors=[-.38,.63]
 private aligned=[false,false]
 private dewTimes:number[]=[]
 private water=0
 private pullProgress=0
 private pullAtGrab=0
 private autoPullAt=-1
 private wateringTilt=-.32
 private crank=0
 private pointer:Point|undefined
 private start:Point=[0,0]
 private selected=-1
 private leverEnd=.38
 private pumpReady=true
 private stepAngle=0
 private lastSound=0
 private complete=-1
 private resolved=false
 private readonly finish:()=>void
 private readonly sound:()=>SynthEngine|undefined
 constructor(kind:GardenMechanism,sound:()=>SynthEngine|undefined,finish:()=>void){
   this.kind=kind;this.sound=sound;this.finish=finish
 }
 get hint(){
   return {
    window:this.cuts.size<3?'轻划或点断三根枯藤':'按住黄铜拉链向下拖',
    water:this.bamboo.every(Boolean)?'上下拉动压水杆四次':'轻点两段竹槽，让它们连成一线',
    mortar:'按住木研杵，绕研钵画三圈',
    prism:'旋转两块棱镜，对准发光刻线',
    bloom:this.dewTimes.length<3?'轻点滴管瓶，滴入三滴花露':'按住铜壶，左右轻晃浇水',
   }[this.kind]
 }
 private done(t:number){if(this.complete<0){this.complete=t;this.sound()?.gift()}}
 private cut(p:Point,t:number){
   const i=vineTargets.findIndex(([x,y])=>Math.abs(p[0]-x)<.037&&Math.abs(p[1]-y)<.14)
   if(i>=0&&!this.cuts.has(i)){this.cuts.set(i,t);this.sound()?.snip()}
 }
 down(p:Point,t:number){
   if(this.complete>=0)return
   this.pointer=this.start=p;this.selected=-1
   switch(this.kind){
     case 'window':
       if(this.cuts.size<3)this.cut(p,t)
              else if(this.autoPullAt<0&&Math.abs(p[0]-chainX)<.075&&p[1]>.39&&p[1]<chainY(this.pullProgress)+.069){
         this.selected=0;this.pullAtGrab=this.pullProgress
       }
       break
     case 'water':
       if(!this.bamboo.every(Boolean)){
         const i=waterTracks.findIndex(pos=>distance(p,pos)<.068)
         if(i>=0&&!this.bamboo[i]){this.bamboo[i]=true;this.sound()?.cog()}
              }else if(Math.abs(p[0]-pumpHandle[0])<.115&&p[1]>.32&&p[1]<.69){
         this.selected=0;this.leverEnd=Math.min(p[1],pumpHandle[1]);this.pumpReady=true
       }
       break
     case 'mortar':
       if(distance(p,[.5,.51])<.27){this.selected=0;this.stepAngle=angle(p,[.5,.51])}
       break
     case 'prism':{
       const i=dials.findIndex(pos=>distance(p,pos)<.145)
       if(i>=0&&!this.aligned[i]){this.selected=i;this.stepAngle=angle(p,dials[i])}
       break
     }
     case 'bloom':
              if(this.dewTimes.length<3&&distance(p,dewHome)<.125){
         this.dewTimes.push(t);this.sound()?.glass(this.dewTimes.length-1)
       }
       else if(this.dewTimes.length===3&&t-this.dewTimes[2]>=.48&&distance(p,canHome)<.156){this.selected=0;this.wateringTilt=-.30}
       break
   }
 }
 move(p:Point,t:number){
   const prev=this.pointer
   if(!prev||this.complete>=0)return
   this.pointer=p
   if(this.kind==='window'){
     if(this.cuts.size<3){
       const n=Math.max(1,Math.ceil(distance(p,prev)/.02))
       for(let i=1;i<=n;i++)this.cut([prev[0]+(p[0]-prev[0])*i/n,prev[1]+(p[1]-prev[1])*i/n],t)
     }else if(this.selected===0&&this.autoPullAt<0){
       this.pullProgress=Math.max(this.pullProgress,limit(this.pullAtGrab+(p[1]-this.start[1])/.22))
       if(this.pullProgress>=.75){
         this.pullAtGrab=this.pullProgress;this.autoPullAt=t;this.selected=-1;this.sound()?.cog()
       }
     }
   }
   if(this.selected<0)return
   if(this.kind==='water'){
     this.crank=limit((p[1]-.36)/.23)
     const difference=p[1]-this.leverEnd
     if(this.pumpReady&&difference>.145&&this.pumps<4){
       this.pumps++;this.pumpReady=false;this.lastSound=t;this.sound()?.splash()
       if(this.pumps===4)this.done(t)
     }
     if(difference<.07)this.pumpReady=true
   }
   if(this.kind==='mortar'){
     const r=distance(p,[.5,.51]),a=angle(p,[.5,.51]),d=delta(a,this.stepAngle)
     this.stepAngle=a
     if(r>.055&&r<.31&&Math.abs(d)<1.2){
       this.rotations+=d
       if(t-this.lastSound>.22){this.sound()?.rustle();this.lastSound=t}
       if(Math.abs(this.rotations)>=3*tau)this.done(t)
     }
   }
   if(this.kind==='prism'){
     const i=this.selected,a=angle(p,dials[i]),d=delta(a,this.stepAngle)
     this.stepAngle=a
     if(distance(p,dials[i])>.045&&Math.abs(d)<1.2)this.mirrors[i]+=d
     if(Math.abs(delta(this.mirrors[i],targetAngles[i]))<=Math.PI/15){
       this.mirrors[i]=targetAngles[i];this.aligned[i]=true;this.selected=-1;this.sound()?.glass(i+1)
       if(this.aligned.every(Boolean))this.done(t)
     }
   }
   if(this.kind==='bloom'){
     const travel=p[0]-prev[0]
     if(Math.abs(travel)>.001){
       this.wateringTilt=-.38+Math.max(-.24,Math.min(.15,travel*6))
       this.water=limit(this.water+Math.abs(travel)*1.5)
       if(t-this.lastSound>.2){this.sound()?.pour();this.lastSound=t}
       if(this.water===1)this.done(t)
     }
   }
 }
 up(){this.pointer=undefined;this.selected=-1}
 draw(c:CanvasRenderingContext2D,t:number,draw:WorkshopDrawing){
   const {halo,sprite,text}=draw
   if(this.autoPullAt>=0&&this.complete<0){
     const p=limit((t-this.autoPullAt)/.54)
     this.pullProgress=this.pullAtGrab+(1-this.pullAtGrab)*(1-(1-p)**3)
     if(p===1)this.done(t)
   }
   const painted=this.kind==='window'||this.kind==='water'||this.kind==='bloom'
   const line=(points:Point[],color:string,width:number)=>{
     c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()
   }

   c.save()
   c.beginPath();c.roundRect(.112,.12,.776,.756,.055);c.clip()
   if(painted)parchment(c,this.kind as PaintedMechanism,draw)
   else{
     const bg=c.createLinearGradient(0,.12,0,.88)
     bg.addColorStop(0,'#405b4f');bg.addColorStop(.58,'#304c41');bg.addColorStop(1,'#293b32')
     c.fillStyle=bg;c.fillRect(.1,.11,.80,.78)
   }
   text(names[this.kind],.5,.202,.046,painted?'#624522':undefined)
   switch(this.kind){
     case 'window':
       paintedWindow(c,t,draw,this.pullProgress,this.cuts,this.pointer)
       break
     case 'water':
       paintedWater(c,t,draw,this.bamboo,this.pumps,this.crank,this.lastSound)
       break
     case 'mortar':{
       const p=limit(Math.abs(this.rotations)/(3*tau))
       sprite('obj_mortar',.5,.51,.31)
       halo(.5,.52,.163,.75*p)
       for(let i=0;i<3;i++)sprite(['obj_herb_mint','obj_herb_chamomile','obj_herb_pine'][i],.28+i*.22,.3,.091)
       const grip=this.pointer&&this.selected===0?this.pointer:[.62,.46]
       line([[.5,.55],grip as Point],'#c29b6b',.023)
       text(Math.min(3,Math.floor(Math.abs(this.rotations)/tau))+' / 3 圈',.5,.724)
       if(this.complete>=0)sprite('obj_dew_bottle',.75,.63,.18)
       break
     }
     case 'prism':{
       const first=dials[0],second=dials[1],flower:Point=[.51,.73]
       const aimed=(i:number,end:Point):Point=>[
         end[0]+Math.sin(delta(this.mirrors[i],targetAngles[i]))*.23,
         end[1]+Math.sin(delta(this.mirrors[i],targetAngles[i]))*.14,
       ]
       line([[.22,.25],first,aimed(0,second)],'#fff0af',.013)
       if(this.aligned[0])for(let i=0;i<5;i++){
         const aim=aimed(1,flower)
         line([[second[0],second[1]+i*.003],[aim[0]+i*.005-.01,aim[1]]],
           ['#ffd3a6','#ffe59f','#c7e8aa','#a8e2dc','#e4c2f5'][i],.008)
       }
       dials.forEach(([x,y],i)=>{
         c.strokeStyle='#b4d5b9';c.lineWidth=.004;c.beginPath();c.arc(x,y,.10,0,tau);c.stroke()
         const a=targetAngles[i]
         line([[x+.081*Math.cos(a),y+.081*Math.sin(a)],[x+.113*Math.cos(a),y+.113*Math.sin(a)]],'#ffe59d',.011)
         sprite('obj_prism',x,y,.13,.5,this.mirrors[i])
         line([[x,y],[x+.092*Math.cos(this.mirrors[i]),y+.092*Math.sin(this.mirrors[i])]],'#fff3cb',.005)
         if(this.aligned[i])halo(x,y,.082)
       })
       sprite('obj_sunflower_bud',...flower,.112)
       if(this.aligned.every(Boolean))halo(...flower,.17)
       break
     }
     case 'bloom':{
       const growth=this.complete<0?0:limit((t-this.complete)/1.2)
       const pouring=!!this.pointer&&this.selected===0&&t-this.lastSound<.30
       const can=this.pointer&&this.selected===0?
         [.26+.49*limit((this.pointer[0]-.26)/.49),.268+.164*limit((this.pointer[1]-.268)/.164)] as Point:undefined
       paintedBloom(c,t,draw,this.dewTimes,this.water,growth,can,can?this.wateringTilt:0,pouring)
       break
     }
   }
   text(this.complete>=0?'完成':this.hint,.5,this.kind==='bloom'?.834:.815,.031,painted?'#523a21':undefined)
   c.restore()
   text('×',.858,.174,.043,painted?'#644522':undefined)
   if(this.complete>=0&&!this.resolved&&t-this.complete>(this.kind==='bloom'?1.42:.65)){
     this.resolved=true;this.finish()
   }
 }
}
