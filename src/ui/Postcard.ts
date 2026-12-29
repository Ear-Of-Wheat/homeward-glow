import {finaleTitle,postcardWish} from '../chapters/finaleText'
import {gardenTitle} from '../chapters/gardenText'
import { Capacitor } from '@capacitor/core'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

type Art=Record<string,HTMLImageElement|HTMLCanvasElement>
const firstKey='maisui.chapter1.v1'
const firstFile='微光归途_第一幕_晨雾旧钟楼_明信片.png'
const firstTitle='第一幕 · 晨雾旧钟楼'
function today(){
  const d=new Date()
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('.')
}
function paper(height:number){
  const el=document.createElement('canvas')
  el.width=1200;el.height=height
  const c=el.getContext('2d')!
  const g=c.createLinearGradient(0,0,1200,height)
  g.addColorStop(0,'#fffdf4');g.addColorStop(1,'#f8ebd2')
  c.fillStyle=g;c.fillRect(0,0,1200,height)
  c.fillStyle='#945f2810'
  for(let i=0;i<height*96;i++)c.fillRect(Math.random()*1200,Math.random()*height,2,1)
  c.fillStyle='#66452c';c.strokeStyle='#be985a';c.lineWidth=2
  return c
}
function stamp(c:CanvasRenderingContext2D,date:string,second:boolean,third:boolean,fourth:boolean){
  c.save();c.translate(975,412);c.rotate(-.12)
  c.strokeStyle=c.fillStyle='#a84e35';c.globalAlpha=.85
  for(const r of [137,129,109]){
    c.lineWidth=r===137?4:2;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
  }
  if(fourth){
    for(let i=0;i<14;i++){
      c.save();c.translate(0,-28);c.rotate(i*Math.PI/7)
      c.stroke(new Path2D('M-8 -19 Q-21 -49 0 -67 Q21 -49 8 -19'));c.restore()
    }
    c.beginPath();c.arc(0,-28,23,0,Math.PI*2);c.stroke()
    for(let i=0;i<36;i++){c.rotate(Math.PI/18);c.fillRect(-1,-126,2,7)}
  }else if(third){
    for(let i=0;i<24;i++){c.rotate(Math.PI/12);c.fillRect(-2,-126,4,10)}
    c.lineWidth=3
    c.stroke(new Path2D('M-16 14 Q-103 -42 -55 -51 Q-40 -79 -22 -69 Q0 -91 22 -69 Q40 -79 55 -51 Q103 -42 16 14 Z M0 10 L-55 -51 M0 10 L-22 -69 M0 10 L22 -69 M0 10 L55 -51'))
  }else if(second){
    for(let i=0;i<32;i++){
      c.rotate(Math.PI/16)
      c.fill(new Path2D('M0 -127 Q-9 -112 0 -112 Q9 -112 0 -127'))
    }
    c.lineWidth=3
    c.beginPath();c.arc(0,-33,12,0,7);c.stroke()
    for(let i=0;i<6;i++){
      c.save();c.translate(0,-33);c.rotate(i*Math.PI/3)
      c.stroke(new Path2D('M-6 -11 C-43 -48 43 -48 6 -11'));c.restore()
    }
    c.stroke(new Path2D('M0 8 L0 31 Q14 4 39 8 Q30 26 0 31'))
  }else{
  for(let i=0;i<60;i++){
    c.rotate(Math.PI/30);c.fillRect(-1,-126,i%5?2:4,i%5?7:13)
  }
  c.lineWidth=3;c.lineCap='round'
  c.stroke(new Path2D('M-48 27 Q-35 -22 41 -82 Q67 -26 23 -5 L30 -16 Q8 12 -32 8 Q-49 -39 3 -64 L-4 -48 Q13 -76 41 -82 M-26 -6 L-28 -31 M-11 -21 L14 -27 M-34 11 L-3 8'))
  }
  c.textAlign='center';c.font='bold 32px Georgia,serif';c.fillText(date,0,61)
  c.restore()
}
function compose(images:Art,date:string,second:boolean,third:boolean,fourth:boolean,wish?:string){
  const title=wish!==undefined?finaleTitle:fourth?gardenTitle:third?'第三幕 · 潮落星光灯塔':second?'第二幕 · 雨夜檐下茶亭':firstTitle
  const front=paper(1200),back=paper(1200)
  front.save();front.translate(70,46);front.scale(1060,1060)
  if(wish!==undefined){
    front.drawImage(images.bg_home_cottage_5d,0,0,1,1)
    const glow=front.createRadialGradient(.55,.56,0,.55,.56,.36)
    glow.addColorStop(0,'#ffdb8664');glow.addColorStop(1,'#ffdb8600')
    front.fillStyle=glow;front.fillRect(.19,.2,.72,.72)
    front.fillStyle='#ffeab2'
    for(let i=0;i<35;i++)front.fillRect(i*.618%1,.47+i*.349%1*.51,.002,.003)
  }else if(fourth){
    front.drawImage(images.bg_conservatory_atrium_4b,0,0,1,1)
    const sunlight=front.createLinearGradient(.82,0,.24,.94)
    sunlight.addColorStop(0,'#fff3b99a');sunlight.addColorStop(1,'#fff2a200')
    front.fillStyle=sunlight;front.fill(new Path2D('M.61 0H.92L.55 .97H.16Z'))
    front.drawImage(images.obj_sunflower_bloom,.415,.347,.17,.284)
    front.drawImage(images.tortoise_bloom,.55,.545,.172,.252)
    front.drawImage(images.maisui_lookup,.39,.674,.117,.168)
    front.drawImage(images.obj_lantern,.51,.733,.028,.051)
    front.fillStyle='#ffe99cc8'
    for(let i=0;i<35;i++){front.beginPath();front.arc(i*.618%1,i*.371%1,.002,0,7);front.fill()}
  }else if(third){
    front.drawImage(images.bg_lighthouse_top_3c,0,0,1,1)
    const ray=front.createLinearGradient(.5,.42,.96,.24)
    ray.addColorStop(0,'#fff8c7ed');ray.addColorStop(1,'#fff6ab15')
    front.fillStyle=ray;front.fill(new Path2D('M.48 .42L1 .075V.385L.5 .453Z'))
    const glow=front.createRadialGradient(.5,.42,0,.5,.42,.22)
    glow.addColorStop(0,'#ffffd8');glow.addColorStop(.43,'#ffc95899');glow.addColorStop(1,'#ffc95800')
    front.fillStyle=glow;front.fillRect(.28,.2,.44,.44)
    front.fillStyle='#fff3c8';front.shadowBlur=12;front.shadowColor='#ffd064'
    for(let i=0;i<14;i++){
      front.save();front.translate(i<7?.04+i*.045:.65+(i-7)*.045,.493+.026*Math.sin(i*1.71))
      front.fill(new Path2D('M-.015 0L-.008 .006H.008L.015 0H.008L0 -.013L-.008 0Z'));front.restore()
    }
    front.shadowBlur=0
    front.drawImage(images.maisui_lookup,.59,.742,.126,.18)
    front.drawImage(images.obj_lantern,.727,.79,.029,.06)
    front.drawImage(images.obj_seagull,.88,.49,.079,.079)
  }else if(second){
    front.drawImage(images.bg_lotus_pond_2c,0,0,1,1)
    front.fillStyle='#ffdfa222';front.fillRect(0,0,1,1)
    front.shadowColor='#ffbd42';front.shadowBlur=28;front.fillStyle='#ffe09a'
    front.fillRect(.718,.38,.026,.017)
    for(let i=0;i<19;i++)front.fillRect(.73-.03*Math.sin(i)**2,.57+i*.006,.06*Math.sin(i)**2,.002)
    front.shadowBlur=0
    front.drawImage(images.cat_warm,.184,.692,.108,.145)
    front.drawImage(images.maisui_lookup,.372,.685,.14,.194)
    front.drawImage(images.obj_lantern,.52,.749,.034,.069)
    front.drawImage(images.obj_paper_crane,.56,.287,.077,.062)
  }else{
  front.drawImage(images.bg_clocktower,0,0,1,1)
  const sunlight=front.createRadialGradient(.18,.16,0,.18,.16,.91)
  sunlight.addColorStop(0,'#ffe99866');sunlight.addColorStop(1,'#ffb62e13')
  front.fillStyle=sunlight;front.fillRect(0,0,1,1)
  function draw(id:string,x:number,y:number,h:number,ax=.5,ay=1,angle=0){
    const im=images[id],w=h*im.width/im.height
    front.save();front.translate(x,y);front.rotate(angle)
    front.drawImage(im,-ax*w,-ay*h,w,h);front.restore()
  }
  draw('clock_hand_hour',.47,.34,.036,.5,226/263,Math.PI+.13)
  draw('clock_hand_minute',.47,.34,.048,.5,306/338,1.56)
  for(const [x,y,r] of [[.426,.816,.026],[.66,.72,.022]]){
    front.fillStyle='#62412949';front.beginPath();front.ellipse(x,y,r,.006,0,0,7);front.fill()
  }
  draw('maisui_lookup',.426,.816,.12,.65)
  draw('bird_sing',.66,.72,.058)
  front.shadowColor='#ffb82c';front.shadowBlur=23
  draw('obj_lantern',.474,.78,.047)
  }
  front.restore()
  front.strokeRect(62,38,1076,1076)
  const font=' "STKaiti","KaiTi","Songti SC","SimSun",serif'
  front.font='42px'+font;front.textAlign='right';front.fillText(title,1130,1173)
  front.font='28px'+font;front.textAlign='left';front.fillText('微光归途',72,1169)
  back.save();back.translate(0,300)
  back.font='31px'+font;back.fillStyle='#996b38';back.fillText('麦 穗 的 送 光 之 旅      /      0'+(wish!==undefined?'5':fourth?'4':third?'3':second?'2':'1'),82,101)
  back.fillRect(82,134,1036,2)
  back.font='48px'+font;back.fillStyle='#60452e'
  if(wish!==undefined){
    const message=Array.from(wish||postcardWish)
    for(let i=0;i<message.length;i+=14)back.fillText(message.slice(i,i+14).join(''),82,246+i/14*69,746)
    back.font='36px'+font;back.fillText('制作人 · 麦穗',477,465)
    back.beginPath();back.arc(975,330,115,0,Math.PI*2);back.stroke()
    back.drawImage(images.item_wheat_wreath,874,229,202,202)
    back.font='34px Georgia';back.fillText(date,897,485)
  }else{
  back.fillText(fourth?'慢一点也没关系，':third?'别怕黑夜太长，':second?'雨总会停的。':'停在原地很久也没关系，',82,252)
  back.fillText(fourth?'每一寸向着光的生长，都算数。':third?'海平线那边，一直有光在替你留门。':second?'在此之前，先陪自己喝一杯热茶吧。':'今天的第一声钟响，正为你亮着。',82,341,720)
  back.font='36px'+font;back.fillText('—— 麦穗',562,458)
  stamp(back,date,second,third,fourth)
  }
  back.restore()
  const combined=document.createElement('canvas')
  combined.width=1200;combined.height=1800
  const out=combined.getContext('2d')!
  out.drawImage(front.canvas,0,0)
  out.drawImage(back.canvas,0,300,1200,600,0,1200,1200,600)
  back.strokeRect(36,36,1128,1128)
  if(wish!==undefined)back.drawImage(images.item_wheat_wreath,482,56,236,236);else if(fourth)back.drawImage(images.item_sunflower,496,65,208,224);else if(third)back.drawImage(images.item_shell,496,65,208,224);else back.drawImage(second?images.item_bookmark:images.item_feather,513,61,174,247)
  back.textAlign='center';back.font='36px'+font;back.fillText(title,600,1060)
  return {front:front.canvas,back:back.canvas,combined}
}

