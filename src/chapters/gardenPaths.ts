import {clearAcross, inside, visibilityRoute, type Point} from './paths'

export const gardenBackgrounds = [
 'bg_conservatory_porch_4a', 'bg_conservatory_atrium_4b', 'bg_spring_pavilion_4c',
 'bg_skylight_gallery_4d', 'bg_herbarium_study_4e',
]
export const gardenNames = ['青苔花房外廊','玻璃花房中庭','泉水育苗水榭','二层天窗光廊','干花调香标本室']
export const gardenDepth = [[.72,.72,1.05],[.67,.70,1.04],[.61,.68,1.04],[.60,.65,1.03],[.69,.72,1.04]]
const floors:Point[][] = [
 [[.06,.97],[.68,.97],[.71,.78],[.80,.72],[.48,.72],[.37,.78],[.14,.85]],
 [[.08,.97],[.94,.97],[.91,.74],[.84,.68],[.62,.69],[.62,.78],[.37,.78],[.37,.70],[.14,.75]],
 [[.05,.97],[.78,.97],[.76,.86],[.44,.81],[.35,.68],[.44,.61],[.08,.61]],
 [[.22,.96],[.94,.96],[.94,.72],[.90,.63],[.86,.63],[.86,.78],[.80,.86],[.32,.86],[.24,.91]],
 [[.06,.97],[.94,.97],[.94,.74],[.76,.71],[.60,.71],[.60,.84],[.18,.84],[.06,.78]],
]
const obstacles = [null,[.66,.81,.08,.055],null,[.84,.86,.06,.04],null]
const lerp=(a:Point,b:Point,t:number):Point=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function outside(room:number,a:Point,b:Point){
 const obstacle=obstacles[room]
 if(!obstacle)return true
 const [cx,cy,rx,ry]=obstacle
 const x=(a[0]-cx)/rx,y=(a[1]-cy)/ry,dx=(b[0]-a[0])/rx,dy=(b[1]-a[1])/ry
 const t=dx||dy?Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy))):0
 return Math.hypot(x+t*dx,y+t*dy)>=1
}
export function gardenFloor(room:number,p:Point){return inside(floors[room],p)&&outside(room,p,p)}
const rim=floors.map((floor,room)=>{
 const obstacle=obstacles[room]
 if(!obstacle)return floor
 const [x,y,rx,ry]=obstacle
 return [...floor,...Array.from({length:32},(_,i):Point=>{
   const a=i*Math.PI/16
   return [x+(rx+.003)*Math.cos(a),y+(ry+.003)*Math.sin(a)]
 }).filter(p=>gardenFloor(room,p))]
})
export function gardenRoute(room:number,a:Point,b:Point){
 if(!gardenFloor(room,a)||!gardenFloor(room,b))return []
 return visibilityRoute(rim[room],a,b,(u,v)=>{
   if(!outside(room,u,v))return false
   const count=Math.ceil(distance(u,v)/.015)
   for(let i=1;i<count;i++)if(!gardenFloor(room,lerp(u,v,i/count)))return false
   return clearAcross([floors[room]],u,v)
 })
}
const fronts:[number,number,string][]=[
 [0,.88,'M684 998 Q672 938 687 890 Q711 839 763 820 L782 778 L802 774 L809 810 L847 795 L853 770 L902 766 L905 818 L950 785 L1024 771 V1024 H692 Z'],
 [1,.77,'M390 669 L588 638 L631 652 L632 673 L615 678 L614 767 H602 V680 L431 706 L428 786 H414 V705 L392 697 Z'],
 [1,.84,'M0 578 L98 582 L105 828 L0 852 Z M927 568 L1024 546 V831 L921 819 Z'],
 [2,.89,'M747 816 Q766 802 781 804 L793 780 L804 789 L819 798 L830 777 L842 794 L857 792 L865 814 Q876 834 864 846 L855 914 Q825 929 796 911 L783 851Z'],
 [3,.93,'M0 701 L111 703 L114 723 L105 732 L105 945 L83 966 L74 953 L76 729 L0 731 Z M0 775 L188 735 L193 753 L0 798 Z'],
 [4,.84,'M172 662 L601 611 L612 629 L607 652 L596 653 V790 L580 799 L574 655 L342 682 L336 853 L319 858 L305 685 L205 696 L199 814 L183 819 L174 694 Z'],
]
const silhouettes=fronts.map(([room,y,outline])=>({room,y,clip:new Path2D(outline)}))
export function gardenFront(c:CanvasRenderingContext2D,room:number,y:number,image:CanvasImageSource){
 for(const obj of silhouettes){
   if(obj.room!==room||y>=obj.y)continue
   c.save()
   if(room===1&&obj.y===.77){
     c.beginPath();c.rect(.37,.61,.61-.37,.77-.61);c.clip()
   }
   c.scale(1/1024,1/1024);c.clip(obj.clip);c.drawImage(image,0,0,1024,1024);c.restore()
 }
}
