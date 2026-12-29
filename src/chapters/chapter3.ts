import {paintSceneBackground} from '../engine/SceneAtmosphere'
import type {Point} from './paths'
import {zone,seaPath,oceanFront,sealFeet} from './seaPaths'
import {loadAssets} from '../engine/AssetLoader'
import {AudioManager} from '../audio/AudioManager'
import {FogScratchLayer} from '../engine/FogScratchLayer'
import {postcards} from '../ui/Postcard'
import {loadReservoir} from './reservoir'
const sealVisit:Point=[.52,.80]

const bg=['bg_starry_shoal_3a','bg_lighthouse_room_3b','bg_lighthouse_top_3c']
const names=['退潮星镜浅滩','灯塔底层守望室','灯塔顶层星光镜室']
const assets=[...bg,...'seal_idle seal_happy obj_seagull obj_telescope obj_bottle_empty obj_bottle_full obj_star_drop obj_cloth obj_brass_crank item_shell'.split(' ')]
const labels=['木船铭牌','守塔日志','窗台旧照片']
const fragments=[
 '“木船刻着一行被海浪磨圆的字：‘只要灯塔还亮着，再远的雾海也有归岸。’”',
 '“最后一页停在起雾那晚：‘今晚海盐太厚，镜片暗了。等潮落了，我去浅滩捡一点星光回来修好它。’”',
 '“泛黄的照片里，灯塔的光柱正照在海面上，十几只小小的纸船顺着光路排成一队回家。”']
const words=['“镜片蒙了盐霜，腿脚走不动去浅滩了……”','“潮水刚退，星光应该落在石路边的浅水洼里。”','“是海面上的星光……快去顶层点亮它吧。”','“海盐落下来了，玻璃又变得透亮。”','“看啊，雾海尽头的小纸船，找到回家的方向了。”']
const stars:Point[]=[[.34,.53],[.51,.61],[.74,.77]]
const shores:Point[]=[[.369,.559],[.479,.609],[.674,.778]]
const doors:Point[][]=[[[.87,.43]],[[.14,.75],[.84,.78]],[[.25,.78]]]
const depth=[[.43,.62,1.05],[.67,.76,1.02],[.69,.74,1.02]]
const now=()=>performance.now()/1000
const unit=(n:number)=>Math.max(0,Math.min(1,n))
const mix=(a:number,b:number,p:number)=>a+(b-a)*p
const dist=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const tau=Math.PI*2
type Gesture='walk'|'light'|'nod'|'look'|'jump'
type Focus='glass'|'pour'|'gear'|'scope'|''
type Art=Awaited<ReturnType<typeof loadAssets>>