const deck=new Map<number,{open:(browse?:boolean)=>void,available:()=>boolean}>()
export function openPostcardDeck(){
  const entry=[...deck.entries()].sort(([a],[b])=>a-b).find(([,card])=>card.available())
  entry?.[1].open(true)
}
export function postcards(images:Art,turn:()=>void,notify:(message:string)=>void,{chapter,next,wish:readWish}:{chapter:1|2|3|4|5,next?:{label:string,go:()=>void},wish?:()=>string}){
  const second=chapter===2,third=chapter===3,fourth=chapter===4,finale=chapter===5
  const key=finale?'maisui.chapter5.v1':fourth?'maisui.chapter4.v1':third?'maisui.chapter3.v1':second?'maisui.chapter2.v1':firstKey
  const title=finale?finaleTitle:fourth?gardenTitle:third?'第三幕 · 潮落星光灯塔':second?'第二幕 · 雨夜檐下茶亭':firstTitle
  const filename=finale?'微光归途_第五幕_星下麦田_明信片.png':fourth?'微光归途_第四幕_沉睡玻璃花房_明信片.png':third?'微光归途_第三幕_潮落星光灯塔_明信片.png':second?'微光归途_第二幕_雨夜檐下茶亭_明信片.png':firstFile
  const modal=document.createElement('dialog')
  modal.id=finale?'finalPost':fourth?'gardenPost':third?'seaPost':second?'teaPost':'postcard';modal.className='postcard';modal.setAttribute('aria-label','旅人明信片册')
  modal.innerHTML='<div class="caption"></div><button class="sheet" aria-label="翻转明信片"></button><div class="actions"><button>翻面</button><button>保存明信片</button><button>收起</button></div><div role="status"></div>'
  const go=next?document.createElement('button'):undefined
  if(go&&next){
    go.textContent=next.label;go.hidden=true
    go.onclick=()=>{modal.close();next.go()}
    modal.querySelector('.actions')!.append(go)
  }
  document.body.append(modal)
  const [sheet,flip,save,close]=modal.querySelectorAll('button')
  const status=modal.querySelector<HTMLElement>('[role=status]')!
  let date='',persistent=true,timer=0,art:ReturnType<typeof compose>|undefined,file:File|undefined
  function read(){
    try{
      const first=JSON.parse(localStorage.getItem(key)??'null')?.first
      if(typeof first==='string'&&/^\d{4}\.\d\d\.\d\d$/.test(first))date=first
    }catch{persistent=false}
  }
  let lastWish:string|undefined
  function open(browse=false,settled=false){
    read()
    if(!date){notify('旅人明信片册 · 尚未收到明信片');return}
    if(go)go.hidden=chapter!==1&&!settled
    const wish=readWish?.()
    if(!art||wish!==lastWish){
      lastWish=wish
      file=undefined
      art=compose(images,date,second,third,fourth,wish)
      sheet.replaceChildren(art.front,art.back)
      const render=art
      render.combined.toBlob(blob=>{if(blob&&art===render)file=new File([blob],filename,{type:'image/png'})})
    }
    modal.querySelector('.caption')!.textContent='旅人明信片册   ·   '+date
    sheet.classList.remove('reverse')
    status.textContent=persistent?'':'本地存档不可用，请保存图片留念'
    modal.querySelector('.postcard-pages')?.remove()
    if(browse){
      const nav=document.createElement('nav');nav.className='postcard-pages'
      const ids=[...deck.keys()].filter(id=>deck.get(id)!.available()).sort((a,b)=>a-b)
      const index=ids.indexOf(chapter)
      for(const [offset,name] of [[-1,'上一幕'],[1,'下一幕']] as const){
        const target=ids[index+offset],button=document.createElement('button')
        button.textContent=name;button.disabled=!target
        button.onclick=()=>{modal.close();deck.get(target)?.open(true)}
        nav.append(button)
        if(offset<0){const label=document.createElement('span');label.textContent=chapter+' / 5';nav.append(label)}
      }
      modal.append(nav)
    }
    if(!modal.open)modal.showModal()
  }
  sheet.onclick=flip.onclick=()=>{turn();sheet.classList.toggle('reverse')}
  close.onclick=()=>modal.close()
  function download(){
    const a=document.createElement('a')
    a.href=art!.combined.toDataURL('image/png');a.download=filename
    document.body.append(a);a.click();a.remove()
    status.textContent='明信片已保存'
  }
  save.onclick=async()=>{
    save.disabled=true;status.textContent=''
    try{
      if(Capacitor.isNativePlatform()){
        const result=await Filesystem.writeFile({directory:Directory.Cache,path:filename,data:art!.combined.toDataURL().split(',')[1]})
        await Share.share({title,files:[result.uri]})
            }else if(matchMedia('(pointer:coarse)').matches&&navigator.canShare){
        // Keep the share call in the button gesture even if the background PNG encode has not finished.
        if(!file){
          const base64=art!.combined.toDataURL('image/png').split(',')[1]
          file=new File([Uint8Array.from(atob(base64),byte=>byte.charCodeAt(0))],filename,{type:'image/png'})
        }
        if(!navigator.canShare({files:[file]})){download();return}
        await navigator.share({title,files:[file]})
      }else{download();return}
      status.textContent='明信片已保存'
    }catch(e){
      if(e instanceof Error&&(e.name==='AbortError'||/cancel|取消/i.test(e.message)))status.textContent='已取消分享'
      else if(Capacitor.isNativePlatform())status.textContent='分享未完成，请重试'
      else download()
    }finally{save.disabled=false}
  }
  const available=()=>{read();return !!date}
  deck.set(chapter,{open,available})
  return {
    open:()=>open(), available,
    export:()=>{open();if(art)save.click()},
    finish(delay=2500){
      read();date ||= today()
      try{
        localStorage.setItem(key,JSON.stringify({first:date,completed:chapter,gift:finale?'金色麦穗星环':fourth?'金色向日葵徽章':third?'海声贝壳':second?'压花茶花书签':'微光羽毛',postcard:true}))
        persistent=true
      }catch{persistent=false}
      if(Number.isFinite(delay))timer=window.setTimeout(()=>open(false,true),delay)
    },
    cancel(){clearTimeout(timer);modal.close()}
  }
}



