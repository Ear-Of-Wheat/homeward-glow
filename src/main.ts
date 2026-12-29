import {clockPrologue} from './chapters/clockPrologue'
import {homeward,finaleStars} from './chapters/chapter5'
import {finaleTitle,finaleSubtitle} from './chapters/finaleText'
import {conservatory,gardenPollen} from './chapters/chapter4'
import {gardenTitle,gardenSubtitle} from './chapters/gardenText'
import {lighthouse,seaMist} from './chapters/chapter3'
import {chapterTwo} from './chapters/chapter2'
import {postcards} from './ui/Postcard'
import {Capacitor} from '@capacitor/core'
if(import.meta.env.PROD&&!Capacitor.isNativePlatform()&&'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(console.warn)
}
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false})
import '../style.css'
import {chapter1 as act} from './chapters/chapter1'
import {loadAssets} from './engine/AssetLoader'
import {ViewportScaler} from './engine/ViewportScaler'

const canvas=document.querySelector('canvas')!
const ctx=canvas.getContext('2d')!
const view=new ViewportScaler(canvas)
const menu=document.querySelector('main')!
const hud=document.querySelector('aside')!
const poem=document.querySelector<HTMLElement>('#poem')!
const toast=document.querySelector('output')!
let timer=0
function tell(message:string){
  toast.classList.remove('verse');toast.value=message
  clearTimeout(timer)
  timer=window.setTimeout(()=>toast.value='',2300)
}
import {AudioManager} from './audio/AudioManager'
const audio=new AudioManager()
function unlock(){
  const firstGesture=!audio.engine
  try{audio.unlock().catch(()=>tell('请再轻点画面开启声音'));if(firstGesture&&!menu.hidden)audio.engine?.preview(choice)}
  catch{tell('浏览器未能开启声音')}
}
window.addEventListener('pointerdown',unlock,true)
window.addEventListener('touchend',unlock,{passive:true})
async function cover(){
  for(const ext of ['jpg','png']){
    const img=new Image()
    img.src='./assets/bg_title_screen.'+ext
    try{await img.decode();return img}catch{continue}
  }
}
const [images,title]=await Promise.all([loadAssets(),cover()])
let drift=0
menu.onpointermove=e=>mouse=e.clientX/view.width-.5
const chooser=[...menu.querySelectorAll<HTMLButtonElement>('#chapters button')]
const start=document.querySelector<HTMLButtonElement>('#start')!
const continueJourney=document.querySelector<HTMLButtonElement>('#continueJourney')!
const prologue=clockPrologue(canvas,()=>{hud.hidden=false;place.textContent=clockTitle;lastAction=now()})
const coast=new Image();coast.src='./assets/chapter3/bg_starry_shoal_3a.png'
const finaleCover=new Image();finaleCover.src='./assets/chapter5/bg_wheat_ferry_5a.png'
const gardenCover=new Image();gardenCover.src='./assets/chapter4/bg_conservatory_porch_4a.png'
const teaCover=new Image()
teaCover.src='./assets/chapter2/bg_teahouse_2b.png'
let choice=0,blendStart=-1,previewBirdAt=0
let weights=[1,0,0,0,0,0],from=[...weights]
menu.dataset.choice='0'
chooser.slice(0,6).forEach((button,i)=>button.onclick=()=>{
  unlock()
  if(i===choice)return
  from=[...weights];blendStart=performance.now()/1000;choice=i;previewBirdAt=blendStart+18
  menu.dataset.choice=String(i)
  menu.querySelector('h1')!.textContent=i===5?finaleTitle:i===4?gardenTitle:i===3?'第三幕 · 潮落星光灯塔':i===2?'第二幕 · 雨夜檐下茶亭':i===1?'第一幕 · 晨雾旧钟楼':'微光归途'
  menu.querySelector('small')!.textContent=i===5?finaleSubtitle:i===4?gardenSubtitle:i===3?'ACT III · THE STARLIGHT LIGHTHOUSE':i===2?'ACT II · THE RAINY TEA PAVILION':i===1?'ACT I · THE MISTY CLOCKTOWER':'HOMEWARD GLOW'
  chooser.slice(0,6).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
  start.textContent=i?'进入本幕':'序章 / 重新开始'
  audio.engine?.preview(i)
})
function titleScreen(t:number){
  if(choice===4&&t>previewBirdAt&&audio.engine){previewBirdAt=t+19;audio.engine.gardenBird(.44)}
  const {width:w,size:h}=view
  const p=ease((t-blendStart)/(choice>=3?.6:.8))
  weights=from.map((n,i)=>mix(n,i===choice?1:0,p))
  drift+=(mouse-drift)*.04
  const covers=[title??images.bg_clocktower,images.bg_clocktower,teaCover.naturalWidth?teaCover:images.bg_clocktower,coast.naturalWidth?coast:images.bg_clocktower,gardenCover.naturalWidth?gardenCover:images.bg_clocktower,finaleCover.naturalWidth?finaleCover:images.bg_clocktower]
  let total=0
  ctx.save()
  covers.forEach((bg,i)=>{
    const amount=weights[i]
    if(!amount)return
    total+=amount
    ctx.globalAlpha=amount/total
    const k=Math.max(w/bg.width,h/bg.height)*1.012
    ctx.drawImage(bg,(w-bg.width*k)/2+drift*w*.008,(h-bg.height*k)/2+Math.sin(t*.42)*h*.003,bg.width*k,bg.height*k)
  })
  if(weights[5]){ctx.globalAlpha=weights[5];finaleStars(ctx,w,h,t)}
  if(weights[4]){ctx.globalAlpha=weights[4];gardenPollen(ctx,w,h,t)}
  if(weights[3]){ctx.globalAlpha=weights[3];seaMist(ctx,w,h,t)}
  if(weights[1]){
    ctx.globalAlpha=weights[1]*(.51+.09*Math.sin(t))
    const g=ctx.createRadialGradient(.24*w,.28*h,0,.24*w,.28*h,.83*w)
    g.addColorStop(0,'#fffde7');g.addColorStop(1,'#e0edf500')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  }
  if(weights[2]){
    ctx.globalAlpha=weights[2];ctx.strokeStyle='#d5f3ff72';ctx.lineWidth=1;ctx.beginPath()
    for(let i=0;i<155;i++){
      const v=(i*.372+t*(.41+i%6*.056))%1,u=(i*.618%1)*(w+60)-60*v
      ctx.moveTo(u,h*v);ctx.lineTo(u-3,h*v+18)
    }
    ctx.stroke()
    for(let i=0;i<28;i++){
      const a=w*(i*.618%1)+14*Math.sin(t+i),b=h*(.34+.54*(i*.357%1))+12*Math.cos(t*.8+i)
      ctx.globalAlpha=weights[2]*(.52+.45*Math.sin(t*1.8+i))
      ctx.fillStyle='#ffe29a';ctx.shadowBlur=11;ctx.shadowColor='#ff940f'
      ctx.beginPath();ctx.arc(a,b,2.3,0,7);ctx.fill()
    }
  }
  ctx.restore()
}
const sky=document.createElement('canvas')
const tower=document.createElement('canvas')
tower.width=tower.height=1024
const tc=tower.getContext('2d')!
tc.drawImage(images.bg_clocktower,0,0,1024,1024)
tc.fillStyle='#a9cbef25';tc.fillRect(0,0,1024,1024)
tc.globalCompositeOperation='destination-in'
const edges=tc.createLinearGradient(0,0,1024,0)
edges.addColorStop(0,'transparent');edges.addColorStop(.105,'white')
edges.addColorStop(.895,'white');edges.addColorStop(1,'transparent')
tc.fillStyle=edges;tc.fillRect(0,0,1024,1024)
const warmTower=document.createElement('canvas')
warmTower.width=warmTower.height=1024
const wt=warmTower.getContext('2d')!
wt.drawImage(images.bg_clocktower,0,0,1024,1024)
wt.fillStyle='#ffcc662e';wt.fillRect(0,0,1024,1024)
wt.globalCompositeOperation='screen'
const light=wt.createRadialGradient(184,114,0,184,114,900)
light.addColorStop(0,'#fff3aa99');light.addColorStop(1,'#ffd67700')
wt.fillStyle=light;wt.fillRect(0,0,1024,1024)
wt.globalCompositeOperation='destination-in';wt.fillStyle=edges;wt.fillRect(0,0,1024,1024)
// Blend the square illustration into the existing cloud backdrop when the camera pulls back.
const softTower=document.createElement('canvas')
softTower.width=softTower.height=1024
const soft=softTower.getContext('2d')!
soft.drawImage(tower,0,0)
soft.globalCompositeOperation='destination-in'
const rim=soft.createLinearGradient(0,0,0,1024)
rim.addColorStop(0,'transparent');rim.addColorStop(.052,'white')
rim.addColorStop(.94,'white');rim.addColorStop(1,'transparent')
soft.fillStyle=rim;soft.fillRect(0,0,1024,1024)
let x=0,y=0,tx=0,ty=0,lx=0,ly=0,vx=0,vy=0,face=1,phase=0
let ripple=-1,shake=-1,mouse=0,pan=0,muted=false
function backdrop(){
  view.resize()
  const {width:w,size:h}=view
  sky.width=canvas.width;sky.height=canvas.height
  const c=sky.getContext('2d')!
  c.scale(devicePixelRatio,devicePixelRatio)
  const bg=images.bg_clocktower
  const gradient=c.createLinearGradient(0,0,0,h)
  gradient.addColorStop(0,'#cbdde1')
  gradient.addColorStop(.53,'#faefdc')
  gradient.addColorStop(1,'#eadfcd')
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
  const sun=c.createRadialGradient(w*.15,h*.18,0,w*.15,h*.18,h*.63)
  sun.addColorStop(0,'#fff8df');sun.addColorStop(1,'#fff3d800')
  c.fillStyle=sun;c.fillRect(0,0,w,h)
  const puff=document.createElement('canvas')
  puff.width=250;puff.height=360
  const pc=puff.getContext('2d')!
  pc.drawImage(bg,0,bg.height*.56,bg.width*.117,bg.height*.2,0,0,250,360)
  pc.globalCompositeOperation='destination-in'
  pc.scale(1,1.44)
  const mask=pc.createRadialGradient(125,125,20,125,125,125)
  mask.addColorStop(0,'white');mask.addColorStop(1,'transparent')
  pc.fillStyle=mask;pc.fillRect(0,0,250,250)
  c.globalAlpha=.38
  for(let i=0;i<2*w/h+2;i+=.22){
    c.drawImage(puff,(i*.5-.35)*h,(.29+.08*Math.sin(i*8))*h,h*.6,h*.72)
    c.drawImage(puff,(i*.5-.26)*h,(.62+.09*Math.cos(i*7))*h,h*.5,h*.65)
  }
  x=view.clamp(x);tx=view.clamp(tx);lx=view.clamp(lx)
}
backdrop()
window.addEventListener('resize',backdrop)
const clockSave='maisui.clock.route.v1'
function lastChapter(){
  try{
    const latest=Number(localStorage.getItem('maisui.latest'))
    if(Number.isInteger(latest)&&latest>=1&&latest<=5)return latest
    const checkpoints=[clockSave,'maisui.tea.route.v1','maisui.lighthouse.v1','maisui.garden.route.v1','maisui.finale.route.v1']
    for(let i=5;i>=1;i--){
      if(localStorage.getItem(checkpoints[i-1])||localStorage.getItem('maisui.chapter'+i+'.v1'))return i
    }
  }catch{}
  return 0
}
function enter(resume=false,intro=false){
  unlock();remember(1);resetClock();menu.hidden=true;hud.hidden=intro;tell('')
  x=tx=view.clamp(act.spawn[0]);y=ty=act.spawn[1]
  lx=x+.044;ly=y-.061;vx=vy=phase=mouse=pan=0;face=1;ripple=shake=-1
  poem.hidden=true
  if(resume)restoreClock()
  if(intro)prologue.start()
  else {
    place.textContent=clockTitle
    if(!stage){void poem.offsetWidth;poem.hidden=false}
  }
  persistClock()
}
function openChapter(chapter:number,resume:boolean){
  if(chapter===5)enterFinale(resume)
  else if(chapter===4)enterGarden(resume)
  else if(chapter===3)enterSea(resume)
  else if(chapter===2)enterTea(resume)
  else enter(resume)
}
function refreshContinue(){continueJourney.hidden=lastChapter()===0}
refreshContinue()
continueJourney.onclick=()=>{
  const chapter=lastChapter()
  if(chapter)openChapter(chapter,true)
}
start.onclick=()=>{if(choice===0)enter(false,true);else openChapter(choice,false)}
function remember(n:number){
  audio.engine?.preview(-1)
  try{localStorage.setItem('maisui.latest',String(n))}catch{}
}
const cards=postcards(images,()=>audio.engine?.turn(),tell,{chapter:1,next:{label:'去茶亭',go:enterTea}})
function enterFinale(resume=false){
  unlock();remember(5);resetClock();tell('');menu.hidden=poem.hidden=true;hud.hidden=false
  finale.enter(resume)
}
function enterGarden(resume=false){
  unlock();remember(4);resetClock();tell('');menu.hidden=poem.hidden=true;hud.hidden=false
  garden.enter(resume)
}
function enterSea(resume=false){
  unlock();remember(3);resetClock();tell('');menu.hidden=poem.hidden=true;hud.hidden=false
  sea.enter(resume)
}
function enterTea(resume=false){
  unlock();remember(2);resetClock();tell('');menu.hidden=poem.hidden=true;hud.hidden=false
  teaScene.enter(resume)
}

