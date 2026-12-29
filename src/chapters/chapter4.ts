import {paintSceneBackground} from '../engine/SceneAtmosphere'
import type {Point} from './paths'
import {gardenBackgrounds,gardenDepth,gardenFloor,gardenFront,gardenNames,gardenRoute} from './gardenPaths'
import {gardenNotes,gardenPoem,gardenTitle,gardenerWords} from './gardenText'
import {GardenWorkshop,type GardenMechanism} from './GardenWorkshop'
import type {AudioManager} from '../audio/AudioManager'
import {loadAssets} from '../engine/AssetLoader'
import {postcards} from '../ui/Postcard'

const assets=[...gardenBackgrounds,...'tortoise_idle tortoise_bloom critter_bird critter_fish critter_cat_nap critter_butterfly obj_sunflower_bud obj_sunflower_bloom obj_shears obj_watering_can obj_prism obj_mortar obj_dew_bottle obj_herb_mint obj_herb_chamomile obj_herb_pine obj_musicbox item_sunflower'.split(' ')]
const herbs=['obj_herb_mint','obj_herb_chamomile','obj_herb_pine']
const mint:Point=[.41,.72]
const turtleFeet:Point=[.66,.81]
const pond=new Path2D('M.43 .65L.61 .62L.87 .65L.93 .70L.83 .73L.58 .72L.44 .68Z')
const key='maisui.garden.route.v1'
const fresh=()=>({room:0,shears:false,can:false,herbs:0,window:false,water:false,mortar:false,prism:false,bloom:false})
type Art=Awaited<ReturnType<typeof loadAssets>>
type Action='walk'|'nod'|'look'|'jump'|'light'
type Target={p:Point,stand:Point,action:Action,run:()=>void,radius?:number}
const exits:{p:Point,stand:Point,room:number}[][]=[
 [{p:[.67,.73],stand:[.67,.75],room:1}],
 [{p:[.5,.95],stand:[.50,.94],room:0},{p:[.20,.74],stand:[.2,.79],room:4},
  {p:[.85,.68],stand:[.85,.72],room:2},{p:[.69,.69],stand:[.69,.702],room:3}],
 [{p:[.13,.62],stand:[.13,.645],room:1}],
 [{p:[.23,.87],stand:[.255,.914],room:1}],
 [{p:[.85,.72],stand:[.85,.77],room:1}],
]
const spawns:Point[]=[[.49,.91],[.50,.92],[.19,.696],[.28,.925],[.84,.83]]
const fromWing:Record<number,Point>={2:[.84,.75],3:[.74,.727],4:[.23,.805]}
const noteRooms=[0,1,2,4]
const now=()=>performance.now()/1000
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
const tau=Math.PI*2

