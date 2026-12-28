import {credits,defaultWish,trimWish} from './finaleText'
export function wishPanel(onLaunch:(wish:string)=>void){
 const panel=document.createElement('dialog')
 panel.id='finaleWish';panel.setAttribute('aria-label','星愿天灯')
 panel.innerHTML='<button class="wish-close" aria-label="关闭">×</button><h2>写给星空的寄语</h2><button class="wish-lantern" aria-label="按住天灯向上滑动"><img alt="" src="./assets/chapter5/obj_sky_lantern.png"></button><label>寄语<input type="text" maxlength="48" placeholder="写一句寄语"></label><div class="wish-tools"><button>填入默认诗句</button><span>0 / 24</span></div><p>按住天灯，轻轻向上滑</p>'
 document.body.append(panel)
 const input=panel.querySelector('input')!, lantern=panel.querySelector<HTMLButtonElement>('.wish-lantern')!
 const counter=panel.querySelector('.wish-tools span')!
 let start=0,pointer=-1
 const update=()=>{input.value=trimWish(input.value);counter.textContent=Array.from(input.value).length+' / 24'}
 input.addEventListener('input',event=>{if(!(event as InputEvent).isComposing)update()})
 input.addEventListener('compositionend',update)
 function launch(){const wish=trimWish(input.value.trim());panel.close();onLaunch(wish)}
 lantern.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   pointer=e.pointerId;start=e.clientY;lantern.setPointerCapture(pointer)
 }
 window.addEventListener('pointermove',e=>{
   if(e.pointerId!==pointer||!panel.open)return
   const lift=Math.max(0,start-e.clientY)
   lantern.style.transform='translateY('+(-Math.min(lift,100))+'px)'
   if(lift>=Math.min(80,window.innerHeight*.17)){pointer=-1;launch()}
 })
 function release(e:PointerEvent){
   if(e.pointerId!==pointer)return
   pointer=-1;lantern.style.transform=''
 }
 window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release)
 lantern.addEventListener('lostpointercapture',release)
 lantern.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();launch()}}
 panel.querySelector<HTMLButtonElement>('.wish-close')!.onclick=()=>panel.close()
 panel.querySelector<HTMLButtonElement>('.wish-tools button')!.onclick=()=>{input.value=defaultWish;update()}
 panel.onclose=()=>{pointer=-1;lantern.style.transform=''}
 return {open(wish:string){input.value=wish;update();panel.showModal()},close(){panel.close()},get active(){return panel.open}}
}
export function finaleCredits(actions:{album:()=>void,save:()=>void,home:()=>void,replay:()=>void,quiet:()=>void}){
 const overlay=document.createElement('section')
 overlay.id='finaleCredits';overlay.hidden=true;overlay.setAttribute('aria-label','片尾')
 overlay.innerHTML='<div class="finale-lines" aria-live="polite"><i aria-hidden="true"></i><div></div></div><nav hidden><button>翻看五幕明信片纪念册</button><button>保存终章明信片</button><button>返回首页</button><button>重玩终幕</button></nav>'
 document.body.append(overlay)
 const lines=overlay.querySelector<HTMLDivElement>('.finale-lines')!,copy=lines.querySelector('div')!
 const nav=overlay.querySelector('nav')!,[album,save,home,replay]=nav.querySelectorAll('button')
 album.onclick=actions.album;save.onclick=actions.save;home.onclick=actions.home;replay.onclick=actions.replay
 let index=0,started=0,quiet=false
 function reset(t:number){index=0;started=t;quiet=false;nav.hidden=true;overlay.hidden=false;show()}
 function show(){
   overlay.dataset.screen=String(index+1)
   if(index<5){copy.className=index===4?'poetic-narrative-text finale-last-poem':'';copy.textContent=credits[index]}
   else{copy.className='finale-signature';copy.innerHTML='<h2>微 光 归 途</h2><small>HOMEWARD GLOW</small><p>制作人 · 麦穗</p>'}
 }
 function next(t:number){if(index<5){index++;started=t;show()}}
 overlay.onpointerup=e=>{if(!(e.target as HTMLElement).closest('button'))next(performance.now()/1000)}
 function tick(t:number){
   if(overlay.hidden)return
   if(t-started>=6.4)next(t)
   const age=t-started
   const opacity=Math.min(1,age/1.2)*(index===5?1:Math.max(0,Math.min(1,(5.8-age)/1)))
   lines.style.opacity=String(Math.max(0,opacity))
   lines.style.transform='translate(-50%,'+((1-Math.min(1,age/1.2))*10)+'px)'
   if(index===5&&age>=1.5&&!quiet){quiet=true;nav.hidden=false;actions.quiet()}
 }
 return {reset,tick,close(){overlay.hidden=true},get active(){return !overlay.hidden},dim(t:number){return index===5?Math.max(0,Math.min(1,(t-started)/1.7)):0}}
}