document.querySelector('#album')!.addEventListener('click',()=>teaScene.album(sea,garden,finale))
function control(title:string,d:string,action:()=>void){
  const btn=document.createElement('button')
  btn.title=title;btn.setAttribute('aria-label',title)
  btn.innerHTML='<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
  btn.onclick=action;hud.append(btn)
  return btn
}
const volume=control('静音','M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',()=>{
  muted=!muted;audio.mute(muted);try{localStorage.setItem('maisui.mute',String(muted))}catch{};volume.setAttribute('aria-pressed',String(muted))
  volume.style.opacity=muted?'.48':'1';tell(muted?'已静音':'已取消静音')
})
try{muted=localStorage.getItem('maisui.mute')==='true'}catch{}
audio.mute(muted)
volume.setAttribute('aria-pressed',String(muted))
volume.style.opacity=muted?'.48':'1'
control('风灯微光','M9 6V4Q12 0 15 4V6M6 6H18L16 18H8ZM12 18V22M12 10V14',()=>finale.active?finale.signal():garden.active?garden.signal():sea.active?sea.signal():teaScene.active?teaScene.signal():signal())
function returnHome(){
  if(finale.active)finale.leave()
  if(garden.active)garden.leave()
  if(sea.active)sea.leave()
  if(teaScene.active)teaScene.leave()
  resetClock();refreshContinue();audio.engine?.preview(choice);menu.hidden=false;poem.hidden=hud.hidden=true;tell('')
}
control('返回主界面','M2 11L12 3L22 11M5 9V21H10V14H14V21H19V9',returnHome)
control('重置本幕','M4 5V11H10M4 11A8.5 8.5 0 1 1 5 17',()=>finale.active?finale.enter():garden.active?garden.enter():sea.active?sea.enter():teaScene.active?teaScene.reset():enter())
const paving=new Path2D()
act.paving.forEach(([a,b])=>paving.lineTo(a,b));paving.closePath()
import {FogScratchLayer} from './engine/FogScratchLayer'
const fog=new FogScratchLayer('clockDust')
const [cx,cy]=act.dial,[rx,ry]=act.rope,[bx,by]=act.bird
const radius=act.radius
const bag=document.createElement('div')
bag.id='bag';bag.title='旅人行囊'
bag.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 6V4Q12 1 15 4V6M5 11Q5 6 9 6H15Q19 6 19 11V20H5ZM5 12Q12 16 19 12M12 13V16"/></svg>'
hud.append(bag)
const teaScene=chapterTwo(images,audio,cards,tell,()=>{teaScene.leave();enterSea(true)})
const place=document.querySelector<HTMLElement>('#place')!
const clockTitle='第一幕 · 晨雾旧钟楼'
const sea=lighthouse(images,audio,tell,()=>{sea.leave();enterGarden(true)})
const garden=conservatory(images,audio,tell,()=>{garden.leave();enterFinale(true)})
const finale=homeward(images,audio,tell,returnHome)
const now=()=>performance.now()/1000
const unit=(v:number)=>Math.min(1,Math.max(0,v))
const ease=(v:number)=>unit(v)**2*(3-2*unit(v))
const mix=(a:number,b:number,p:number)=>a+(b-a)*p
function arc(a:number,b:number,c:number,p:number){return mix(mix(a,b,p),mix(b,c,p),p)}
let stage=0,drag=-1,pull=0,startY=0,changed=0,lastAction=0,hint=-10
let scale=1,zoom=0,topEdge=0,leftEdge=0,finalLayer=false
const flights=new Map<number,number>()
let source=[0,0],received=false
type ClockPoint=[number,number]
const staircase:ClockPoint[]=[[.451,.757],[.440,.716],[.443,.673],[.463,.647],[.474,.625]]
let walkingStairs:ClockPoint[]=[],bellWalk=false,bellReadyAt=-1,highStep=0
let dust:{x:number,y:number,t:number,drift:number}[]=[]
function persistClock(){
  try{localStorage.setItem(clockSave,JSON.stringify({stage,leaves:[...flights.keys()]}))}catch{}
}
function restoreClock(){
  try{
    const saved=JSON.parse(localStorage.getItem(clockSave)||'null')
    if(!saved||!Number.isInteger(saved.stage)||saved.stage<1||saved.stage>4)return
    const t=now()
    for(const i of saved.leaves??[])if([0,1,2].includes(i))flights.set(i,t-2)
    rang=t-7
    advance(saved.stage,t,false)
    if(stage===4){received=true;bag.className='full';bag.title='旅人行囊 · 微光羽毛';canvas.dataset.stage='complete'}
  }catch{}
}
function startBellWalk(t:number){
  if(bellWalk)return
  bellWalk=true;bellReadyAt=-1;walkingStairs=[...staircase]
  ;[tx,ty]=walkingStairs.shift()!
  lastAction=t
}
function verse(text:string){
  poem.hidden=true;tell(text)
  clearTimeout(timer);toast.classList.add('verse')
  timer=window.setTimeout(()=>tell(''),2500)
}
function advance(next:number,t:number,feedback=true){
  stage=next;changed=lastAction=t;hint=-10
  canvas.dataset.stage=String(next)
  audio.engine?.progress(next)
  if(next>0)persistClock()
  if(!feedback)return
  if(next===1)verse('雾散了一点，原来天已经亮了。')
  if(next===2)verse('遗落在秋天里的光，一片也没有丢。')
  if(next===3){
    tx=x;ty=y;face=x>cx?-1:1
    audio.engine?.bell()
    verse('停住的时间，又开始呼吸了。')
  }
}
function resetClock(){
  place.textContent=''
  cards.cancel()
  delete canvas.dataset.hint
  drag=-1;pull=zoom=0;flights.clear();fog.reset()
  walkingStairs=[];bellWalk=false;bellReadyAt=-1;highStep=0;dust=[]
  finalLayer=received=false;bag.className='';bag.title='旅人行囊'
  advance(0,now())
}
function scratch(a:number,b:number){
  if(Math.hypot(a-cx,b-cy)>radius*1.4){fog.end();return}
  lastAction=now();audio.engine?.wind()
  if(dust.length<44)for(let i=0;i<2;i++)dust.push({x:a,y:b,t:lastAction,drift:Math.random()-.5})
  const cleared=fog.erase((a-cx)/radius,(b-cy)/radius)
  canvas.dataset.dustCleared=String(cleared)
  if(cleared>=.85){
    drag=-1;advance(1,lastAction)
  }
}
function halo(a:number,b:number,r:number,opacity:number){
  ctx.save();ctx.globalAlpha*=opacity
  const g=ctx.createRadialGradient(a,b,0,a,b,r)
  g.addColorStop(0,'#fffbd5');g.addColorStop(.4,'#ffdc78a0');g.addColorStop(1,'#ffcc5300')
  ctx.fillStyle=g;ctx.fillRect(a-r,b-r,2*r,2*r);ctx.restore()
}
function ring(a:number,b:number,r:number,opacity:number){
  ctx.save();ctx.globalAlpha*=opacity;ctx.strokeStyle='#ffce57';ctx.lineWidth=.0025
  ctx.shadowColor='#fff9a8';ctx.shadowBlur=7
  ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.stroke();ctx.restore()
}
function leaf(i:number,t:number){
  const [a,b]=act.leaves[i]
  return [a,b+.004*Math.sin(t*2+i)]
}
function feather(t:number){
  const p=unit((t-changed-.85)/3.25)
  return [bx-.059*p-.018*Math.sin(p*9),by-.034+.103*p-.044*Math.sin(Math.PI*p)+.004*Math.sin(3*t)]
}
function target(t:number){
  if(stage===0)return act.dial
  if(stage===1){
    const i=act.leaves.findIndex((_,i)=>!flights.has(i))
    if(i>=0)return leaf(i,t)
  }
  if(stage===2)return [rx,ry+act.ropeLength*.85+pull]
  if(stage===3)return feather(t)
}
function signal(){
  if(stage<4){hint=lastAction=now();canvas.dataset.hint=String(hint)}
}
function clock(t:number){
  const age=t-changed,elapsed=stage>=3?t-rang:0
  if(stage===1&&flights.size===3&&[...flights.values()].every(s=>t-s>=.88))advance(2,t)
  const count=[...flights.values()].filter(s=>t-s>.78).length
  if(count)halo(cx,cy,.085,.14*count)
  for(const [key,len,rotation,axis] of [['clock_hand_hour',.036,Math.PI+elapsed*.016,226/263],['clock_hand_minute',.048,elapsed*.192,306/338]] as const){
    const img=images[key],w=len*img.width/img.height
    ctx.save();ctx.translate(cx,cy);ctx.rotate(rotation)
    ctx.drawImage(img,-w/2,-len*axis,w,len);ctx.restore()
  }
  if(!stage||stage===1&&age<.86){
    ctx.save();ctx.globalAlpha=stage?1-ease(age/.86):1
    ctx.drawImage(fog.canvas,cx-radius,cy-radius,2*radius,2*radius);ctx.restore()
  }
  dust=dust.filter(p=>t-p.t<.86)
  for(const p of dust){
    const life=(t-p.t)/.86
    ctx.fillStyle='rgba(243,220,163,'+(.65*(1-life))+')'
    ctx.beginPath();ctx.arc(p.x+p.drift*life*.048,p.y-life*.027,.0014+.001*life,0,7);ctx.fill()
  }
  if(stage===1&&age<1.4){
    const p=ease(age/1.4),offset=cx+mix(-radius*1.7,radius*1.7,p)
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,radius,0,7);ctx.clip()
    ctx.globalCompositeOperation='screen'
    ctx.translate(offset,cy);ctx.rotate(-.35)
    const sweep=ctx.createLinearGradient(-.027,0,.027,0)
    sweep.addColorStop(0,'#ffe3a900');sweep.addColorStop(.5,'#ffe9aabd');sweep.addColorStop(1,'#ffd58100')
    ctx.fillStyle=sweep;ctx.fillRect(-.027,-.1,.054,.2);ctx.restore()
  }
  if(stage===1)act.leaves.forEach((_,i)=>{
    const start=flights.get(i)
    const [a,b]=leaf(i,start??t),p=start===undefined?0:ease((t-start)/.88)
    const u=arc(a,(a+cx)/2+(a<cx?-.068:.068),cx,p),v=arc(b,cy-.092,cy,p)
    ctx.save();ctx.globalAlpha=ease(age/.55)
    halo(u,v,.048+.006*Math.sin(t*3+i),.78+.2*Math.cos(t*3+i))
    const size=.047*(1-p**4)
    if(size>0)sprite('obj_golden_leaf',u,v+size/2,size)
    if(start!==undefined&&t-start>.69)ring(cx,cy,.014+.12*(t-start-.69),1-unit((t-start-.69)/.5))
    ctx.restore()
  })
  if(stage>=2)drawRope(t,elapsed)
}

