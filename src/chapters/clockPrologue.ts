export const prologueLines=[
 ['风停在沉睡的钟楼前，','薄尘盖住了时间的刻度。'],
 ['提一盏微光，穿过安静的回廊，','去唤醒钟声，也去点亮远方的麦田。'],
]
const unit=(n:number)=>Math.max(0,Math.min(1,n))
const ease=(n:number)=>unit(n)**2*(3-2*unit(n))

export function clockPrologue(canvas:HTMLCanvasElement,finish:()=>void){
 const overlay=document.createElement('section')
 overlay.id='clockPrologue';overlay.hidden=true;overlay.setAttribute('aria-label','序章')
 overlay.innerHTML='<div class="prologue-mist" aria-hidden="true"></div><div class="prologue-copy poetic-narrative-text" aria-live="polite"><i aria-hidden="true"></i><span></span><span></span></div><button type="button">点击跳过 &gt;</button>'
 document.body.append(overlay)
 const mist=overlay.querySelector<HTMLElement>('.prologue-mist')!
 const copy=overlay.querySelector<HTMLElement>('.prologue-copy')!
 const spans=[...copy.querySelectorAll('span')]
 const skip=overlay.querySelector('button')!
 let group=0,started=0,transition=-1
 const now=()=>performance.now()/1000
 function show(t:number){
   started=t;overlay.dataset.group=String(group+1)
   spans.forEach((span,i)=>{span.textContent=prologueLines[group][i]})
 }
 function next(t:number){if(group===0){group++;show(t)}else reveal(t)}
 function reveal(t:number){
   if(transition>=0)return
   transition=t;skip.hidden=true;copy.style.opacity='0'
 }
 overlay.onclick=e=>{if(e.target===skip||transition>=0)return;const t=now();if(t-started<2.2)started=t-2.2;else next(t)}
 skip.onclick=e=>{e.stopPropagation();reveal(now())}
 function start(){
   group=0;transition=-1;overlay.hidden=false;skip.hidden=false;copy.style.opacity='1'
   canvas.classList.add('prologue-tower');canvas.style.setProperty('--reveal','0')
   show(now())
   tick(started)
 }
 function tick(t:number){
   if(overlay.hidden)return
   if(transition>=0){
     const p=ease((t-transition)/1.28)
     canvas.style.setProperty('--reveal',String(p));mist.style.opacity=String(1-p)
     if(p===1){
       overlay.hidden=true;canvas.classList.remove('prologue-tower')
       finish()
     }
     return
   }
   const a=t-started
   if(a>=4.82){next(t);return}
   const fade=1-ease((a-4)/.82)
   spans.forEach((span,i)=>{
     const p=ease((a-i)/1.2)
     span.style.opacity=String(p*fade)
     span.style.transform='translateY('+10*(1-p)+'px)'
     span.style.filter='blur('+4*(1-p)+'px)'
   })
   copy.style.opacity='1';mist.style.opacity='1'
 }
 return {start,tick,get active(){return !overlay.hidden}}
}
