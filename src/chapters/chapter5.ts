import {paintSceneBackground} from '../engine/SceneAtmosphere'
import {lamps,paintPathLamp} from './pathLamps'
import type {Point} from './paths'
import {finaleBackgrounds,finaleRooms,finaleDepth,finaleFloor,finaleFront,finaleRoute,creatures} from './finalePaths'
import {finaleTitle,opening,lampWords,signMemory,defaultWish} from './finaleText'
import {finaleCredits,wishPanel} from './finalePanels'
import type {AudioManager} from '../audio/AudioManager'
import {loadAssets} from '../engine/AssetLoader'
import {openPostcardDeck,postcards} from '../ui/Postcard'

const assets=[...finaleBackgrounds,...'critter_fox critter_owl critter_dog obj_paper_boat_glow obj_lantern_glow obj_windmill_wheel obj_sky_lantern item_wheat_wreath'.split(' ')]
const tokens=['item_feather','item_bookmark','item_shell','item_sunflower']
const lampStands:Point[]=[[.31,.879],[.452,.77],[.656,.592],[.73,.727]]
const spawns:Point[]=[[.34,.925],[.48,.93],[.405,.926],[.43,.92]]
const exits=[
 [{p:[.72,.54],stand:[.718,.554],to:1}],
 [{p:[.48,.96],stand:[.48,.952],to:0},{p:[.70,.52],stand:[.692,.546],to:2}],
 [{p:[.40,.96],stand:[.4,.951],to:1},{p:[.84,.84],stand:[.793,.852],to:3}],
 [],
] satisfies {p:Point,stand:Point,to:number}[][]
const key='maisui.finale.route.v1'
const stateDefaults=()=>({room:0,lamps:0,wheel:false,launched:false,wish:'',door:false,note:false})
type Art=Awaited<ReturnType<typeof loadAssets>>
type Target={p:Point,stand:Point,act:()=>void,gesture?:'look'|'light'|'nod',radius?:number}
const tau=2*Math.PI
const unit=(x:number)=>Math.max(0,Math.min(1,x))
const ease=(x:number)=>unit(x)**2*(3-2*unit(x))
const mix=(a:number,b:number,v:number)=>a+(b-a)*v
const time=()=>performance.now()/1000
const dist=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])

