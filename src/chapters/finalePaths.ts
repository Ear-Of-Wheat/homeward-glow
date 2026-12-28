import {clearAcross,inside,visibilityRoute,type Point} from './paths'
export const finaleBackgrounds=['bg_wheat_ferry_5a','bg_firefly_path_5b','bg_windmill_hill_5c','bg_home_cottage_5d']
export const finaleRooms=['风起麦浪渡口','星下萤火麦径','山坡风车观星台','麦田尽头的暖灯小屋']
export const finaleDepth=[[.50,.62,1.04],[.50,.60,1.05],[.66,.68,1.05],[.64,.66,1.05]]
export const creatures=[
 {kind:'fox',p:[.79,.84] as Point,rx:.076,ry:.046,h:.16},
 {kind:'owl',p:[.78,.67] as Point,rx:.047,ry:.036,h:.11},
 null,
 {kind:'dog',p:[.47,.69] as Point,rx:.061,ry:.045,h:.13},
]
const floors:Point[][]=[
 [[.08,.96],[.64,.96],[.72,.78],[.81,.61],[.72,.52],[.62,.54],[.58,.65],[.34,.76],[.14,.85]],
 [[.20,.97],[.76,.97],[.75,.72],[.81,.59],[.69,.51],[.62,.53],[.64,.66],[.38,.74],[.24,.86]],
 [[.12,.97],[.84,.97],[.80,.81],[.60,.78],[.40,.74],[.33,.66],[.24,.67],[.29,.79],[.14,.86]],
 [[.18,.97],[.76,.97],[.74,.76],[.65,.65],[.52,.65],[.48,.75],[.28,.86]],
]
function avoids(room:number,a:Point,b:Point){
 const critter=creatures[room]
 if(!critter)return true
 const [cx,cy]=critter.p,{rx,ry}=critter
 const x=(a[0]-cx)/rx,y=(a[1]-cy)/ry,u=(b[0]-a[0])/rx,v=(b[1]-a[1])/ry
 const t=u||v?Math.max(0,Math.min(1,-(x*u+y*v)/(u*u+v*v))):0
 return Math.hypot(x+t*u,y+t*v)>=1
}
export function finaleFloor(room:number,p:Point){return inside(floors[room],p)&&avoids(room,p,p)}
export function finaleRoute(room:number,a:Point,b:Point){
 if(!finaleFloor(room,a)||!finaleFloor(room,b))return []
 const creature=creatures[room],vertices=[...floors[room]]
 if(creature)for(let i=0;i<32;i++){
   const phase=i*Math.PI/16
   const node:Point=[creature.p[0]+(creature.rx+.004)*Math.cos(phase),creature.p[1]+(creature.ry+.004)*Math.sin(phase)]
   if(finaleFloor(room,node))vertices.push(node)
 }
 return visibilityRoute(vertices,a,b,(p,q)=>avoids(room,p,q)&&clearAcross([floors[room]],p,q))
}
const masks=[
 [[.93,'M665 977L667 837Q675 817 698 819L711 830L701 974Z']],
 [[.88,'M113 907 L112 596 L126 586 L130 906Z M889 932L879 606L894 599L906 929Z M786 910L791 698L813 705L817 915Z M808 747L1024 780V799L808 769Z M808 808L1024 844V863L808 834Z']],
 [[.80,'M607 697L619 686L795 713L813 709L825 721L828 823L813 826L808 760L778 756L792 804L780 810L765 759L630 741L625 792L611 794L615 735L597 727Z']],
 [],
].map(room=>room.map(([sort,outline])=>({sort:Number(sort),path:new Path2D(String(outline))})))
export function finaleFront(c:CanvasRenderingContext2D,room:number,foot:number,image:CanvasImageSource){
 for(const mask of masks[room]){
   if(foot>=mask.sort)continue
   c.save();c.scale(1/1024,1/1024);c.clip(mask.path);c.drawImage(image,0,0,1024,1024);c.restore()
 }
}