export function gardenPollen(c:CanvasRenderingContext2D,w:number,h:number,t:number,warm=false){
 c.save()
 const shade=c.createRadialGradient(w*.72,h*.22,0,w*.72,h*.22,w*.63)
 shade.addColorStop(0,warm?'#fff0b34a':'#ebf9ca31');shade.addColorStop(1,'#e8f7c000')
 c.fillStyle=shade;c.fillRect(0,0,w,h)
 for(let i=0;i<42;i++){
   const p=(i*.618+t*.016)%1,y=(i*.389+t*(.012+i%5*.001))%1
   const glow=.15+.69*Math.sin(t*.8+i)**2
   c.fillStyle=warm?'rgba(255,226,135,'+glow+')':'rgba(224,245,167,'+glow+')'
   const x=w*p,r=.0013*w+.0014*w*(i%3)
   c.beginPath();c.ellipse(x,h*y,r,r*.65,0,0,tau);c.fill()
   if(i%11===0){
     c.fillStyle='#fff8ce8e'
     c.fillRect(x-r*3,h*y,r*6,r*.5);c.fillRect(x,h*y-r*2,r*.5,r*4)
   }
 }
 c.restore()
}
export function conservatory(base:Art,audio:AudioManager,notify:(message:string)=>void,nextChapter:()=>void){
 const art={...base},ready=loadAssets(assets,'chapter4').then(images=>Object.assign(art,images))
 const postcard=postcards(art,()=>audio.engine?.turn(),notify,{chapter:4,next:{label:'去麦田',go:nextChapter}})
 const canvas=document.createElement('canvas');canvas.id='garden';canvas.hidden=true
 const c=canvas.getContext('2d')!
 const rack=document.createElement('div');rack.id='gardenTools';rack.hidden=true
 const label=document.querySelector<HTMLElement>('#place')!
 const caption=document.querySelector<HTMLElement>('#whisper')!
 const book=document.querySelector<HTMLDialogElement>('#memories')!
 document.body.append(canvas,rack)
 let active=false,state=fresh(),notes=0
 let x=.49,y=.91,face=1,phase=0,size=1,left=0,top=0
 let path:Point[]=[],target:Target|undefined,arrived=-1,acted=false
 let workshop:GardenWorkshop|undefined,pointer=-1,transition=-1,destination=0
 let last=0,hintAt=-20,hint:Point=[.67,.73],sayUntil=0,sunAt=-25
 let reaction='',reactionAt=-25,origin:Point=[0,0]
 let flight='',flightAt=-25,rewardAt=-25
 let lastBird=-25
 try{notes=Number(localStorage.getItem(key+'.notes'))||0}catch{}
 function save(){
   try{localStorage.setItem(key,JSON.stringify(state))}catch{}
   canvas.dataset.room=String(state.room)
   canvas.dataset.progress=[+state.shears,state.herbs,+state.can,+state.window,+state.water,+state.mortar,+state.prism,+state.bloom].join(':')
   label.textContent='四　·　'+gardenNames[state.room]
   rack.replaceChildren()
   const items:[string,string][]=[]
   if(state.shears)items.push(['obj_shears','铜园艺剪'])
   for(const [i,id] of herbs.entries())if(state.herbs&(1<<i))items.push([id,['薄荷叶','洋甘菊','晨露松针'][i]])
   if(state.can)items.push(['obj_watering_can',state.water?'满水铜壶':'铜水壶'])
   if(state.mortar)items.push(['obj_dew_bottle','春日花露'])
   if(state.bloom)items.push(['item_sunflower','金色向日葵徽章'])
   for(const [id,name] of items){
     const img=document.createElement('img');img.src='./assets/chapter4/'+id+'.png';img.alt=name;img.title=name;rack.append(img)
   }
   rack.hidden=!items.length
 }
 function say(message:string,duration=3.5){caption.textContent=message;sayUntil=now()+duration}
 function memory(index:number){
   notes|=1<<index
   try{localStorage.setItem(key+'.notes',String(notes))}catch{}
   book.innerHTML='<img alt=""><small>花 房 手 记</small><h2></h2><p></p><button>合上</button>'
   book.querySelector('img')!.src='./assets/chapter4/'+gardenBackgrounds[noteRooms[index]]+'.png'
   const [title,content]=gardenNotes[index]
   book.querySelector('h2')!.textContent=title;book.querySelector('p')!.textContent=content
   book.querySelector('button')!.onclick=()=>{book.close();last=now()}
   book.showModal();audio.engine?.turn()
 }
 function album(link:(label:string,on:boolean,open:()=>void)=>void){
   link(gardenTitle,postcard.available(),()=>ready.then(postcard.open))
   book.insertAdjacentHTML('beforeend','<h3>花 房 手 记</h3>')
   gardenNotes.forEach(([title],i)=>link(notes&(1<<i)?title:'尚未拾得 · 0'+(i+1),!!(notes&(1<<i)),()=>memory(i)))
 }
 function enter(resume=false){
   postcard.cancel();state=fresh()
   if(resume)try{
     const stored=JSON.parse(localStorage.getItem(key)||'null')
     if(stored&&gardenNames[stored.room])state={...state,...stored}
   }catch{}
   active=true;canvas.hidden=false;document.body.classList.add('night','garden')
   ;[x,y]=spawns[state.room];face=1;phase=0
   path=[];target=undefined;workshop=undefined;pointer=-1;transition=-1;arrived=-1
   reaction=flight='';rewardAt=hintAt=-25;sunAt=state.prism?-25:now()
   last=lastBird=now();save();audio.engine?.preview(4);say(gardenPoem,4.3)
 }
 function leave(){
   active=false;canvas.hidden=true;rack.hidden=true;caption.textContent=label.textContent=''
   document.body.classList.remove('night','garden');workshop=undefined;pointer=-1;postcard.cancel()
 }
 function collect(id:string,p:Point,speak:string){
   flight=id;flightAt=now();origin=p;audio.engine?.gift();save();if(speak)say(speak,2.4)
 }
 function react(kind:string,p:Point){
   reaction=kind;reactionAt=now();origin=p
   const tone=audio.engine
   if(kind==='bird')tone?.gardenBird()
   if(kind==='fish'||kind==='pot')tone?.splash()
   if(kind==='cat')tone?.purr()
   if(kind==='butterfly'||kind==='windchime')tone?.glass(1)
   if(kind==='leaves'||kind==='mimosa')tone?.rustle()
   if(kind==='music')tone?.musicbox()
 }
 function change(room:number){transition=now();destination=room}
 function mechanism(kind:GardenMechanism,requirement:boolean,missing:string){
   if(!requirement){say(missing);return}
   if(state[kind]){say(kind==='bloom'?gardenerWords[2]:'已经准备好了。');return}
   workshop=new GardenWorkshop(kind,()=>audio.engine,()=>{
     state[kind]=true;workshop=undefined;last=now();save()
     switch(kind){
       case 'window':sunAt=now();say(gardenerWords[1],4.6);break
       case 'water':say('铜水壶里盛满了清泉。');break
       case 'mortar':collect('obj_dew_bottle',[.52,.6],'春日花露');break
       case 'prism':sunAt=now();say('阳光沿着彩虹，落到了中庭的桌面。');break
       case 'bloom':rewardAt=now();say(gardenerWords[2],4.8);postcard.finish(4200);break
     }
   })
 }
 function targets():Target[]{
   const list:Target[]=exits[state.room].map(({p,stand,room})=>({p,stand,action:'walk',run:()=>change(room),radius:.054}))
   const add=(p:Point,stand:Point,action:Action,run:()=>void,radius=.047)=>list.push({p,stand,action,run,radius})
   const item=(id:string,p:Point,stand:Point,message:string,activate:()=>void)=>add(p,stand,'jump',()=>{activate();collect(id,p,message)})
   const note=(i:number,p:Point,stand:Point)=>add(p,stand,'look',()=>memory(i))
   const creature=(name:string,p:Point,stand:Point,mode:Action='nod')=>add(p,stand,mode,()=>react(name,p),.065)
   switch(state.room){
     case 0:
       creature('bird',[.24,.595],[.326,.816],'look')
       if(!state.shears)item('obj_shears',[.22,.70],[.34,.806],'铜园艺剪',()=>state.shears=true)
       if(!(state.herbs&1))item(herbs[0],mint,[.451,.775],'薄荷叶',()=>state.herbs|=1)
       note(0,[.81,.50],[.733,.744])
       creature('windchime',[.13,.45],[.273,.857],'look')
       creature('pot',[.09,.82],[.175,.892])
       break
     case 1:
       add([.66,.72],[.53,.84],'nod',()=>say(gardenerWords[state.bloom?2:state.window?1:0],5),.10)
       add([.50,.62],[.487,.81],'light',()=>mechanism('bloom',state.water&&state.prism&&state.mortar,'向日葵需要清泉、春日花露和天窗引来的光。'),.064)
       note(1,[.35,.56],[.327,.773])
       break
     case 2:
       creature('fish',[.65,.68],[.416,.803])
       if(!state.can)item('obj_watering_can',[.38,.55],[.358,.658],'长颈铜水壶',()=>state.can=true)
       if(!(state.herbs&4))item(herbs[2],[.51,.56],[.38,.649],'晨露松针',()=>state.herbs|=4)
       add([.82,.52],[.58,.87],'nod',()=>mechanism('water',state.can,'先拿上木架旁的铜水壶。'),.081)
       note(2,[.45,.77],[.461,.857])
       creature('mimosa',[.82,.76],[.714,.912])
       break
     case 3:
       creature('cat',[.84,.81],[.77,.924])
       for(const p of [[.14,.22],[.82,.26]] as Point[])add(p,[.887,.756],'look',()=>mechanism('window',state.shears,'外廊长椅上有一把铜园艺剪。'),.077)
       for(const p of [[.38,.20],[.51,.26]] as Point[])add(p,[.548,.875],'look',()=>mechanism('prism',state.window,'先剪开枯藤，把天窗拉开。'),.068)
       break
     case 4:
       creature('butterfly',[.49,.545],[.49,.875],'look')
       add([.51,.63],[.53,.875],'nod',()=>mechanism('mortar',state.herbs===7,'花露需要薄荷叶、洋甘菊和晨露松针。'))
       creature('music',[.36,.62],[.389,.875])
       if(!(state.herbs&2))item(herbs[1],[.51,.28],[.55,.866],'洋甘菊',()=>state.herbs|=2)
       else creature('leaves',[.51,.28],[.55,.866],'look')
       creature('leaves',[.61,.275],[.62,.836],'look')
       note(3,[.29,.59],[.295,.875])
       break
   }
   return list
 }
 function signal(){
   last=hintAt=now()
   if(workshop){say(workshop.hint);return}
   const room=state.room
   const needs:{room:number,p:Point,message:string}[]=[
     ...(!state.shears?[{room:0,p:[.22,.70] as Point,message:'外廊长椅上有一把铜园艺剪。'}]:[]),
     ...(!state.window?[{room:3,p:[.82,.26] as Point,message:'去二层光廊剪开枯藤，拉开天窗。'}]:[]),
     ...(!state.prism?[{room:3,p:[.38,.20] as Point,message:'转动双棱镜，把阳光引向向日葵。'}]:[]),
     ...(!state.water?[{room:2,p:(state.can?[.82,.52]:[.38,.55]) as Point,message:state.can?'去水榭接一壶清泉。':'先取水榭木架旁的铜水壶。'}]:[]),
     ...([[0,...mint,'薄荷叶'],[4,.51,.28,'洋甘菊'],[2,.51,.56,'晨露松针']] as [number,number,number,string][]).flatMap(([r,a,b,name],i)=>state.herbs&(1<<i)?[]:[{room:r,p:[a,b] as Point,message:'找一找'+name+'。'}]),
     ...(!state.mortar?[{room:4,p:[.52,.60] as Point,message:'在标本室的研钵里磨出春日花露。'}]:[]),
     {room:1,p:[.50,.62],message:state.bloom?gardenerWords[2]:'回中庭唤醒向日葵。'},
   ]
   const next=needs.find(n=>n.room===room)||needs[0]
   hint=next.room===room?next.p:exits[room].find(e=>e.room===next.room)?.p||exits[room][0].p
   say(next.message)
 }
 function move(task:Target){
   const route=gardenRoute(state.room,[x,y],task.stand)
   if(!route.length)return
   path=route;target=task;arrived=-1;acted=false;last=now()
 }
 function update(t:number,dt:number,depth:number){
   if(book.open||workshop||transition>=0)return
   if(path.length){
     let travel=dt*.211*depth
     const before=phase
     while(travel>0&&path.length){
       const [a,b]=path[0],d=Math.hypot(a-x,b-y)
       if(Math.abs(a-x)>.003)face=Math.sign(a-x)
       const p=d?clamp(travel/d):1
       x=lerp(x,a,p);y=lerp(y,b,p);travel-=d
       if(p===1)path.shift()
     }
     phase+=dt/.18
     if(Math.floor(phase/2)!==Math.floor(before/2)){
       if(state.room===2)audio.engine?.foot(3)
       else if(state.room>=3)audio.engine?.foot(2)
       else if(state.room===1)audio.engine?.gardenBrickStep()
       else audio.engine?.step()
     }
   }else if(target){
     if(arrived<0){arrived=t;phase=0;if(Math.abs(target.p[0]-x)>.001)face=Math.sign(target.p[0]-x)}
     if(!acted&&t-arrived>(target.action==='walk'?0:.32)){acted=true;last=t;target.run()}
     if(acted&&t-arrived>.69)target=undefined
   }
 }
 function sprite(id:string,a:number,b:number,h:number,pivot=.5,rotation=0,direction=1,anchor=.5){
   const image=art[id];if(!image)return
   const width=h*image.width/image.height
   c.save();c.translate(a,b);c.rotate(rotation);c.scale(direction,1)
   c.drawImage(image,-anchor*width,-pivot*h,width,h);c.restore()
 }
 function text(value:string,a:number,b:number,font=.027,color?:string){
   c.save();c.translate(a,b);c.scale(.001,.001);c.font=font*1000+'px KaiTi,serif'
   c.textAlign='center';c.fillStyle=color||'#fff8db';c.shadowColor=color?'#ffedc9':'#21382b';c.shadowBlur=color?1.5:5;c.fillText(value,0,0);c.restore()
 }
 function halo(a:number,b:number,r:number,strength=.8){
   const light=c.createRadialGradient(a,b,0,a,b,r)
   light.addColorStop(0,'#fff9cb');light.addColorStop(.34,'#e9df8796');light.addColorStop(1,'#fffcb700')
   c.save();c.globalAlpha*=clamp(strength);c.fillStyle=light;c.fillRect(a-r,b-r,2*r,2*r);c.restore()
 }
 function oval(a:number,b:number,rx:number,ry:number,color:string){
   c.beginPath();c.ellipse(a,b,rx,ry,0,0,tau);c.fillStyle=color;c.fill()
 }
 function gardener(t:number){
   const h=.21+.003*Math.sin(t*1.7)
   const [a,b]=turtleFeet
   oval(a,b-.003,.057,.009,'#392e2349')
   sprite(state.bloom?'tortoise_bloom':'tortoise_idle',a,b,h,.95)
 }
 function cat(t:number){
   const pulse=reaction==='cat'?Math.max(0,1-(t-reactionAt)/2):0
   const image=art.critter_cat_nap,h=.13+.003*Math.sin(t*1.8)
   if(!image)return
   oval(.84,.86-4/size,h*image.width/image.height*.44,h*.13,'#392e2332')
   sprite('critter_cat_nap',.84,.86,h,.94,.025*Math.sin(t*5)*pulse)
 }
 function poolFish(t:number,age:number){
   const cycle=Math.floor(t/7),stroke=clamp((t%7)/5.5)
   const ease=stroke*stroke*(3-2*stroke)
   const a=ease*tau*(cycle%2?-1:1)
   const u=.68+.141*Math.sin(a),v=.674+.023*Math.sin(2*a)
   const turn=Math.atan2(.046*Math.cos(2*a),.141*Math.cos(a))+(cycle%2?Math.PI:0)+Math.PI*clamp((t%7-5.5)/1.5)
   const tail=.11*Math.sin(t*6)*Math.sin(Math.PI*stroke)+
     (reaction==='fish'&&age<1?.18*Math.sin(age*20):0)
   c.save();c.clip(pond);c.globalAlpha=.86
   sprite('critter_fish',u,v,.06,.5,turn-Math.PI/2+tail)
   c.strokeStyle='rgba(240,254,233,.31)';c.lineWidth=.0012
   for(let i=0;i<3;i++){
     const ripple=(t*.74+i/3)%1
     const rx=.005+.028*ripple
     c.globalAlpha=.34*(1-ripple)*Math.sin(Math.PI*stroke)
     c.beginPath();c.ellipse(u-Math.cos(turn)*(.018+ripple*.024),v-Math.sin(turn)*.012,rx,rx*.3,0,0,tau);c.stroke()
   }
   if(reaction==='fish'&&age<2){
     c.globalAlpha=.55*(1-age/2);c.strokeStyle='#f8f7be';c.beginPath()
     c.ellipse(u,v,.017+age*.042,.005+age*.014,0,0,tau);c.stroke()
   }
   c.restore()
 }
 function critters(t:number){
   const age=t-reactionAt
   if(state.room===0){
     const beat=t%4.7
     const idle=beat<.43?.011*Math.sin(Math.PI*beat/.43):0
     const reactionHop=reaction==='bird'&&age<1?.024*Math.abs(Math.sin(age*tau)):0
     const jump=Math.max(idle,reactionHop)
     oval(.24,.609,.019,.0035,'rgba(58,46,30,'+(.18-jump*4)+')')
     sprite('critter_bird',.24,.61-jump,.085,.96,.029*Math.sin(t*2))
   }
   if(state.room===2)poolFish(t,age)
   if(state.room===4){
     const progress=reaction==='butterfly'?clamp(age/3.3):0
     const sway=Math.sin(Math.PI*progress)
     const u=.49+.26*sway*Math.cos(progress*tau),v=.545-.29*sway+.008*Math.sin(t*4)
     c.save();c.translate(u,v);c.scale(.56+.44*Math.abs(Math.sin(t*16)),1)
     sprite('critter_butterfly',0,0,.07,.5,.15*Math.sin(t*4));c.restore()
     if(sway>0)for(let i=0;i<5;i++)halo(u-.024*i,v+.013*i,.018,.45)
   }
   if(age<3&&['bird','cat','leaves','windchime','pot','music'].includes(reaction)){
     const [u,v]=origin
     for(let i=0;i<12;i++){
       const p=clamp((age-i*.047)/2.5)
       if(p===0||p===1)continue
       const a=u+Math.sin(i*2.4+p*2)*p*.118,b=v+(reaction==='bird'||reaction==='leaves'?1:-1)*p*.12
       if(reaction==='cat')text('♥',a,b,.018*(1-p*.7))
       else halo(a,b,.017,1-p)
     }
   }
 }
 function scenery(t:number,renderTargets:Target[]){
   const r=state.room
   if(r===0){
     if(!state.shears)sprite('obj_shears',.22,.70,.064)
     if(!(state.herbs&1)){
       const [a,b]=mint
       const g=c.createRadialGradient(a,b,0,a,b,.084)
       g.addColorStop(0,'#eaffb2db');g.addColorStop(.35,'#bee97295');g.addColorStop(1,'#b5df6200')
       c.save();c.globalAlpha=.66+.22*Math.sin(t*2.6);c.fillStyle=g;c.fillRect(a-.084,b-.084,.168,.168);c.restore()
       sprite(herbs[0],a,b,.067*1.35)
       for(let i=0;i<4;i++){
         const p=(t*.31+i/4)%1
         oval(a+Math.sin(i*2.7+p*3)*.033,b-.013-p*.075,.003,.003,'rgba(223,255,165,'+(.8*Math.sin(p*Math.PI))+')')
       }
     }
   }else if(r===2){
     if(!state.can)sprite('obj_watering_can',.38,.55,.117)
     if(!(state.herbs&4))sprite(herbs[2],.51,.56,.073)
     if(reaction==='mimosa'&&t-reactionAt<4){
       const closed=Math.sin(Math.PI*clamp((t-reactionAt)/4))
       for(let i=0;i<7;i++){
         const tilt=(i-3)*.48*(1-closed*.8)
         c.save();c.translate(.821,.766);c.rotate(tilt)
         oval(0,-.026,.008,.024,'#769055d9');c.restore()
       }
     }
   }else if(r===3){
     for(const [a,b] of [[.38,.20],[.51,.26]]){
       sprite('obj_prism',a,b,.065,.25,.12*Math.sin(t*2+a))
       if(state.window)halo(a,b,.038)
     }
   }else{
     if(!(state.herbs&2))sprite(herbs[1],.51,.28,.095)
   }
   for(const e of exits[r]){
     halo(...e.p,.051,.6+.23*Math.sin(t*2))
     text(e.room===3?'⌃':e.room===0?'⌄':'›',e.p[0],e.p[1]+.014,.051)
   }
   for(const spot of renderTargets){
     if(spot.action==='walk')continue
     halo(spot.p[0],spot.p[1],.026,.32+.15*Math.sin(t*2+spot.p[0]*12))
   }
 }
 function tabletop(t:number){
   if(state.room===1){
     oval(.50,.62,.036,.006,'#32251828')
     sprite(state.bloom?'obj_sunflower_bloom':'obj_sunflower_bud',.50,.62,state.bloom?.27:.155,.96)
   }
   if(state.room===4){
     oval(.51,.63,.031,.006,'#32251830');oval(.36,.62,.024,.005,'#32251828')
     sprite('obj_mortar',.51,.63,.084,.95)
     const turn=reaction==='music'?.026*Math.sin(t*12)*clamp(1-(t-reactionAt)/3):0
     sprite('obj_musicbox',.36,.62,.084,.95,turn)
   }
 }
 function traveler(t:number,depth:number){
   const p=arrived<0||!target?0:Math.sin(Math.PI*clamp((t-arrived)/.69))**2
   const action=target?.action
   const look=action==='look'&&p>.05
   const walking=path.length&&phase%2>.5&&phase%2<1.5
   const pose=look?'maisui_lookup':walking?'maisui_walk':'maisui_idle'
   const lean=action==='nod'?.15*p:action==='light'?.14*p:0
   const lift=walking?.003*Math.sin(phase*Math.PI/2)**2:action==='jump'?.024*p:look?.009*p:0
   oval(x,y,.045*depth,.009*depth,'#392e235b')
   sprite(pose,x,y-lift,.18*depth,.95,lean*face,face,walking?.66:.65)
   const flicker=Math.sin(Math.PI*clamp((t-hintAt)/3.5))**2
   const aim=action==='light'&&target?target.p:hint,reach=action==='light'?p*.88:flicker*.83
   const a=lerp(x+.055*depth*face,aim[0],reach),b=lerp(y-.081*depth-lift,aim[1],reach)-Math.sin(reach*Math.PI)*.041
   halo(a,b,.09*depth,.9);sprite('obj_lantern',a,b,.063*depth)
   if(flicker>.03)halo(...hint,.069,flicker)
 }
 function sunshine(t:number){
   if(state.room===0||(!state.prism&&!(state.room===3&&state.window)))return
   const strength=clamp((t-sunAt)/1.45)
   c.save();c.globalAlpha=strength
   c.fillStyle='#ffe8a820';c.fillRect(0,0,1,1)
   const g=c.createLinearGradient(.79,.08,.34,.88)
   g.addColorStop(0,'#fff3b58e');g.addColorStop(.61,'#ffe2a233');g.addColorStop(1,'#ffe2a200')
   c.fillStyle=g;c.fill(new Path2D('M.63 0 H.85 L.51 1 H.19Z M.89 0 H.97 L.72 .95 H.60Z'))
   c.restore()
 }
 function play(t:number,dt:number){
   const w=canvas.clientWidth,h=canvas.clientHeight,r=devicePixelRatio
   if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}
   size=Math.min(w,h);left=(w-size)/2;top=(h-size)/2
   const image=art[gardenBackgrounds[state.room]]
   if(!image)return
   if(transition>=0&&t-transition>.32&&destination!==state.room){
     const previous=state.room;state.room=destination
     ;[x,y]=destination===1?(fromWing[previous]||spawns[1]):spawns[destination]
     path=[];target=undefined;arrived=-1;phase=0;reaction='';save()
   }
   if(transition>=0&&t-transition>.64)transition=-1
   if(t-lastBird>19){lastBird=t;audio.engine?.gardenBird(.42)}
   if(t-last>20&&!target&&!workshop&&!book.open&&!state.bloom)signal()
   const [far,a,b]=gardenDepth[state.room],depth=lerp(a,b,clamp((y-far)/(.97-far)))
   update(t,dt,depth)
   c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);c.translate(left,top);c.scale(size,size)
   paintSceneBackground(c,art[gardenBackgrounds[state.room]],4,w>h)
   const warm=state.room!==0&&(state.prism||state.room===3&&state.window)
   c.save();c.setTransform(r,0,0,r,0,0);c.globalAlpha=.65
   gardenPollen(c,w,h,t,warm);c.restore()
   scenery(t,targets());if(state.room!==4)critters(t)
   if(state.room===1&&y>=turtleFeet[1])gardener(t)
   if(state.room===3&&y>=.86)cat(t)
   traveler(t,depth)

   if(state.room===3&&y<.86)cat(t)
   gardenFront(c,state.room,y,art[gardenBackgrounds[state.room]])
   tabletop(t)
   if(state.room===4)critters(t)
   if(state.room===1&&y<turtleFeet[1])gardener(t)
   sunshine(t)
   if(flight){
     const p=clamp((t-flightAt)/.88),box=rack.getBoundingClientRect()
     const u=lerp(origin[0],(box.right-17-left)/size,p),v=lerp(origin[1],(box.top+18-top)/size,p)-Math.sin(p*Math.PI)*.12
     halo(u,v,.068);sprite(flight,u,v,.083-.043*p)
     if(p>=1)flight=''
   }
   if(rewardAt>=0&&t-rewardAt>1.15){
     rewardAt=-25;collect('item_sunflower',[.64,.67],'')
   }
   if(workshop){
     c.fillStyle='#10271fd4';c.fillRect(-left/size,-top/size,w/size,h/size)
     workshop.draw(c,t,{sprite,text,halo,image:id=>art[id]})
   }
   if(transition>=0){
     c.fillStyle='rgba(37,61,49,'+clamp(1-Math.abs((t-transition)/.32-1))+')'
     c.fillRect(-left/size,-top/size,w/size,h/size)
   }
   caption.style.opacity=workshop?'0':String(clamp((sayUntil-t)*2))
   canvas.dataset.mechanism=workshop?.kind||''
   canvas.dataset.motion=path.length?'walking':target?'acting':'idle'
 }
 const coords=(e:PointerEvent):Point=>[(e.clientX-left)/size,(e.clientY-top)/size]
 canvas.onpointerdown=e=>{
   if(!active||!e.isPrimary||e.button!==0||transition>=0||!art[gardenBackgrounds[state.room]])return
   const p=coords(e);last=now();hintAt=-20
   if(workshop){
     if(distance(p,[.858,.15])<.065){workshop=undefined;return}
     canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;workshop.down(p,last);return
   }
   const candidates=targets().filter(item=>distance(p,item.p)<Math.max(item.radius||0,13/size))
   if(state.room===2&&p[0]>.44&&p[1]>.58&&p[1]<.78&&!candidates.length)candidates.push({p,stand:[.416,.803],action:'nod',run:()=>react('fish',p)})
   candidates.sort((a,b)=>distance(p,a.p)-distance(p,b.p))
   if(candidates.length)move(candidates[0])
   else if(gardenFloor(state.room,p))move({p,stand:p,action:'walk',run:()=>{}})
 }
 window.addEventListener('pointermove',e=>{
   if(active&&e.pointerId===pointer)workshop?.move(coords(e),now())
 })
 function releasePointer(e:PointerEvent){
   if(e.pointerId!==pointer)return
   workshop?.up();pointer=-1
 }
 window.addEventListener('pointerup',releasePointer)
 window.addEventListener('pointercancel',releasePointer)
 canvas.addEventListener('lostpointercapture',releasePointer)
 return {enter,leave,play,signal,album,get active(){return active},get collected(){return notes!==0||postcard.available()}}
}