// Composite only the rope pixels so the arch itself keeps its painted texture.
const cord=document.createElement('canvas')
const ropeImage=images.obj_bell_rope
cord.width=ropeImage.width
cord.height=Math.round(ropeImage.height*.72)
const ropeCtx=cord.getContext('2d')!
ropeCtx.drawImage(ropeImage,0,ropeImage.height-cord.height,cord.width,cord.height,0,0,cord.width,cord.height)
ropeCtx.globalCompositeOperation='source-atop'
const archShade=ropeCtx.createLinearGradient(0,0,0,cord.height*.25)
archShade.addColorStop(0,'rgba(78,72,65,.55)')
archShade.addColorStop(1,'rgba(78,72,65,0)')
ropeCtx.fillStyle=archShade
ropeCtx.fillRect(0,0,cord.width,cord.height)

function drawRope(t:number,elapsed:number){
  const dropping=stage===2
  const drop=dropping?ease((t-changed)/.95):1
  const stretch=dropping?pull:Math.max(.006,pull)*Math.cos(elapsed*18)*Math.exp(-5*elapsed)
  const angle=dropping?.037*Math.sin(t*3):
    (.037*Math.sin(rang*3)*Math.cos(9*elapsed)+.103*Math.sin(9*elapsed))*Math.exp(-1.6*elapsed)
  const len=act.ropeLength+stretch
  const width=act.ropeLength*ropeImage.width/ropeImage.height
  ctx.save()
  ctx.translate(rx,ry)
  ctx.rotate(angle)
  ctx.globalAlpha=.9
  ctx.beginPath();ctx.rect(-width,0,width*2,len);ctx.clip()
  ctx.drawImage(cord,-width/2,len*(drop-1),width,len)
  ctx.restore()
}
let rang=0
function point(e:PointerEvent){return [(e.clientX-leftEdge)/scale-pan,(e.clientY-topEdge)/scale]}
canvas.onpointermove=e=>{
  mouse=e.clientX/view.width-.5
  if(e.pointerId!==drag)return
  const [a,b]=point(e)
  if(stage===0)scratch(a,b)
  if(stage===2)pull=Math.min(.014,Math.max(0,b-startY))
}
canvas.onpointercancel=e=>{if(e.pointerId===drag){drag=-1;pull=0;fog.end()}}
canvas.onpointerup=e=>{
  if(e.pointerId!==drag)return
  drag=-1;fog.end()
  if(stage===2)startBellWalk(now())
}
const hit=document.createElement('canvas').getContext('2d')!
canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||prologue.active||bellWalk||walkingStairs.length)return
  const [a,b]=point(e),t=now()
  lastAction=t;hint=-10
  if(stage===3&&t-rang>.85){
    source=feather(t)
    if(Math.hypot(a-source[0],b-source[1])<Math.max(.045,23/scale)){
      audio.engine?.gift();advance(4,t);return
    }
  }
  if((!stage&&Math.hypot(a-cx,b-cy)<.076)||(stage===2&&Math.abs(a-rx)<.038&&b>ry-.01&&b<ry+act.ropeLength+.022)){
    canvas.setPointerCapture(e.pointerId);drag=e.pointerId;startY=b
    if(!stage)scratch(a,b)
    return
  }
  if(stage===1){
    const i=act.leaves.findIndex(([u,v])=>Math.hypot(u-a,v-b)<Math.max(.038,23/scale))
    if(i>=0&&!flights.has(i)){
      audio.engine?.leaf(flights.size);flights.set(i,t);persistClock();return
    }
  }
  if(Math.hypot(a-bx,b-by+.023)<.031){shake=t;return}
  if(stage===3&&t-rang<4.1)return
  if(hit.isPointInPath(paving,a,b)&&hit.isPointInPath(paving,view.clamp(a),b)){
    if(highStep>0){
      walkingStairs=[...staircase.slice(0,-1).reverse(),[view.clamp(a),b]]
      ;[tx,ty]=walkingStairs.shift()!
    }else{tx=view.clamp(a);ty=b}
    ripple=t;audio.engine?.drop()
  }
}