export function seaMist(c:CanvasRenderingContext2D,w:number,h:number,t:number,fullViewport=false){
 c.save()
 for(let i=0;i<64;i++){
   const x=w*(i*.61803%1),spread=i*.327%1
   const y=h*(fullViewport?.08+.86*spread:.42+.51*spread)
   c.fillStyle='rgba(255,242,185,'+(.52+.44*Math.sin(t*1.55+i))+')'
   c.fillRect(x,y,(fullViewport?Math.min(w,h):w)*.0035,h*.0019)
 }
 for(let i=0;i<3;i++){
   c.save();c.translate(w*(.2+i*.33+.12*Math.sin(t*.17+i)),h*(.44+.056*i));c.scale(w,h*.11)
   const g=c.createRadialGradient(0,0,0,0,0,.59)
   g.addColorStop(0,'#d9efff40');g.addColorStop(1,'#d9efff00')
   c.fillStyle=g;c.fillRect(-.6,-.6,1.2,1.2);c.restore()
 }
 c.restore()
}
export function lighthouse(base:Art,audio:AudioManager,notify:(s:string)=>void,nextChapter:()=>void){
 const reservoir=loadReservoir()
 const art={...base},ready=loadAssets(assets,'chapter3').then(a=>Object.assign(art,a))
 const card=postcards(art,()=>audio.engine?.turn(),notify,{chapter:3,next:{label:'去花房',go:nextChapter}})
 const canvas=document.createElement('canvas');canvas.id='ocean';canvas.hidden=true
 const c=canvas.getContext('2d')!
 const rack=document.createElement('div');rack.id='tools'
 const label=document.querySelector<HTMLElement>('#place')!,text=document.querySelector<HTMLElement>('#whisper')!
 const book=document.querySelector<HTMLDialogElement>('#memories')!
 document.body.append(canvas,rack)
 const fog=new FogScratchLayer()
 let active=false,size=1,left=0,top=0,x=.48,y=.917,face=1,phase=0
 let focus:Focus='',path:Point[]=[],action:Gesture='walk',aim:Point=[0,0],effect:(()=>void)|undefined
 let arrived=-1,transition=-1,to=0,last=0,guide=-50,until=0,bubble=0
 let tilt=0,tiltTarget=0,pourStart:Point=[0,0],fullAt=-1
 let pressed=-1,angle=0,lastAngle=0,fill=0,clean=0,sound=0,flash=-30,lit=-30
 let event='',eventTime=-30,at:Point=[0,0],flight='',flyAt=-20,from:Point=[0,0]
 const init=()=>({room:0,bottle:false,stars:0,cloth:false,crank:false,happy:false,lens:0,shell:false})
 let state=init(),seen=0
 const saveKey='maisui.lighthouse.v1'
 try{seen=Number(localStorage.getItem(saveKey+'.memories'))||0}catch{}
 function save(){
   try{localStorage.setItem(saveKey,JSON.stringify(state));localStorage.setItem(saveKey+'.memories',String(seen))}catch{}
   canvas.dataset.room=String(state.room);canvas.dataset.stage3=String(state.lens)
   canvas.dataset.items=[+state.bottle,state.stars,+state.cloth,+state.crank,+state.shell].join(':')
   label.textContent='三　·　'+names[state.room]
   const items=[state.bottle&&state.lens<2?(state.stars===7?'obj_bottle_full':'obj_bottle_empty'):'',state.cloth?'obj_cloth':'',state.crank?'obj_brass_crank':'',state.shell?'item_shell':'']
   rack.replaceChildren()
   items.forEach((id,i)=>{
     if(!id)return
     const img=document.createElement('img')
     img.src=art[id] instanceof HTMLImageElement?art[id].src:'./assets/chapter3/'+id+'.png'
     img.alt=['星光瓶','擦镜绒布','黄铜摇柄','海声贝壳'][i]
     rack.append(img)
     if(!i)rack.append(String(state.stars.toString(2).split('1').length-1)+'/3')
   })
   rack.hidden=!rack.childNodes.length
 }
 function say(s:string,seconds=3){
   text.textContent=s;until=now()+seconds;text.style.opacity='1'
 }
 function memory(i:number){
   seen|=1<<i;saveMemory()
   book.innerHTML='<img alt="" src="./assets/chapter3/'+bg[i?1:0]+'.png"><small>守 望 手 记　 /　0'+(i+1)+'</small><h2>'+labels[i]+'</h2><p>'+fragments[i]+'</p><button>合上</button>'
   book.querySelector('button')!.onclick=()=>{book.close();last=now()}
   if(!book.open)book.showModal()
   audio.engine?.turn()
 }
 function saveMemory(){try{localStorage.setItem(saveKey+'.memories',String(seen))}catch{}}
 function album(link:(s:string,on:boolean,go:()=>void)=>void){
   link('第三幕 · 潮落星光灯塔',card.available(),()=>ready.then(card.open))
   book.insertAdjacentHTML('beforeend','<h3>守 望 手 记</h3>')
   labels.forEach((s,i)=>link(seen&(1<<i)?s:'尚未拾得 · 0'+(i+1),!!(seen&(1<<i)),()=>memory(i)))
 }
 function enter(resume=false){
   active=true;canvas.hidden=false;document.body.classList.add('night','sea')
   state=init()
   if(resume)try{
     const old=JSON.parse(localStorage.getItem(saveKey)||'null')
     if(old&&!old.shell&&[0,1,2].includes(old.room))state=old
   }catch{}
   card.cancel();path=[];effect=undefined;focus='';arrivalReset()
   bubble=0;transition=-1;flight=event='';guide=flash=lit=-30;last=now()
   audio.engine?.ocean(true);audio.engine?.progress(state.lens===3?4:0)
   spawn();save()
   say('「潮水曾漫过旧日的石阶，可总有一盏灯，愿意替远方亮着。」',3.6)
 }
 function leave(){
   active=false;canvas.hidden=true;document.body.classList.remove('night','sea')
   label.textContent=text.textContent='';rack.replaceChildren();card.cancel();audio.engine?.ocean(false)
 }
 function spawn(){
   ;[x,y]=state.room===0?[.48,.917]:state.room===1?[.32,.86]:[.37,.914]
   face=1;phase=0;last=now()
 }
 function change(n:number){transition=now();to=n;guide=-30;event='';bubble=0;until=0}
 function collect(id:string,p:Point){flight=id;flyAt=now();from=p;audio.engine?.gift();save()}
 function arrivalReset(){arrived=-1;pressed=-1;angle=fill=clean=tilt=tiltTarget=0;fullAt=-1;fog.reset()}
 function visit(p:Point,target:Point,kind:Gesture,fn:()=>void,doorway=false){
   if(zone(state.room,p)<0)return
   const steps=seaPath(state.room,[x,y],p,doorway)
   if(!steps.length&&dist([x,y],p)>.0001)return
   path=steps;aim=target;action=kind;effect=fn;arrived=-1;guide=-30;last=now()
 }
 function update(dt:number,t:number){
   const room=state.room,[far,lo,hi]=depth[room]
   const k=mix(lo,hi,unit((y-far)/(.96-far)))
   if(path.length){
     const [u,v]=path[0],d=dist([x,y],path[0]),p=d?unit(dt*.18*k/d):1
     if(Math.abs(x-u)>.001)face=Math.sign(u-x)
     x=mix(x,u,p);y=mix(y,v,p)
     const prev=phase;phase+=dt/.18
     if(Math.floor(phase/2)>Math.floor(prev/2))audio.engine?.shoreStep(room,y)
     if(p===1)path.shift()
   }else if(effect){
     phase=0
     if(arrived<0){arrived=t;if(aim[0]!==x)face=Math.sign(aim[0]-x)}
     if(t-arrived>=(action==='walk'?0:action==='jump'?.56:.36)){
       const fn=effect;effect=undefined;last=t;fn();save()
     }
   }
   canvas.dataset.motion=path.length?'walking':effect?'acting':'idle'
   canvas.dataset.focus=focus
   return k
 }
 function next():[Point,string]{
   const r=state.room
   if(r===0){
     if(state.bottle&&state.stars!==7)return [stars[stars.findIndex((_,i)=>!(state.stars&(1<<i)))],'走近浅水洼，拾起落星。']
     return [doors[0][0],'沿石阶走到灯塔木门。']
   }
   if(r===1){
     if(!state.bottle||state.lens===3)return [[.62,.65],'去看看老海豹。']
     if(!state.cloth)return [[.49,.6],'桌角有一块擦镜绒布。']
     if(!state.crank)return [[.73,.69],'木箱旁有一只黄铜摇柄。']
     if(state.stars!==7)return [doors[1][0],'从左侧木门回浅滩拾星。']
     return [doors[1][1],'沿旋梯去顶层。']
   }
   if(state.lens===3)return [doors[2][0],'回到守望室，和老海豹道别。']
   if(!state.cloth||state.stars!==7||!state.crank)return [doors[2][0],'下楼找齐绒布、满瓶星光和摇柄。']
   return [[.5,.48],'走近透镜，点亮灯塔。']
 }
 function signal(){
   if(state.shell||focus)return
   last=guide=now();say(next()[1])
 }
 function trigger(id:string,p:Point){event=id;at=p;eventTime=now()}
 function seal(){
   if(state.lens===3){
     state.happy=true
     if(!state.shell){state.shell=true;collect('item_shell',[.62,.63]);say('海声贝壳',2)}
   }else if(!state.bottle){
     state.bottle=true;collect('obj_bottle_empty',[.62,.63]);say(words[0]);bubble=now()+3.1
   }else if(state.stars===7){
     state.happy=true;say(words[2]);audio.engine?.spark()
   }else say(words[1])
 }
 function openLens(){
   if(state.lens===3){signal();return}
   if(!state.cloth||state.lens===1&&state.stars!==7||state.lens===2&&!state.crank){signal();return}
   arrivalReset();focus=state.lens===0?'glass':state.lens===1?'pour':'gear';until=0;flash=-30
 }
 function act(p:Point){
   const [a,b]=p,r=state.room
   if(a<0||a>1||b<0||b>1||transition>=0||flight&&state.shell)return
   const near=(u:number,v:number,d=.05)=>dist(p,[u,v])<Math.max(d,15/size)
   if(!r){
     if(near(.87,.43,.088)||near(.87,.35,.07))return visit([.86,.45],doors[0][0],'walk',()=>change(1),true)
     if(near(.31,.66,.045))return visit([.38,.60],p,'nod',()=>{trigger('boat',p);audio.engine?.creak();memory(0)})
     if(a>.065&&a<.385&&b>.59&&b<.755)return visit([.38,.6],p,'nod',()=>{trigger('boat',p);audio.engine?.creak()})
     const i=stars.findIndex(([u,v])=>near(u,v,.048))
     if(i>=0&&!(state.stars&(1<<i)))return visit(shores[i],stars[i],'nod',()=>{
       if(!state.bottle){signal();return}
       state.stars|=1<<i;audio.engine?.glass(i);trigger('pool',stars[i])
       collect('obj_star_drop',stars[i]);if(state.stars===7)say('满瓶星光，照亮归途。')
     })
     if(zone(r,p)<0&&b>.45&&b<.9){
       const pos=shores.reduce((u,v)=>dist(u,p)<dist(v,p)?u:v)
       return visit(pos,p,'nod',()=>{trigger('pool',p);audio.engine?.splash()})
     }
   }else if(r===1){
     if(near(.14,.75,.09)||a<.213&&b>.34&&b<.785)return visit([.18,.828],doors[1][0],'walk',()=>change(0))
     if(near(.84,.78,.075)||a>.798&&b<.77&&b>.28)return visit([.79,.821],doors[1][1],'walk',()=>change(2))
     if(near(.58,.52,.039))return visit([.574,.654],p,'jump',()=>memory(2))
     if(near(.42,.6,.034))return visit([.42,.81],p,'jump',()=>memory(1))
     if(!state.cloth&&near(.49,.60,.042))return visit([.495,.81],p,'jump',()=>{state.cloth=true;collect('obj_cloth',p)})
     if(!state.crank&&near(.73,.69))return visit([.721,.78],p,'jump',()=>{state.crank=true;collect('obj_brass_crank',p)})
     if(near(.62,.63,.118))return visit(sealVisit,sealFeet,'nod',seal)
     if(near(.285,.45,.056))return visit([.239,.786],p,'look',()=>{trigger('dial',p);audio.engine?.cog()})
     if(near(.335,.563,.055))return visit([.34,.824],p,'light',()=>{trigger('lamp',p);audio.engine?.spark()})
   }else{
     if(near(.25,.78,.088)||a<.27&&b>.62&&b<.91)return visit([.298,.811],doors[2][0],'walk',()=>change(1))
     if(near(.92,.58,.062))return visit([.84,.799],p,'look',()=>{trigger('gull',p);audio.engine?.seagull()})
     if(near(.88,.67,.069))return visit([.816,.794],p,'look',()=>{focus='scope';audio.engine?.turn()})
     if(near(.50,.48,.18)||near(.57,.73,.108)||a>.36&&a<.64&&b>.3&&b<.82)
       return visit([.52,.88],[.5,.48],'light',openLens)
   }
   if(zone(r,p)>=0)visit(p,p,'walk',()=>{})
 }
 function sprite(id:string,u:number,v:number,h:number,pivot=.5,turn=0,dir=1,ax=.5){
   const img=art[id];if(!img)return
   const w=h*img.width/img.height
   c.save();c.translate(u,v);c.rotate(turn);c.scale(dir,1);c.drawImage(img,-ax*w,-pivot*h,w,h);c.restore()
 }
 function oval(u:number,v:number,w:number,h:number,color:string){
   c.beginPath();c.ellipse(u,v,w,h,0,0,tau);c.fillStyle=color;c.fill()
 }
 function halo(u:number,v:number,r:number,strength=.8){
   c.save();c.globalAlpha*=unit(strength)
   const g=c.createRadialGradient(u,v,0,u,v,r)
   g.addColorStop(0,'#fffad3');g.addColorStop(.28,'#ffdb75bb');g.addColorStop(1,'#ffc14500')
   c.fillStyle=g;c.fillRect(u-r,v-r,r*2,r*2);c.restore()
 }
 function caption(s:string,u:number,v:number,n=.03){
   c.save();c.translate(u,v);c.scale(.001,.001);c.font=n*1000+'px KaiTi,serif';c.textAlign='center'
   c.fillStyle='#fff7d6';c.shadowColor='#11202e';c.shadowBlur=5;c.fillText(s,0,0);c.restore()
 }
 function ring(u:number,v:number,r:number,color:string,start=0,end=tau){
   c.beginPath();c.arc(u,v,r,start,end);c.strokeStyle=color;c.lineWidth=.004;c.stroke()
 }
 function ripple(u:number,v:number,t:number){
   for(let i=0;i<3;i++){
     const p=unit((t-i*.19)/1.6)
     c.beginPath();c.ellipse(u,v,p*.104,p*.035,0,0,tau)
     c.strokeStyle='rgba(255,220,137,'+(1-p)+')';c.lineWidth=.002;c.stroke()
   }
 }
 function glint(u:number,v:number,t:number){
   halo(u,v,.028,.74+.25*Math.sin(3*t+u*5));caption('✦',u,v+.008,.021)
 }
 function boats(t:number,scope=false){
   const f=unit((t-lit)/5)
   c.save();c.globalAlpha*=f
   for(let i=0;i<15;i++){
     const p=(i/15+.009*t)%1
     const u=scope?.192+.616*p:p<.5?.026+.63*p:.654+.62*(p-.5)
     const v=(scope?.561:.511)+.012*Math.sin(p*8)+i%3*.007+(1-f)*.009

     const k=(scope?.021:.014)*(.73+.27*Math.sin(i))
     halo(u,v,k*2,.87)
     c.save();c.translate(u,v);c.scale(k,k)
     c.fillStyle='#fff6cc';c.fill(new Path2D('M-1 0 L-.44 .47 H.45 L1 0 H.49 L0 -.73 L-.48 0 Z'))
     c.fillStyle='#db9f52';c.fill(new Path2D('M0 0 V-.73 L.49 0Z'));c.restore()
     oval(u,v+k,k*.62,.0016,'#ffde9aaf')
   }
   c.restore()
 }
 function beam(t:number){
   c.save();c.beginPath();c.rect(0,0,1,.595);c.clip()
   boats(t)
   const a=Math.sin((t-lit)*.82)*1.46
   c.translate(.5,.416);c.rotate(a)
   const g=c.createLinearGradient(0,0,0,-.75)
   g.addColorStop(0,'#fffad6f5');g.addColorStop(.55,'#ffdf8477');g.addColorStop(1,'#ffe38800')
   c.fillStyle=g;c.fill(new Path2D('M-.025 0 L-.19 -.78 H.19 L.025 0Z'))
   c.restore();halo(.5,.42,.194);halo(.5,.41,.092)
 }
 function hero(t:number,k:number){
   const p=arrived<0?0:unit((t-arrived)/.72),pulse=Math.sin(Math.PI*p)**2
   const look=action==='look'&&pulse>.01||state.room===2&&state.lens===3&&!path.length
   const id=look?'maisui_lookup':phase%2>=.5&&phase%2<1.5?'maisui_walk':'maisui_idle'
   const lift=.003*Math.sin(phase*Math.PI/2)**2+pulse*(action==='jump'?.027:action==='look'?4/size:0)
   oval(x,y,k*.043,k*.009,'#3029205c')
   c.save();c.translate(x,y-lift);c.scale(face,1)
   c.rotate(pulse*(action==='nod'?.225:action==='light'?.14:0))
   c.scale(1,1-(action==='nod'?.1*pulse:0))
   sprite(id,0,0,.18*k,.95,0,1,id==='maisui_walk'?.66:.65);c.restore()
   const f=Math.sin(Math.PI*unit((t-guide)/3.4))**2
   const reach=action==='light'?pulse:f*.83
   const goal=action==='light'&&pulse>.001?aim:next()[0]
   const u=mix(x+.057*k*face,goal[0],reach),v=mix(y-.085*k-lift,goal[1],reach)-.041*Math.sin(reach*Math.PI)
   halo(u,v,.073*k);sprite('obj_lantern',u,v,.059*k)
   if(f>.01)ring(...goal,.033+.026*((t-guide)%1),'#fff0a9')
 }
 function drawSeal(t:number){
   oval(...sealFeet,.093,.016,'#38282155')
   sprite(state.happy||state.lens===3?'seal_happy':'seal_idle',...sealFeet,.26+.003*Math.sin(t*1.92),.95)
 }
 function objects(t:number){
   const age=t-eventTime
   if(state.room===0){
     if(event==='boat'&&age<3){
       c.save();c.beginPath();c.moveTo(.078,.618);c.lineTo(.157,.602);c.lineTo(.382,.649);c.lineTo(.365,.75);c.lineTo(.153,.718);c.closePath();c.clip()
       c.translate(.23,.67);c.rotate(.043*Math.sin(age*7)*Math.exp(-age));c.drawImage(art[bg[0]],-.23,-.67,1,1);c.restore()
       ripple(.31,.734,age)
     }
     if(event==='pool')ripple(...at,age)
     stars.forEach(([a,b],i)=>{
       if(state.stars&(1<<i))return
       const r=.042+.004*Math.sin(t*3+i)
       halo(a,b,r*1.26);sprite('obj_star_drop',a,b,r)
     })
     glint(.31,.66,t)
   }else if(state.room===1){
     if(!state.cloth)sprite('obj_cloth',.49,.60,.056)
     if(!state.crank)sprite('obj_brass_crank',.73,.69,.079)
     glint(.42,.6,t);glint(.58,.52,t)
     if(event==='lamp'&&age<3)halo(.334,.56,.15,Math.sin(age*Math.PI/3))
     if(event==='dial'){
       c.save();c.translate(.285,.45);c.rotate(Math.sin(age*15)*Math.exp(-age*2))
       c.fillStyle='#6d4221';c.fillRect(-.001,-.021,.002,.026);c.restore()
     }
   }else{
     if(state.lens===3)beam(t)
     else{
       if(!state.lens)oval(.5,.42,.094,.151,'#e5f6ff66')
       if(state.lens>=2)halo(.57,.73,.058)
       glint(.5,.48,t);glint(.57,.73,t)
     }
     oval(.88,.742,.044,.009,'#3e30264d')
     sprite('obj_telescope',.88,.67,.147)
     const jump=event==='gull'&&age<1?.034*Math.abs(Math.sin(age*tau)):0
     oval(.948,.59,.017,.004,'#44362559')
     sprite('obj_seagull',.92,.59-jump,.081,.956,0,1,.12)
     if(event==='gull'&&age<2.6){
       c.save();c.globalAlpha=1-age/2.6;c.filter='brightness(2)'
       sprite('item_feather',.89+.023*Math.sin(age*5),.56+age*.078,.038,.5,age);c.restore()
     }
   }
   doors[state.room].forEach(([a,b],i)=>{
     halo(a,b,.045,.68+.21*Math.sin(t*3))
     caption(state.room===0||i?'›':'‹',a,b+.014,.057)
   })
 }
 function drawPour(t:number){
   const image=reservoir(),h=.7*.62,w=h*image.width/image.height
   const x=.5-w/2,y=.393
   const mouth:Point=[.5,y+h*.133]
   const cx=x+w*.5,cy=y+h*.47,rx=w*.44,ry=h*.245
   const top=cy+ry-2*ry*fill
   c.drawImage(image,x,y,w,h)
   if(fill>0){
     c.save();c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,tau);c.clip()
     const wave=new Path2D()
     for(let i=0;i<=40;i++){
       const u=cx-rx+2*rx*i/40
       const v=top+Math.sin(i*.27-t*5)*.005*unit(fill*12)
       if(i===0)wave.moveTo(u,v);else wave.lineTo(u,v)
     }
     const gold=c.createLinearGradient(0,top,0,cy+ry+.01)
     gold.addColorStop(0,'#ffdb7980');gold.addColorStop(1,'#bd721d65')
     c.strokeStyle='#ffe79bd9';c.lineWidth=.003;c.stroke(wave)
     wave.lineTo(cx+rx,cy+ry+.02);wave.lineTo(cx-rx,cy+ry+.02);wave.closePath()
     c.fillStyle=gold;c.fill(wave);c.restore()
   }
   const pivot:Point=[.61,.309],bottleHeight=.241,rotation=mix(-.27,-2.14,tilt)
   const lip:Point=[pivot[0]+Math.sin(rotation)*bottleHeight*.48,pivot[1]-Math.cos(rotation)*bottleHeight*.48]
   if(tilt>.14&&fullAt<0){
     const stream=c.createLinearGradient(...lip,...mouth)
     stream.addColorStop(0,'#fff7ba');stream.addColorStop(.6,'#ffc752');stream.addColorStop(1,'#ffe09a')
     c.beginPath();c.moveTo(...lip);c.quadraticCurveTo(lip[0]-.013,mouth[1]-.032,...mouth)
     c.lineWidth=.002+tilt*.006;c.strokeStyle=stream;c.stroke()
     for(let i=0;i<10;i++){
       const p=(t*2.5+i*.173)%1
       halo(mix(lip[0],mouth[0],p)+Math.sin(i*13)*p*.02,mix(lip[1],mouth[1],p),.009,1-p*.5)
     }
   }
   sprite('obj_bottle_full',...pivot,bottleHeight,.5,rotation)
   if(fullAt>=0)halo(.5,y+h*.256,.093,unit((t-fullAt)*4))
 }
 function closeup(t:number){
   c.save();c.fillStyle='#0b1d2cda';c.fillRect(-left/size,-top/size,canvas.clientWidth/size,canvas.clientHeight/size)
   c.beginPath();c.arc(.5,.48,.35,0,tau);c.clip()
   if(focus==='scope'){
     c.drawImage(art[bg[0]],300,275,288,288,.15,.13,.7,.7)
     seaMist(c,1,1,t)
     if(state.lens===3)boats(t,true)
     c.strokeStyle='#ffe6ae88';c.lineWidth=.002
     c.stroke(new Path2D('M.15 .48H.38M.62 .48H.85M.5 .13V.36M.5 .6V.83'))
   }else{
     c.drawImage(art[bg[2]],319,235,386,386,.15,.13,.7,.7)
     if(focus==='glass'){
       c.globalAlpha=.88;c.drawImage(fog.canvas,.15,.13,.7,.7);c.globalAlpha=1
       if(pressed>=0)sprite('obj_cloth',...at,.15)
     }else if(focus==='pour'){
       c.fillStyle='#0d253f80';c.fillRect(.15,.13,.7,.7)
       drawPour(t)
     }else{
       c.fillStyle='#12253e88';c.fillRect(.15,.13,.7,.7)
       ring(.5,.48,.242,'#ffecbc99')
       ring(.5,.48,.242,'#ffd066',-Math.PI/2,-Math.PI/2+angle%tau)
       c.save();c.translate(.5,.48);c.rotate(angle+.74)
       sprite('obj_brass_crank',0,0,.294,.747,0,1,.224)
       c.restore()
       caption('↻',.5,.732,.071)
     }
   }
   c.restore();ring(.5,.48,.353,'#e1c18b');ring(.5,.48,.364,'#a38658')
   caption('×',.887,.119,.061)
   const prompt=focus==='scope'?'轻点返回':focus==='glass'?'轻擦盐霜　'+Math.floor(clean*100)+'%':focus==='pour'?'按住星光瓶，注满灯芯　'+Math.floor(fill*100)+'%':'顺时针摇动　'+Math.floor(angle/tau)+' / 3 圈'
   caption(prompt,.5,.919,.037)
 }
 function finishLens(){
   focus='';pressed=-1;state.lens++;flash=last=now()
   if(state.lens===1){say(words[3]);audio.engine?.glass(2)}
   if(state.lens===2){say('星光已注满，轻点插槽装上摇柄。');audio.engine?.spark()}
   if(state.lens===3){lit=now();state.happy=true;say(words[4],4);audio.engine?.beacon();audio.engine?.progress(4)}
   save()
 }
 function rub(p:Point){
   at=p
   if(dist(p,[.5,.48])>.4){fog.end();return}
   audio.engine?.wind();clean=fog.erase((p[0]-.5)/.35,(p[1]-.48)/.35)
   if(clean>=.8)finishLens()
 }
 function coords(e:PointerEvent):Point{return [(e.clientX-left)/size,(e.clientY-top)/size]}
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||!active||!art[bg[0]])return
   const p=coords(e);last=now();guide=-30
   if(!focus){act(p);return}
   if(focus==='scope'||dist(p,[.887,.1])<.074){focus='';pressed=-1;return}
   if(focus==='pour'&&(dist(p,[.61,.309])>.21||fullAt>=0))return
   if(focus==='pour'){pourStart=p;tiltTarget=.94;audio.engine?.glass(0)}
   if(focus==='gear'&&Math.abs(dist(p,[.5,.48])-.227)>.124)return
   canvas.setPointerCapture(e.pointerId);pressed=e.pointerId
   if(focus==='glass')rub(p)
   lastAngle=Math.atan2(p[1]-.48,p[0]-.5)
 }
 canvas.onpointermove=e=>{
   if(e.pointerId!==pressed)return
   const p=coords(e)
   if(focus==='glass')rub(p)
   if(focus==='pour')tiltTarget=.58+.42*unit(dist(p,pourStart)/.14)
   if(focus==='gear'){
     const a=Math.atan2(p[1]-.48,p[0]-.5)
     const d=Math.atan2(Math.sin(a-lastAngle),Math.cos(a-lastAngle))
     lastAngle=a
     if(dist(p,[.5,.48])<.083||dist(p,[.5,.48])>.42||Math.abs(d)>1.65)return
     const before=Math.floor(angle*12/tau)
     angle=Math.max(0,Math.min(3*tau,angle+d))
     if(angle>3*tau-.006)angle=3*tau
     for(let i=before;i<Math.floor(angle*12/tau);i++)audio.engine?.cog()
     if(angle>=3*tau)finishLens()
   }
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
   if(e.pointerId===pressed){pressed=-1;tiltTarget=0;fog.end()}
 }
 function play(t:number,dt:number){
   const w=canvas.clientWidth,h=canvas.clientHeight,r=devicePixelRatio
   if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}
   size=Math.min(w,h);left=(w-size)/2;top=(h-size)/2
   if(!art[bg[0]])return
   if(transition>=0&&t-transition>.42&&to!==state.room){
     state.room=to;spawn()
     if(!to){x=.86;y=.45;face=-1}
     save()
     if(to===1&&state.lens===3&&!state.shell)visit(sealVisit,sealFeet,'nod',seal)
   }
   if(transition>=0&&t-transition>.84)transition=-1
   if(bubble&&t>bubble){bubble=0;say(words[1])}
   if(t-last>20&&!effect&&!focus&&!book.open&&!state.shell)signal()
   const k=update(dt,t)
   c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);c.translate(left,top);c.scale(size,size)
   const image=art[bg[state.room]]
   paintSceneBackground(c,image,3,w>h)
   c.save();c.setTransform(r,0,0,r,0,0);c.globalAlpha=.55
   seaMist(c,w,h,t,true);c.restore()
   objects(t)
   if(state.room===1&&y>=sealFeet[1])drawSeal(t)
   hero(t,k)
   if(state.room===1&&y<sealFeet[1])drawSeal(t)
   oceanFront(c,state.room,y,image)
   if(t-flash<1.2)halo(.5,.43,.42,1-(t-flash)/1.2)
   if(flight){
     const p=unit((t-flyAt)/.96),box=rack.getBoundingClientRect()
     const u=mix(from[0],(box.right-22-left)/size,p),v=mix(from[1],(box.top+18-top)/size,p)-.112*Math.sin(Math.PI*p)
     halo(u,v,.065);sprite(flight,u,v,.077-.036*p)
     if(p===1){flight='';if(state.shell)card.finish()}
   }
   if(focus){
     if(focus==='pour'){
       tilt=mix(tilt,tiltTarget,1-Math.exp(-10*dt))
       if(pressed>=0&&fullAt<0&&tilt>.32){
         fill=unit(fill+dt*tilt/1.66)
         if(t-sound>.22){audio.engine?.pour();sound=t}
         if(fill>=1){fullAt=t;tiltTarget=0;audio.engine?.glass(2)}
       }
       if(fullAt>=0&&t-fullAt>.68)finishLens()
     }
     if(focus){
       c.save()
       if(focus==='pour'&&fullAt>=0)c.globalAlpha=1-unit((t-fullAt-.35)/.33)
       closeup(t)
       c.restore()
     }
   }
   if(transition>=0){c.fillStyle='rgba(25,47,65,'+unit(1-Math.abs((t-transition)/.42-1))+')';c.fillRect(-left/size,-top/size,w/size,h/size)}
   text.style.opacity=focus?'0':String(unit((until-t)*2))
 }
 return {enter,leave,signal,play,album,get active(){return active},get collected(){return seen!==0||card.available()}}
}