export function finaleStars(c:CanvasRenderingContext2D,w:number,h:number,t:number,count=35,wide=true){
 c.save()
 if(wide)for(let i=0;i<80;i++){
   const x=w*(i*.61803%1),y=h*.56*(i*.313%1)
   c.fillStyle='rgba(213,232,255,'+(.18+.58*Math.sin(t*.9+i)**2)+')'
   c.fillRect(x,y,w*.0013,h*.0014)
 }
 for(let i=0;i<count;i++){
   const p=(i*.381+t*(.019+i%3*.004))%1
   const x=w*((i*.618%1)*.96+.02+.012*Math.sin(t+i)),y=h*(.99-p*(wide?.68:.80))
   const r=w*(.0015+.001*(i%3)),strength=.28+.64*Math.sin(t*1.5+i)**2
   c.globalAlpha=strength;c.shadowColor='#ffbf55';c.shadowBlur=8
   c.fillStyle='#ffe5a4';c.beginPath();c.ellipse(x,y,r,r,0,0,tau);c.fill()
 }
 c.restore()
}
export function homeward(base:Art,audio:AudioManager,notify:(s:string)=>void,backHome:()=>void){
 const art={...base}
 const ready=Promise.all([
   loadAssets(assets,'chapter5'),loadAssets([tokens[1]],'chapter2'),
   loadAssets([tokens[2]],'chapter3'),loadAssets([tokens[3]],'chapter4'),
 ]).then(list=>Object.assign(art,...list))
 let state=stateDefaults()
 const card=postcards(art,()=>audio.engine?.turn(),notify,undefined,false,false,{wish:()=>readFinishedWish()})
 const canvas=document.createElement('canvas');canvas.id='homeward';canvas.hidden=true
 const c=canvas.getContext('2d')!
 const rack=document.createElement('div');rack.id='homeTokens';rack.hidden=true
 const place=document.querySelector<HTMLElement>('#place')!,caption=document.querySelector<HTMLElement>('#whisper')!
 const memory=document.querySelector<HTMLDialogElement>('#memories')!
 const hud=document.querySelector('aside')!
 const wishCaption=document.createElement('div')
 wishCaption.className='sky-wish-copy poetic-narrative-text';wishCaption.hidden=true
 document.body.append(canvas,rack,wishCaption)
 const credits=finaleCredits({album:openPostcardDeck,save:()=>card.export(),home:backHome,replay:()=>enter(false),quiet:()=>audio.engine?.finaleLevel(0,true)})
 const wish=wishPanel(message=>{
   state.wish=message;state.launched=true;launchAt=time();audio.engine?.gift();save()
 })
 let active=false,x=.34,y=.925,face=1,phase=0,dpr=1,size=1,left=0,top=0
 let path:Point[]=[],target:Target|undefined,arrival=-1,acted=false
 let tLast=0,sayUntil=0,transition=-1,to=0,launchAt=-35,doorAt=-1,creditsAt=-1
 let wheelOpen=false,pointer=-1,wheelAngle=0,gripAngle=0,turn=0,velocity=0,moveAt=0,creakAt=0
 let reaction='',reactionAt=-30,flameAt=-30,lastLamp=-1,hintAt=-30
 let hint:Point=[.72,.54]
 let noteSeen=false
 try{noteSeen=localStorage.getItem(key+'.note')==='1'}catch{}
 function readFinishedWish(){
   try{return String(JSON.parse(localStorage.getItem(key+'.post')||'null')?.wish||'')}
   catch{return state.wish}
 }
 function say(text:string,seconds=3.7){caption.textContent=text;sayUntil=time()+seconds}
 function save(){
   try{localStorage.setItem(key,JSON.stringify(state))}catch{}
   canvas.dataset.room=String(state.room)
   canvas.dataset.lamps=String(state.lamps)
   canvas.dataset.milestones=[+state.wheel,+state.launched,+state.door].join(':')
   place.textContent='五　·　'+finaleRooms[state.room]
   rack.replaceChildren()
   if(state.lamps===15&&state.door){
     const icon=document.createElement('img');icon.src='./assets/chapter5/item_wheat_wreath.png';icon.alt='金色麦穗星环';rack.append(icon)
   }else tokens.forEach((id,i)=>{
     const img=document.createElement('img')
     img.src='./assets/chapter'+(i+1)+'/'+id+'.png'
     const name=['微光羽毛','压花茶花书签','海声贝壳','金色向日葵徽章'][i]
     let owned=false
     try{owned=!!localStorage.getItem('maisui.chapter'+(i+1)+'.v1')}catch{}
     img.alt=name;img.title=owned?name:name+'的微光'
     if(state.lamps&(1<<i))img.className='placed'
     rack.append(img)
   })
   rack.hidden=false
 }
 function level(){return state.lamps.toString(2).split('1').length-1}
 function enter(resume=false){
   state=stateDefaults()
   if(resume)try{
     const prior=JSON.parse(localStorage.getItem(key)||'null')
     if(prior&&finaleRooms[prior.room])state={...state,...prior}
   }catch{}
   active=true;canvas.hidden=false;document.body.classList.add('night','homeward')
   ;[x,y]=spawns[state.room];face=1;phase=0
   path=[];target=undefined;arrival=-1;transition=-1;wheelOpen=false;pointer=-1
   launchAt=flameAt=reactionAt=hintAt=-35;doorAt=creditsAt=-1;lastLamp=-1;wheelAngle=0
   credits.close();wish.close();card.cancel();wishCaption.hidden=true;hud.hidden=false
   tLast=time();audio.engine?.finale(level());save();say(opening,4.5)
   if(state.door)beginCredits(time())
 }
 function leave(){
   active=false;canvas.hidden=rack.hidden=true;place.textContent=caption.textContent=''
   document.body.classList.remove('night','homeward')
   credits.close();wish.close();card.cancel()
   wishCaption.hidden=true;audio.engine?.finaleStop()
 }
 function openMemory(unlock=true){
   if(unlock){noteSeen=state.note=true;try{localStorage.setItem(key+'.note','1')}catch{}}
   memory.innerHTML='<img alt="" src="./assets/chapter5/bg_wheat_ferry_5a.png"><small>归 途 手 记</small><h2>旧木路牌</h2><p></p><button>合上</button>'
   memory.querySelector('p')!.textContent=signMemory
   memory.querySelector('button')!.onclick=()=>memory.close()
   memory.showModal();audio.engine?.turn()
 }
 function album(link:(s:string,on:boolean,open:()=>void)=>void){
   link(finaleTitle,card.available(),()=>ready.then(card.open))
   link('旧木路牌',noteSeen,()=>openMemory(false))
 }
 function change(room:number){transition=time();to=room}
 function lamp(i:number){
   if(state.lamps&(1<<i))return
   state.lamps|=1<<i;lastLamp=i;flameAt=time()
   audio.engine?.glass(i);audio.engine?.finaleLevel(level())
   say('“'+lampWords[i]+'”',4.2);save()
 }
 function startDoor(){
   if(doorAt>=0)return
   audio.engine?.homeDoor();doorAt=time()
   state.door=true
   try{localStorage.setItem(key+'.post',JSON.stringify({wish:state.wish}))}catch{}
   card.finish(Infinity);save()
 }
 function beginCredits(t:number){
   creditsAt=t;caption.textContent='';place.textContent='';rack.hidden=true;hud.hidden=true;wishCaption.hidden=true
   credits.reset(t)
 }
 function react(kind:string){
   reaction=kind;reactionAt=time()
   if(kind==='boat')audio.engine?.splash()
   else audio.engine?.farewellCall(kind)
 }
 function targets():Target[]{
   const room=state.room
   const choices:Target[]=exits[room].map(({p,stand,to})=>({
     p,stand,radius:.05,act:()=>{
       if(to===2&&state.lamps!==15||to===3&&!state.launched){signal();return}
       change(to)
     },
   }))
   const add=(p:Point,stand:Point,gesture:Target['gesture'],act:()=>void,radius=.052)=>choices.push({p,stand,gesture,act,radius})
   if(room===0){
     add([.79,.78],[.676,.821],'nod',()=>react('fox'),.076)
     add([.18,.78],[.237,.87],'nod',()=>react('boat'))
     add([.36,.58],[.448,.754],'look',()=>openMemory())
   }
   if(room===1){
     lamps.forEach((p,i)=>add(p,lampStands[i],'light',()=>lamp(i)))
     add([.78,.622],[.719,.737],'look',()=>react('owl'),.059)
   }
   if(room===2){
     add([.26,.55],[.298,.723],'look',()=>{if(!state.wheel){wheelOpen=true;turn=velocity=0;pointer=-1}},.118)
     add([.70,.74],[.714,.862],'look',()=>{if(state.wheel&&!state.launched)wish.open(state.wish);else if(!state.wheel)signal()},.093)
   }
   if(room===3){
     add([.47,.636],[.516,.747],'nod',()=>react('dog'))
     add([.55,.58],[.558,.659],'light',startDoor,.089)
   }
   return choices
 }
 function signal(){
   tLast=hintAt=time()
   if(state.room===0){hint=exits[0][0].p;say('循着麦径，走到路灯亮起的地方。')}
   else if(state.room===1){
     const i=lamps.findIndex((_,i)=>!(state.lamps&(1<<i)))
     hint=i<0?exits[1][1].p:lamps[i];say(i<0?'四盏灯都亮了。往山坡上的风车走吧。':'把行囊里的一份微光，放进路灯。')
   }else if(state.room===2){
     hint=!state.wheel?[.26,.55]:!state.launched?[.70,.74]:exits[2][1].p
     say(!state.wheel?'拨动风车，让晚风重新吹过麦田。':!state.launched?'观星长椅边，有一盏等待寄语的天灯。':'沿暖光小路，走到家门口。')
   }else{hint=[.55,.58];say('灯亮着。推门回家吧。')}
 }
 function move(task:Target){
   const route=finaleRoute(state.room,[x,y],task.stand)
   if(!route.length)return
   path=route;target=task;arrival=-1;acted=false;tLast=time()
 }
 function update(t:number,dt:number,scale:number){
   if(transition>=0||wheelOpen||wish.active||memory.open||doorAt>=0||credits.active)return
   if(path.length){
     let budget=dt*.20*scale
     const before=phase
     while(path.length&&budget>0){
       const [a,b]=path[0],d=dist([x,y],path[0]),p=d?unit(budget/d):1
       if(Math.abs(a-x)>.003)face=Math.sign(a-x)
       x=mix(x,a,p);y=mix(y,b,p);budget-=d
       if(p===1)path.shift()
     }
     phase+=dt/.18
     if(Math.floor(phase/2)!==Math.floor(before/2)){
       if(state.room===0&&y>.82)audio.engine?.foot(2)
       else audio.engine?.step()
     }
   }else if(target){
     if(arrival<0){arrival=t;phase=0;if(Math.abs(x-target.p[0])>.003)face=Math.sign(target.p[0]-x)}
     if(!acted&&t-arrival>(target.gesture ? .34:0)){
       acted=true;tLast=t;target.act()
     }
     if(t-arrival>.72)target=undefined
   }
 }
 function sprite(id:string,a:number,b:number,h:number,anchor=.5,turn=0,direction=1){
   const image=art[id];if(!image)return
   const w=h*image.width/image.height
   c.save();c.translate(a,b);c.rotate(turn);c.scale(direction,1);c.drawImage(image,-w/2,-h*anchor,w,h);c.restore()
 }
 function label(text:string,a:number,b:number,font=.03,color='#fff3cf'){
   c.save();c.translate(a,b);c.scale(.001,.001);c.font=font*1000+'px "Songti SC",Georgia,serif'
   c.textAlign='center';c.fillStyle=color
   if(color==='#fff3cf'){c.shadowColor='#172333';c.shadowBlur=10}
   c.fillText(text,0,0,730);c.restore()
 }
 function glow(a:number,b:number,r:number,p=1){
   c.save();c.globalAlpha*=unit(p)
   const light=c.createRadialGradient(a,b,0,a,b,r)
   light.addColorStop(0,'#fff6c6');light.addColorStop(.22,'#ffd684a8');light.addColorStop(1,'#ffbd4100')
   c.fillStyle=light;c.fillRect(a-r,b-r,2*r,2*r);c.restore()
 }
 function shadow(a:number,b:number,w:number,h:number){
   c.save();c.translate(a,b);c.scale(w,h)
   const g=c.createRadialGradient(0,0,.12,0,0,1);g.addColorStop(0,'#2823165d');g.addColorStop(1,'#2c231600')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function walker(t:number,scale:number){
   const walk=path.length>0,p=arrival<0?0:Math.sin(Math.PI*unit((t-arrival)/.72))**2
   const kind=target?.gesture
   const look=kind==='look'&&p>.03
   const lift=walk?.003*Math.sin(phase*Math.PI/2)**2:look?.008*p:0
   const image=look?'maisui_lookup':walk&&phase%2>.5&&phase%2<1.5?'maisui_walk':'maisui_idle'
   shadow(x,y,.041*scale,.012*scale)
   c.save();c.translate(x,y-lift);c.scale(face,1)
   sprite(image,-.019*scale,0,.18*scale,.95,(kind==='nod'?.123:kind==='light'?.10:0)*p)
   c.restore()
   const guide=Math.sin(Math.PI*unit((t-hintAt)/3.6))**2
   const goal=kind==='light'&&target?target.p:hint,weight=kind==='light'?.82*p:guide*.82
   const a=mix(x+.052*face*scale,goal[0],weight),b=mix(y-.084*scale-lift,goal[1],weight)-.034*Math.sin(Math.PI*weight)
   glow(a,b,.08*scale);sprite('obj_lantern',a,b,.061*scale)
   if(guide>.02)glow(...hint,.076,guide)
 }
 function critter(t:number){
   const pet=creatures[state.room];if(!pet)return
   const [a,b]=pet.p,age=t-reactionAt,responding=reaction===pet.kind&&age<1.12
   const jump=responding&&pet.kind==='dog'?.023*Math.sin(Math.PI*unit(age/1.12))**2:0
   const turn=(responding?.095*Math.sin(age*16)*Math.max(0,1-age):.018*Math.sin(t*5))
   shadow(a,b-.002,pet.h*.34,pet.h*.085)
   sprite('critter_'+pet.kind,a,b-jump,pet.h+.002*Math.sin(t*2.7),.96,turn)
   if(responding)for(let i=0;i<4;i++)glow(a-.04+i*.028,b-pet.h-age*.05,.014,.72*(1-age/1.12))
 }
 function scenery(t:number){
   const room=state.room
   if(room===0){
     const y=.78+.008*Math.sin(t*2.1)
     glow(.18,y,.063,.70);sprite('obj_paper_boat_glow',.18,y,.038)
     if(reaction==='boat')for(let i=0;i<3;i++){
       const p=unit((t-reactionAt-i*.23)/1.9)
       if(!p||p===1)continue
       c.strokeStyle='rgba(255,225,146,'+(1-p)+')';c.lineWidth=.002
       c.beginPath();c.ellipse(.18,y+.009,.012+p*.09,.006+p*.02,0,0,tau);c.stroke()
     }
     glow(.36,.58,.023,.55)
   }
   if(room===1){
     lamps.forEach(([a,b],i)=>{
       const lit=!!(state.lamps&(1<<i))
       const p=i===lastLamp?ease((t-flameAt)/.75):1
       paintPathLamp(c,i,lit,t,p,art.obj_lantern_glow)
       if(!lit)return
       c.save();c.globalCompositeOperation='screen'
       glow(lampStands[i][0],lampStands[i][1],.104,p*.31)
       c.restore()
       if(i===lastLamp&&t-flameAt<1.22){
         const f=unit((t-flameAt)/1.22)
         c.save();c.globalAlpha=1-f
         sprite(tokens[i],mix(x,a,ease(f)),mix(y-.08,b,ease(f))-.10*Math.sin(Math.PI*f),.052);c.restore()
       }
     })
     if(state.lamps===15)for(let i=0;i<6;i++)glow(.48+i*.037,.886-i*.057,.098,.34)
   }
   if(room===2){
     if(!state.wheel)glow(.26,.55,.06,.59)
     if(state.wheel){
       for(let i=0;i<4;i++){
         const a=.43+i*.125,b=.51-.014*Math.sin(i*4)
         c.save();c.translate(a,b);c.fillStyle='#32232f99'
         c.fill(new Path2D('M-.039 .01L-.019 -.004L-.01 -.025L.012 -.02L.033 .003L.043 .01L.005 .027Z'));c.restore()
         glow(a,b-.009,.055,.51+.21*Math.sin(t*2+i))
       }
       if(!state.launched)glow(.70,.74,.055,.66)
     }
     if(state.launched){
       const p=unit((t-launchAt)/6.4)
       if(p<1){
         const a=.70-.19*ease(p)+.015*Math.sin(t*2),b=mix(.67,.13,ease(p))
         c.save();c.globalAlpha=1-.83*p**3
         glow(a,b,.12-.065*p)
         sprite('obj_sky_lantern',a,b,.16-.106*p,.5,.05*Math.sin(t*2))
         for(let i=0;i<15;i++){
           const f=(t*.85+i/15)%1
           glow(a+Math.cos(i*2.4)*f*.147,b+Math.sin(i*2.4)*f*.16,.014,1-f)
         }
         c.restore()
       }
     }
   }
   if(room===3)glow(.55,.58,.052,.60+.12*Math.sin(t*2.1))
   for(const [i,e] of exits[room].entries()){
     const open=e.to!==2||state.lamps===15
     const allowed=open&&(e.to!==3||state.launched)
     if(!allowed&&i>0)continue
     glow(...e.p,.052,.52+.22*Math.sin(t*3+i));label(e.to<room?'‹':'›',e.p[0],e.p[1]+.014,.055)
   }
 }
 function drawWheel(t:number,dt:number){
   if(pointer<0){wheelAngle+=velocity*dt;velocity*=Math.exp(-3.7*dt)}
   c.fillStyle='#101a2dcc';c.fillRect(-left/size,-top/size,canvas.clientWidth/size,canvas.clientHeight/size)
   c.save()
   const frame=c.createLinearGradient(.15,.14,.81,.86)
   frame.addColorStop(0,'#fff3cb');frame.addColorStop(1,'#c9a573')
   c.fillStyle=frame;c.beginPath();c.roundRect(.12,.123,.76,.751,.047);c.fill()
   c.strokeStyle='#9d734b';c.lineWidth=.003;c.beginPath();c.roundRect(.135,.137,.73,.721,.037);c.stroke()
   label('拨动旧木风车',.5,.195,.041,'#583c26')
   c.save();c.beginPath();c.roundRect(.154,.226,.692,.517,.019);c.clip()
   const im=art[finaleBackgrounds[2]]
   c.drawImage(im,0,0,.56*im.width,.67*im.height,.154,.226,.692,.517)
   c.fillStyle='#18253533';c.fillRect(.154,.226,.692,.517)
   c.beginPath();c.arc(.5,.482,.218,0,tau)
   const dial=c.createRadialGradient(.5,.482,0,.5,.482,.218)
   dial.addColorStop(0,'#26364be6');dial.addColorStop(.85,'#28364cbd');dial.addColorStop(1,'#222c3b1d')
   c.fillStyle=dial;c.fill()
   glow(.5,.482,.227,state.wheel?.92:.35)
   sprite('obj_windmill_wheel',.5,.482,.386,.5,wheelAngle)
   c.strokeStyle='#fff0ba92';c.lineWidth=.003;c.beginPath()
   c.arc(.5,.482,.218,-Math.PI/2,-Math.PI/2+tau*unit(Math.abs(turn)/(2*tau)));c.stroke();c.restore()
   label(state.wheel?'晚风回来了':'握住叶轮，转满两圈　'+Math.min(2,Math.floor(Math.abs(turn)/tau))+' / 2',.5,.809,.029,'#583c26')
   label('×',.844,.176,.047,'#583c26')
   c.restore()
   if(state.wheel&&t-moveAt>.94)wheelOpen=false
 }
 function play(t:number,dt:number){
   const w=canvas.clientWidth,h=canvas.clientHeight
   dpr=devicePixelRatio
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
   size=Math.min(w,h);left=(w-size)/2;top=(h-size)/2
   if(!art[finaleBackgrounds[state.room]])return
   if(transition>=0&&t-transition>.34&&to!==state.room){
     const prev=state.room;state.room=to
     ;[x,y]=to<prev?(to===0?[.716,.58]:to===1?[.691,.568]:spawns[to]):spawns[to]
     target=undefined;path=[];arrival=-1;phase=0;reaction='';save()
   }
   if(transition>=0&&t-transition>.68)transition=-1
   if(t-tLast>21&&!target&&!wheelOpen&&!wish.active&&!memory.open&&!credits.active)signal()
   if(doorAt>=0&&!credits.active&&t-doorAt>=1.68)beginCredits(t)
   const [far,min,max]=finaleDepth[state.room],depth=mix(min,max,unit((y-far)/(.97-far)))
   update(t,dt,depth)
   c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
   if(credits.active){
     const im=art[finaleBackgrounds[3]],k=Math.max(w/im.width,h/im.height)*(1.07+.04*unit((t-creditsAt)/35))
     c.drawImage(im,(w-im.width*k)/2,(h-im.height*k)/2-(t-creditsAt>0?unit((t-creditsAt)/35)*h*.021:0),im.width*k,im.height*k)
     const reveal=ease(credits.dim(t)),dark=mix(.58,.42,reveal)
     c.fillStyle='rgba(15,25,44,'+dark+')';c.fillRect(0,0,w,h)
     if(reveal>0){
       c.save();c.scale(w,h);glow(.55,.53,.17,reveal*.28);c.restore()
     }
     finaleStars(c,w,h,t,35,false)
     const meteor=(t-creditsAt)%9
     if(meteor<.75){
       c.strokeStyle='rgba(255,222,156,'+.42*Math.sin(meteor/.75*Math.PI)+')';c.lineWidth=1
       c.beginPath();c.moveTo(w*(.72-meteor*.16),h*(.17+meteor*.19));c.lineTo(w*(.78-meteor*.16),h*(.10+meteor*.19));c.stroke()
     }
     credits.tick(t);return
   }
   c.translate(left,top);c.scale(size,size)
   const img=art[finaleBackgrounds[state.room]]
   paintSceneBackground(c,img,5,w>h)
   const wishAge=t-launchAt
   wishCaption.hidden=state.room!==2||!state.launched||wishAge>=6.4
   if(!wishCaption.hidden){
     const progress=unit(wishAge/6.4)
     const message=state.wish||defaultWish
     if(wishCaption.textContent!==message)wishCaption.textContent=message
     wishCaption.style.left=left+.80*size+'px'
     wishCaption.style.top=top+mix(.18,.025,ease(progress))*size+'px'
     wishCaption.style.maxHeight=.38*size+'px'
     wishCaption.style.opacity=String(ease(wishAge/1.5)*(1-ease((wishAge-5.55)/.85)))
   }
   scenery(t)
   const pet=creatures[state.room]
   if(pet&&y>=pet.p[1])critter(t)
   walker(t,depth)
   if(pet&&y<pet.p[1])critter(t)
   finaleFront(c,state.room,y,img)
   c.save();c.setTransform(dpr,0,0,dpr,0,0)
   finaleStars(c,w,h,t,state.room===2&&state.wheel?75:state.lamps===15&&state.room===1?58:29)
   c.restore()
   if(wheelOpen)drawWheel(t,dt)
   if(transition>=0){
     c.fillStyle='rgba(23,32,53,'+unit(1-Math.abs((t-transition)/.34-1))+')'
     c.fillRect(-left/size,-top/size,w/size,h/size)
   }
   if(doorAt>=0){
     const p=ease((t-doorAt)/1.68)
     glow(.55,.58,.12+p*1.18,.92)
     c.fillStyle='rgba(255,223,160,'+(p*.95)+')';c.fillRect(-left/size,-top/size,w/size,h/size)
   }
   caption.style.opacity=wheelOpen||wish.active?'0':String(unit((sayUntil-t)*2))
   canvas.dataset.motion=path.length?'walking':target?'acting':'idle'
   canvas.dataset.wheel=String(wheelOpen)
 }
 const coords=(e:PointerEvent):Point=>[(e.clientX-left)/size,(e.clientY-top)/size]
 const wheelCenter:Point=[.5,.482]
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||!active||transition>=0||doorAt>=0||credits.active||!art[finaleBackgrounds[state.room]])return
   const p=coords(e);tLast=time();hintAt=-30
   if(wheelOpen){
     if(dist(p,[.844,.15])<.055){wheelOpen=false;return}
     const distance=dist(p,wheelCenter)
     if(state.wheel||distance<.056||distance>.247)return
     canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;moveAt=time()
     gripAngle=Math.atan2(p[1]-wheelCenter[1],p[0]-wheelCenter[0]);velocity=0
     return
   }
   if(state.launched&&time()-launchAt<3.1)return
   const hit=targets().filter(target=>dist(p,target.p)<Math.max(target.radius??.05,16/size)).sort((a,b)=>dist(p,a.p)-dist(p,b.p))[0]
   if(hit)move(hit)
   else if(finaleFloor(state.room,p))move({p,stand:p,act:()=>{}})
 }
 window.addEventListener('pointermove',e=>{
   if(!active||!wheelOpen||e.pointerId!==pointer||state.wheel)return
   const p=coords(e),a=Math.atan2(p[1]-wheelCenter[1],p[0]-wheelCenter[0]),t=time()
   const delta=Math.atan2(Math.sin(a-gripAngle),Math.cos(a-gripAngle))
   gripAngle=a
   if(dist(p,wheelCenter)<.054||Math.abs(delta)>1.36){moveAt=t;return}
   wheelAngle+=delta;turn+=delta
   velocity=Math.max(-7,Math.min(7,delta/Math.max(.016,t-moveAt)));moveAt=t
   if(Math.abs(delta)>.025&&t-creakAt>.31){creakAt=t;audio.engine?.creak()}
   if(Math.abs(turn)>=2*tau-.015){
     state.wheel=true;pointer=-1;save();audio.engine?.wind();audio.engine?.spark()
     say('晚风越过麦田，四座浮屿在远处亮起来了。',4.3)
   }
 })
 const release=(e:PointerEvent)=>{if(e.pointerId===pointer)pointer=-1}
 window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release)
 return {enter,leave,signal,play,album,get active(){return active},get collected(){return noteSeen||card.available()}}
}