function sprite(key:string,a:number,b:number,height:number,anchor=.5,dir=1,angle=0){
  const img=images[key],w=height*img.width/img.height
  ctx.save();ctx.translate(a,b);ctx.rotate(angle);ctx.scale(dir,1)
  ctx.drawImage(img,-w*anchor,-height,w,height);ctx.restore()
}
function shadow(a:number,b:number,r:number){
  ctx.fillStyle='#50361e48';ctx.beginPath();ctx.ellipse(a,b,r,r*.24,0,0,7);ctx.fill()
}
// Normalize transparent margins once so both boot contacts share the same pivot.
function pose(key:string,feet:number){
  const img=images[key]
  const frame=document.createElement('canvas')
  frame.width=Math.ceil(img.width*1.36);frame.height=img.height
  frame.getContext('2d')!.drawImage(img,frame.width*.5-img.width*feet,-img.height*.032)
  return frame
}
const lookup=pose('maisui_lookup',.65)
const idle=pose('maisui_idle',.65),walk=pose('maisui_walk',.66)
function traveller(dt:number,h:number,t:number){
  const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy)
  const moving=d>.00001
  if(moving){
    const step=Math.min(d,dt*.078)
    if(Math.abs(dx)>.001)face=Math.sign(dx)
    x+=dx*step/d;y+=dy*step/d
    const prev=phase
    phase+=dt/.18
    if(Math.floor(phase/2)>Math.floor(prev/2)||step===d&&phase%2>1)audio.engine?.step()
    if(step===d){
      if(walkingStairs.length)[tx,ty]=walkingStairs.shift()!
      else if(bellWalk)bellReadyAt=t
    }
  }else phase=0
  const hold=bellWalk&&bellReadyAt>=0?unit((t-bellReadyAt)/.46):0
  if(hold>0){
    pull=ease(hold)*.014
    if(hold===1){bellWalk=false;bellReadyAt=-1;rang=t;advance(3,t)}
  }
  const lift=Math.sin(phase*Math.PI/2)**2*Math.min(1,d/.011)
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(.027*(1-.12*lift),.0068*(1-.12*lift))
  const shade=ctx.createRadialGradient(0,0,.48,0,0,1)
  shade.addColorStop(0,'rgba(74,66,60,.28)');shade.addColorStop(1,'rgba(74,66,60,0)')
  ctx.globalAlpha=1-lift*.26
  ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2)
  ctx.restore()
  const img=stage>=3&&!moving?lookup:phase%2>=.5&&phase%2<1.5?walk:idle
  highStep=unit((staircase[0][1]-y)/(staircase[0][1]-staircase[4][1]))
  const height=(.12+(moving?0:.0012*Math.sin(t*2.6)))*mix(1,.82,highStep),width=height*img.width/img.height
  ctx.save();ctx.translate(x,y-2.35*lift/h);ctx.scale(face,1);ctx.rotate(.07*Math.sin(Math.PI*hold))
  ctx.drawImage(img,-width*.5,-height*.95,width,height);ctx.restore()
}

