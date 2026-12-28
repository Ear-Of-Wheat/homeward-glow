export type Point=[number,number]
export const bridge:Point[]=[[.43,.74],[.60,.67],[.76,.62]]
// The cut-out in the second polygon excludes the table and the stove.
export const floors:Point[][]=[
 [[.247,.92],[.218,.867],[.234,.83],[.287,.79],[.36,.761],[.402,.70],[.488,.653],[.594,.621],[.696,.606],[.762,.594],[.829,.557],[.903,.56],[.882,.604],[.79,.642],[.715,.657],[.64,.681],[.56,.726],[.507,.762],[.463,.782],[.405,.807],[.436,.845],[.493,.92]],
 [[.125,.891],[.23,.82],[.32,.801],[.397,.703],[.416,.69],[.416,.789],[.655,.789],[.655,.699],[.89,.699],[.899,.812],[.965,.854],[.965,.96],[.09,.96]],
 [[.046,.764],[.23,.782],[.55,.816],[.958,.853],[.958,.948],[.046,.948]]
]
const dist=(p:Point,q:Point)=>Math.hypot(p[0]-q[0],p[1]-q[1])
export function inside(poly:Point[],[x,y]:Point){
 let odd=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [a,b]=poly[j],[u,v]=poly[i]
   if(Math.abs((x-a)*(v-b)-(y-b)*(u-a))<1e-10&&(x-a)*(x-u)<=1e-10&&(y-b)*(y-v)<=1e-10)return true
   if((b>y)!==(v>y)&&x<a+(u-a)*(y-b)/(v-b))odd=!odd
 }
 return odd
}
export function valid(room:number,p:Point){return inside(floors[room],p)}
// Split at every boundary intersection, including concave corners.
export function clearAcross(polys:Point[][],p:Point,q:Point){
 const cuts=[0,1],dx=q[0]-p[0],dy=q[1]-p[1]
 for(const poly of polys)for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length]
   const u=b[0]-a[0],v=b[1]-a[1],det=dx*v-dy*u
   if(Math.abs(det)<1e-12)continue
   const x=a[0]-p[0],y=a[1]-p[1]
   const t=(x*v-y*u)/det,s=(x*dy-y*dx)/det
   if(t>0&&t<1&&s>=-1e-9&&s<=1+1e-9)cuts.push(t)
 }
 cuts.sort((a,b)=>a-b)
 for(let i=1;i<cuts.length;i++){
   const t=(cuts[i]+cuts[i-1])/2
   if(!polys.some(poly=>inside(poly,[p[0]+dx*t,p[1]+dy*t])))return false
 }
 return true
}
export function shortest(poly:Point[],start:Point,end:Point):Point[]{
 return visibilityRoute(poly,start,end,(a,b)=>clearAcross([poly],a,b))
}
export function visibilityRoute(vertices:Point[],start:Point,end:Point,visible:(a:Point,b:Point)=>boolean):Point[]{
 if(visible(start,end))return [end]
 const nodes=[start,end,...vertices],cost=nodes.map(()=>Infinity),prev=nodes.map(()=>-1)
 const seen=new Set<number>()
 cost[0]=0
 while(true){
   let i=-1
   for(let j=0;j<nodes.length;j++)if(!seen.has(j)&&cost[j]<(i<0?Infinity:cost[i]))i=j
   if(i<0)return []
   if(i===1)break
   seen.add(i)
   for(let j=1;j<nodes.length;j++){
     const sum=cost[i]+dist(nodes[i],nodes[j])
     if(!seen.has(j)&&sum<cost[j]&&visible(nodes[i],nodes[j])){cost[j]=sum;prev[j]=i}
   }
 }
 const result:Point[]=[]
 for(let i=1;i>0;i=prev[i])result.unshift(nodes[i])
 return result
}
export function route(room:number,start:Point,end:Point){
 if(!valid(room,start)||!valid(room,end))return []
 const stops=room?[]:start[0]<.52&&end[0]>.68?[...bridge]:start[0]>.68&&end[0]<.52?[...bridge].reverse():[]
 const path:Point[]=[]
 let p=start
 for(const q of [...stops,end]){
   if(dist(p,q)<1e-8)continue
   const leg=shortest(floors[room],p,q)
   if(!leg.length)return []
   path.push(...leg);p=q
 }
 return path
}

// Outlines are in the original 1024px illustrations. Leave gaps between rails and legs open.
const objects:[number,number,string][]=[
 [0,.76,'M549 802V650Q558 641 575 648V659Q693 578 816 605V593Q827 587 836 593V697L816 694V618Q688 595 575 675V710Q695 620 816 644V653Q691 632 575 728V794Z M701 615L720 611V722L702 728Z M635 682L652 669V719L635 726Z M765 652H780V685H765Z M575 785V770Q714 657 830 690V714Q710 687 575 798Z'],
 [0,.92,'M60 682Q105 682 119 649V641Q99 625 136 615Q163 624 153 641V651Q170 673 211 680L205 696L177 707V758L191 763V780L161 797L176 886L202 900V930L99 944L62 923L69 899L100 884L109 799L82 779V760L97 753V708L67 699Z'],
 [1,.77,'M435 716L486 703L486 698Q504 690 514 697L513 699L539 694L539 688Q555 681 566 688L564 696L629 707V720L616 724V764H600V728L559 741V753H543V744L529 748V791L516 795L508 791V747L468 737L464 774L454 777L445 773L449 733L435 729Z M601 749Q625 731 654 743Q667 750 657 764L651 792Q632 800 610 793Z'],
 [2,.79,'M96 333H144V771L153 778V790L120 798L87 792L90 777L96 770Z']
]
const masks=objects.map(([room,sortY,path])=>({room,sortY,path:new Path2D(path)}))
export function foreground(c:CanvasRenderingContext2D,room:number,y:number,bg:CanvasImageSource){
 for(const m of masks)if(m.room===room&&y<m.sortY){
   c.save();c.scale(1/1024,1/1024);c.clip(m.path);c.drawImage(bg,0,0,1024,1024);c.restore()
 }
}


