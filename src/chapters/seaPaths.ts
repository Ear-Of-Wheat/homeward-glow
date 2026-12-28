import {inside,shortest,clearAcross,visibilityRoute,type Point} from './paths'
const junction:Point=[.62,.63]
const stepsFoot:Point=[.78,.60]
const stepsMiddle:Point=[.83,.52]
const zones:Point[][][]=[
 [
  [[.13,.96],[.636,.96],[.648,.893],[.72,.834],[.748,.792],[.769,.752],[.794,.683],[.561,.691],[.486,.747],[.42,.781],[.344,.816],[.258,.863]],
  [[.295,.537],[.35,.514],[.408,.496],[.45,.501],[.408,.524],[.383,.552],[.442,.573],[.53,.586],[.65,.604],[.721,.611],[.761,.647],[.791,.676],[.792,.707],[.555,.71],[.537,.664],[.445,.626],[.357,.593],[.309,.57]],
  // The stone landing links the causeway to the first tread.
  [[.62,.625],[.72,.608],stepsFoot,[.85,.60],[.824,.638],[.778,.661],[.71,.65]],
  [[.72,.61],[.85,.60],[.90,.45],[.82,.44]]
 ],
 [[[.08,.88],[.24,.75],[.26,.79],[.56,.79],[.56,.651],[.707,.651],[.736,.70],[.78,.78],[.92,.85],[.94,.96],[.06,.96]]],
 [[[.18,.95],[.92,.95],[.91,.75],[.78,.70],[.65,.72],[.65,.86],[.35,.86],[.33,.74],[.26,.78],[.28,.90]]]
]
export const sealFeet:Point=[.63,.72]
const sealRadius:Point=[.085,.06]
function sealSpace(p:Point):Point{
 return [(p[0]-sealFeet[0])/sealRadius[0],(p[1]-sealFeet[1])/sealRadius[1]]
}
function sealClear(a:Point,b:Point){
 const [x,y]=sealSpace(a),[u,v]=sealSpace(b)
 const dx=u-x,dy=v-y,length=dx*dx+dy*dy
 const t=length?Math.max(0,Math.min(1,-(x*dx+y*dy)/length)):0
 return Math.hypot(x+t*dx,y+t*dy)>=1
}
export function zone(room:number,p:Point){
 if(room===1&&!sealClear(p,p))return -1
 return zones[room].findIndex(poly=>inside(poly,p))
}
const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const lerp=(a:Point,b:Point,t:number):Point=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
type Visibility=(a:Point,b:Point)=>boolean
function roundCorners(start:Point,path:Point[],visible:Visibility){
 const result:Point[]=[]
 for(let i=0;i<path.length-1;i++){
   const a=path[i-1]??start,b=path[i],c=path[i+1]
   const radius=Math.min(.018,distance(a,b)*.35,distance(b,c)*.35)
   if(!radius){result.push(b);continue}
   const entry=lerp(b,a,radius/distance(a,b)),exit=lerp(b,c,radius/distance(b,c))
   const arc=Array.from({length:6},(_,j)=>lerp(lerp(entry,b,j/5),lerp(b,exit,j/5),j/5))
   if(arc.every((p,j)=>visible(arc[j-1]??(result.at(-1)??start),p)))result.push(...arc)
   else result.push(b)
 }
 if(path.length)result.push(path[path.length-1])
 return result
}
export function seaPath(room:number,start:Point,end:Point,doorway=false){
 if(zone(room,start)<0||zone(room,end)<0)return []
 if(room===2)return shortest(zones[room][0],start,end)
 if(room===1){
   const [floor]=zones[room]
   const rim:Point[]=Array.from({length:40},(_,i)=>{
     const angle=i*Math.PI/20
     return [sealFeet[0]+.088*Math.cos(angle),sealFeet[1]+.063*Math.sin(angle)]
   })
   const visible:Visibility=(a,b)=>sealClear(a,b)&&clearAcross([floor],a,b)
   return roundCorners(start,visibilityRoute([...floor,...rim.filter(p=>zone(1,p)>=0)],start,end,visible),visible)
 }
 const visible:Visibility=(a,b)=>{
   const segments=Math.ceil(distance(a,b)/.015)
   for(let i=1;i<segments;i++)if(zone(0,lerp(a,b,i/segments))<0)return false
   return clearAcross(zones[0],a,b)
 }
 if(!doorway&&visible(start,end))return [end]
 const vertices=zones[0].flat()
 const steps=zones[0][3]
 const stops:Point[]=doorway&&start[1]>stepsMiddle[1]
   ? inside(steps,start)?[stepsMiddle]:[stepsFoot,stepsMiddle]
   : []
 const approach=stops[0]??end
 if(!visible(start,approach)&&visible(start,junction)&&visible(junction,approach))stops.unshift(junction)
 const route:Point[]=[]
 let previous=start
 for(const stop of [...stops,end]){
   const leg=visibilityRoute(vertices,previous,stop,visible)
   if(!leg.length)return []
   route.push(...(doorway&&inside(steps,stop)?roundCorners(previous,leg,visible):leg))
   previous=stop
 }
 if(!doorway)return roundCorners(start,route,visible)
 const firstTread=route.indexOf(stepsFoot)
 if(firstTread<0)return route
 return [...roundCorners(start,route.slice(0,firstTread+1),visible),...route.slice(firstTread+1)]
}
const masks:[number,number,Point[]][]=[
 [0,.94,[[.64,.87],[.70,.87],[.70,.99],[.64,.99]]],
 [0,.76,[[.44,.69],[.49,.69],[.49,.78],[.44,.78]]],
 [0,.72,[[.75,.64],[.8,.64],[.8,.74],[.75,.74]]],
 [0,.63,[[.84,.53],[.93,.43],[.96,.47],[.89,.63],[.84,.61]]],
 [1,.78,[[.26,.57],[.56,.57],[.56,.79],[.26,.79]]],
 [1,.8,[[.79,.53],[.97,.53],[.97,.81],[.79,.81]]],
 [2,.88,[[0,.59],[.34,.59],[.34,.94],[0,.94]]],
 [2,.84,[[.36,.62],[.64,.62],[.64,.85],[.36,.85]]]
]
// Restrict each depth mask to the painted silhouettes within its bounding polygon.
const outlines=[
 'M661 1014L664 911Q683 888 700 910L710 1014Z',
 'M449 799L451 720Q463 707 480 720L478 799Z',
 'M767 759L771 663Q786 648 798 660L801 755Z',
 'M850 530Q882 505 918 431Q933 419 978 422L984 433L969 468Q933 525 902 550L897 605L867 613L851 599Z',
 'M269 642L379 586L473 591L554 575L560 622L529 641L563 767H545L533 718L520 798H504L502 726L478 791H465L474 675L493 654L416 680V805H381V681L310 653V775H282V647Z',
 'M798 526Q1060 359 873 648L865 635Q1024 422 797 549Z M816 630Q899 562 995 427L995 466Q937 594 878 639V815H862V658Z M816 722L982 670V692L841 747Z',
 'M0 696Q123 600 348 619V637Q189 615 0 719Z M0 683Q7 750 260 675L261 692Q3 766 0 701Z M70 721H85V958H70Z M153 707H171V935H153Z M225 690H241V905H225Z M297 629H311V870H297Z',
 'M385 635Q512 661 639 635L627 828Q508 894 395 827Z'
]
export function oceanFront(c:CanvasRenderingContext2D,room:number,y:number,img:CanvasImageSource){
 masks.forEach(([id,sort,points],i)=>{
   if(id!==room||y>=sort)return
   c.save();c.beginPath();points.forEach(([a,b])=>c.lineTo(a,b));c.closePath();c.clip()
   c.scale(1/1024,1/1024);c.clip(new Path2D(outlines[i]));c.drawImage(img,0,0,1024,1024);c.restore()
 })
}