function awakening(t:number){
  if(stage<3)return
  const elapsed=t-rang
  if(!finalLayer&&elapsed>1.5){
    finalLayer=true;audio.engine?.progress(4);audio.engine?.chirp()
  }
  for(let i=0;i<3;i++){
    const p=(elapsed-i*.37)/2.4
    if(p>=0&&p<1)ring(cx,cy,.052+.49*p,(1-p)*.95)
  }
  for(let i=0;i<5;i++){
    const p=(elapsed-.22*i)/5.4
    if(p<0||p>1)continue
    ctx.save();ctx.translate(.02+p,.255-.1*p+.036*Math.sin(i*4+p*4))
    const wing=.013*Math.sin(t*10+i)
    ctx.fillStyle='white';ctx.globalAlpha=.93*Math.sin(p*Math.PI)
    ctx.beginPath();ctx.moveTo(-.021,wing)
    ctx.quadraticCurveTo(-.009,wing-.004,0,0);ctx.quadraticCurveTo(.008,wing-.004,.021,wing)
    ctx.quadraticCurveTo(.008,wing+.003,0,.006);ctx.closePath();ctx.fill();ctx.restore()
  }
}
function bird(t:number){
  const p=stage>=3?ease((t-rang)/.8):0
  const jump=.012*Math.max(0,Math.sin(t*7))*p
  shadow(bx,by,.023-jump*.36)
  ctx.save();ctx.globalAlpha=1-p
  sprite('bird_idle',bx,by,.049,.5,-1,.17*Math.sin((t-shake)*26)*Math.exp(-6*Math.max(0,t-shake)))
  ctx.globalAlpha=p
  if(p){
    sprite('bird_sing',bx,by-jump,.056)
    ctx.fillStyle='#c78d26';ctx.scale(.001,.001);ctx.font='19px serif'
    for(let i=0;i<3;i++){
      const f=(t*.67+i/3)%1
      ctx.globalAlpha=p*Math.sin(Math.PI*f)
      ctx.fillText('♪',1000*(bx-.023+.015*Math.sin(t+i)),1000*(by-.054-.058*f))
    }
  }
  ctx.restore()
}
function gift(t:number){
  if(stage<3||t-rang<.85||received)return
  let [u,v]=stage===3?feather(t):source
  const p=stage===4?ease((t-changed)/1.12):0
  if(stage===4){
    const box=bag.getBoundingClientRect()
    u=arc(u,u-.13,(box.left+box.width/2-leftEdge)/scale-pan,p)
    v=arc(v,v-.46,(box.top+box.height/2-topEdge)/scale,p)
    if(p===1){
      received=true;bag.className='full';bag.title='旅人行囊 · 微光羽毛'
      canvas.dataset.stage='complete'
      cards.finish()
      return
    }
  }
  ctx.save();ctx.globalAlpha=ease((t-rang-.85)/.42)
  halo(u,v,.057,.92)
  const size=.057-.028*p
  sprite('item_feather',u,v+size*.5,size,.5,1,.16*Math.sin(t*3))
  ctx.restore()
}
function lantern(t:number,dt:number){
  if(stage<4&&drag<0&&t-lastAction>=20)signal()
  const goal=target(t),p=unit((t-hint)/3.5)
  let u=x+.045*face,v=y-.056+.004*Math.sin(t*3)
  if(goal&&p<1){
    const weight=.79*Math.sin(Math.PI*p)**2
    u=mix(u,goal[0],weight);v=mix(v,goal[1],weight)
    const f=p*3%1
    ring(goal[0],goal[1],.032+.052*f,1-f)
  }
  vx+=((u-lx)*90-15*vx)*dt
  vy+=((v-ly)*90-15*vy)*dt
  lx+=vx*dt;ly+=vy*dt
  halo(lx,ly,.049+.005*Math.sin(t*3),1)
  sprite('obj_lantern',lx,ly+.021,.044,.5,1,-vx)
}
function scene(t:number,dt:number){
  const {size:h,width:w}=view
  zoom+=((stage===1?1:0)-zoom)*(1-Math.exp(-4.8*dt))
  scale=Math.min(h,w/mix(.405,.605,zoom))
  leftEdge=(w-scale)/2;topEdge=(h-scale)/2
  pan+=(mouse*.005+Math.sin(t*.55)*.0012-pan)*(1-Math.exp(-3*dt))
  ctx.save();ctx.translate(leftEdge,topEdge);ctx.scale(scale,scale);ctx.translate(pan,0)
  const warmth=stage>=3?ease((t-rang)/2):0
  ctx.drawImage(topEdge>.1?softTower:tower,0,0,1,1)
  if(warmth>0){
    ctx.globalAlpha=warmth;ctx.drawImage(warmTower,0,0,1,1);ctx.globalAlpha=1
  }
  const age=t-ripple
  if(age>=0&&age<.8){
    ctx.strokeStyle='rgba(255,255,255,'+(1-age/.8)+')';ctx.lineWidth=.002
    ctx.beginPath();ctx.ellipse(tx,ty,.065*age,.032*age,0,0,7);ctx.stroke()
  }
  clock(t);awakening(t);bird(t)
  traveller(dt,scale,t);lantern(t,dt)
  gift(t)
  ctx.restore()
}

let last=performance.now()
function frame(now:number){
  const dt=Math.min(.035,(now-last)/1000),t=now/1000
  last=now
  if(finale.active){finale.play(t,dt);requestAnimationFrame(frame);return}
  if(garden.active){garden.play(t,dt);requestAnimationFrame(frame);return}
  if(sea.active){sea.play(t,dt);requestAnimationFrame(frame);return}
  if(teaScene.active){teaScene.play(t,dt);requestAnimationFrame(frame);return}
  ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)
  if(menu.hidden)ctx.drawImage(sky,0,0,view.width,view.size)
  if(menu.hidden)scene(t,dt);else titleScreen(t)
  if(prologue.active)prologue.tick(t)
  ctx.globalAlpha=menu.hidden?1:1-weights[2]-weights[3]-weights[4]-weights[5];for(let i=0;i<66;i++){
    const a=(i*.618%1)*view.width+8*Math.sin(t*.55+i)
    const b=(1-(i*.371+t*.011)%1)*view.size
    ctx.fillStyle='rgba(255,239,174,'+(.54+.42*Math.sin(t+i))+')'
    ctx.beginPath();ctx.arc(a,b,1+i%4*.46,0,7);ctx.fill()
  }
  ctx.globalAlpha=1;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)












