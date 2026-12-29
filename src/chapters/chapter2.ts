import {paintSceneBackground} from '../engine/SceneAtmosphere'
import {foreground,route,valid,type Point} from './paths'
import {AudioManager} from '../audio/AudioManager'
import {loadAssets} from '../engine/AssetLoader'
import {postcards} from '../ui/Postcard'
const backgrounds=['bg_bamboo_path_2a','bg_teahouse_2b','bg_lotus_pond_2c']
const assets=[...backgrounds,...'cat_idle cat_warm frog_wet frog_happy obj_umbrella obj_koi obj_tinder obj_teapot obj_windchime obj_letter obj_paper_crane item_bookmark'.split(' ')]
const names=['雨中竹径','檐下茶亭','亭后荷塘']
const stories=[
 '去年的秋雨也是这样下着。他在灯笼下挥了挥手，说等下一场桂花雨落下来，就回来一起喝新茶。',
 '画角题着一行小字：“风铃响四声，茶温刚好。”那是两个老友之间不用写进信里的暗号。',
 '信纸上只写了一句：“炉火我还留着，若你路过雨夜，别忘了进来暖一暖手。”——收信人的名字被茶渍轻轻晕开了。']
const relics=['石灯下的旧车票','画角的暗号','茶渍里的名字']
const bounds=[[.56,.92,.76,1.12],[.68,.93,.78,1.16],[.76,.93,.88,1.14]]
const lamps=[[.14,.74],[.31,.62],[.69,.54]]
const exits=[[[.86,.57,1]],[[.12,.82,0],[.77,.65,2]],[[.10,.80,1]]]
const chimes=[.43,.5,.57,.64],song=[0,2,1,3]
const time=()=>performance.now()/1000
const clamp=(p:number,min=0,max=1)=>Math.max(min,Math.min(max,p))
const mix=(a:number,b:number,p:number)=>a+(b-a)*p
const ease=(p:number)=>clamp(p)**2*(3-2*clamp(p))
const distance=(x:number,y:number,a:number,b:number)=>Math.hypot(x-a,y-b)
export function chapterTwo(base:Awaited<ReturnType<typeof loadAssets>>,audio:AudioManager,first:ReturnType<typeof postcards>,notify:(s:string)=>void,nextChapter:()=>void){
 const art={...base}
 const loaded=loadAssets(assets,'chapter2').then(img=>Object.assign(art,img))
 const cards=postcards(art,()=>audio.engine?.turn(),notify,{chapter:2,next:{label:'去灯塔',go:nextChapter}})
 const canvas=document.createElement('canvas')
 canvas.id='rain';canvas.hidden=true
 document.body.append(canvas)
 const c=canvas.getContext('2d')!
 const bag=document.querySelector<HTMLElement>('#bag')!
 const label=document.createElement('div');label.id='place'
 const text=document.createElement('div');text.id='whisper'
 const book=document.createElement('dialog');book.id='memories'
 document.body.append(label,text,book)
 const seen=new Set<number>()
 try{for(const i of JSON.parse(localStorage.getItem('maisui.memories')||'[]'))seen.add(i)}catch{}
 function memory(i:number){
   seen.add(i);try{localStorage.setItem('maisui.memories',JSON.stringify([...seen]))}catch{}
   book.innerHTML='<img alt=""><small>雨 夜 拾 遗　 /　0'+(i+1)+'</small><h2>'+relics[i]+'</h2><p>'+stories[i]+'</p><button>合上</button>'
   book.querySelector('img')!.src='./assets/chapter2/'+[backgrounds[0],backgrounds[1],'obj_letter'][i]+'.png'
   book.querySelector('button')!.onclick=()=>book.close()
   if(!book.open)book.showModal()
   audio.engine?.turn()
 }
 function album(...chapters: {collected:boolean,album:(link:(name:string,enabled:boolean,fn:()=>void)=>void)=>void}[]){
   if(!seen.size&&!cards.available()&&!chapters.some(chapter=>chapter.collected))return first.open()
   book.innerHTML='<h2>旅人明信片册</h2>'
   function link(name:string,enabled:boolean,fn:()=>void){
     const button=document.createElement('button')
     button.textContent=name;button.disabled=!enabled
     button.onclick=()=>{book.close();fn()};book.append(button)
   }
   link('第一幕 · 晨雾旧钟楼',first.available(),first.open)
   link('第二幕 · 雨夜檐下茶亭',cards.available(),()=>loaded.then(cards.open))
   book.insertAdjacentHTML('beforeend','<h3>雨 夜 拾 遗</h3>')
   relics.forEach((s,i)=>link(seen.has(i)?s:'尚未拾得 · 0'+(i+1),seen.has(i),()=>memory(i)))
   chapters.forEach(chapter=>chapter.album(link))
   link('合上',true,()=>{});book.showModal()
 }
 let active=false,room=0,x=.44,y=.9,face=1,phase=0,scale=1,left=0,top=0
 let frog=false,selected=false,tea=false,music=false,crane=false,answered=false,done=false
 let change=0,destination=-1,last=0,hint=-50,spoken=0,flight=0,flyAt=0,flyItem='',cat=-50,cup=-50,flies=-50,bamboo=-50,bx=0,by=0,water=-50,wx=0,wy=0,koi=false
 let focus='',step=0,pouring=0,folded=0,sequence=0,demo=0,note=0,down:number[]=[]
 const lit=new Set<number>(),touch=[-10,-10,-10,-10]
 function say(s:string,duration=2.5){
   text.textContent=s;spoken=time()+duration;text.style.opacity='1'
 }
 function inventory(){
   const item=done?'item_bookmark':crane&&!flight?'obj_paper_crane':frog&&!tea?'obj_tinder':''
   bag.classList.toggle('tinder',item==='obj_tinder')
   bag.style.backgroundImage=item?'url(./assets/chapter2/'+item+'.png)':''
   bag.title=item?done?'压花茶花书签':crane?'纸鹤':'松针火绒':'旅人行囊'
 }
 function collect(id:string){flyItem=id;flyAt=time();if(id==='obj_paper_crane')audio.engine?.gift()}
 function announce(){
   label.replaceChildren('第二幕 · 雨夜檐下茶亭',document.createElement('br'),names[room]+'　'+seen.size+' / 3')
   canvas.dataset.room=String(room)
 }
 function reset(){
   bag.classList.remove('tinder')
   room=0;stop();x=.41;y=.9;phase=0;face=1;destination=-1
   frog=selected=tea=music=crane=answered=done=false
   step=sequence=demo=flight=pouring=folded=0;focus=flyItem='';down=[]
   cat=cup=flies=bamboo=water=hint=-50;lit.clear();touch.fill(-10)
   cards.cancel();inventory();announce();last=time();audio.engine?.tea(true)
   say('有些告别没来得及说出口，就被折进雨夜的纸缝里了。',3)
 }
 const checkpoint='maisui.tea.route.v1'
 let saved=''
 function saveProgress(){
   if(destination!==-1||flight&&!answered||flyItem)return
   const data=JSON.stringify({room,lit:[...lit],frog,tea,music,crane,answered,done})
   if(saved===data)return
   saved=data
   try{localStorage.setItem(checkpoint,data)}catch{}
 }
 function resumeProgress(){
   try{
     const s=JSON.parse(localStorage.getItem(checkpoint)||'null')
     if(!s||s.done||![0,1,2].includes(s.room)||!Array.isArray(s.lit))return
     room=s.room
     for(const i of s.lit)if([0,1,2].includes(i))lit.add(i)
     frog=!!s.frog;tea=!!s.tea;music=!!s.music;crane=!!s.crane;answered=!!s.answered
     if(room===1){x=.36;y=.87}
     if(room===2){x=.42;y=.88}
     if(answered){flight=time()-10;audio.engine?.weather(false)}
     audio.engine?.progress(answered?4:music?3:tea?2:lit.size===3?1:0)
     inventory();announce()
     if(room||lit.size||frog)say('雨声还在，提灯继续走吧。')
   }catch{}
 }
 function enter(resume=false){
   active=true;canvas.hidden=false;document.body.classList.add('night')
   reset();if(resume)resumeProgress();saved='';loaded.then(()=>{if(active)announce()})
 }
 function leave(){
   active=false;canvas.hidden=true;bag.classList.remove('tinder');document.body.classList.remove('night')
   label.textContent=text.textContent='';bag.style.backgroundImage='';cards.cancel()
   audio.engine?.tea(false)
 }
 function go(to:number){
   if(destination!==-1||flight&&!answered)return
   destination=to;change=time();hint=-50;down=[];demo=0
 }
 function switchRoom(){
   const forward=destination>room
   stop();room=destination;destination=-2;spoken=0
   ;[x,y]=room===0?[.79,.612]:room===2?[.42,.88]:forward?[.185,.88]:[.78,.74]
   face=forward?1:-1;phase=0;announce();last=time()
 }
 type Kind='light'|'nod'|'look'|'jump'|'walk'
 type Visit={stand:Point,aim:Point,kind:Kind,fire:()=>void,delay:number}
 const stations:Point[]=[[.249,.835],[.39,.747],[.767,.619]]
 let path:Point[]=[],queue:Visit[]=[],job:Visit|undefined,arrival=-1,fired=false
 let ignite=-20,frogAt=-20
 function stop(){
   queue=[];path=[];job=undefined;phase=0;arrival=-1;ignite=frogAt=-20
 }
 function begin(task:Visit){
   if(!valid(room,task.stand))return
   path=route(room,[x,y],task.stand)
   if(!path.length&&distance(x,y,...task.stand)>.00001)return
   job=task;arrival=-1;fired=false
 }
 function visit(stand:Point,aim:Point,kind:Kind,fire:()=>void,delay=kind==='light'?.52:kind==='walk'?0:.28){
   const task={stand,aim,kind,fire,delay}
   if(job&&job.kind!=='walk'&&queue.length<12)queue.push(task)
   else if(!job||job.kind==='walk')begin(task)
 }
 function light(i:number){
   audio.engine?.spark()
   if(lit.has(i))return
   lit.add(i)
   if(lit.size===3){
     say('灯亮起来的时候，雨好像也没有那么冷了。')
     audio.engine?.progress(1)
   }
 }
 function move(a:number,b:number){
   if(!valid(room,[a,b]))return
   if(job&&arrival<0){job=undefined;queue=[]}
   visit([a,b],[a,b],'walk',()=>{
     for(const [u,v,to] of exits[room])if(distance(x,y,u,v)<.055){go(to);return}
     if(!room)stations.forEach(([u,v],i)=>{
       if(!lit.has(i)&&distance(x,y,u,v)<.059)visit([x,y],lamps[i] as Point,'light',()=>light(i))
     })
   })
 }
 function walk(dt:number,t:number){
   const [far,near,lo,hi]=bounds[room]
   const depth=mix(lo,hi,clamp((y-far)/(near-far)))
   if(destination!==-1||focus||book.open)return depth
   if(!job&&queue.length)begin(queue.shift()!)
   if(!job)return depth
   last=t
   if(path.length){
     const [u,v]=path[0],d=distance(x,y,u,v)
     const p=d?Math.min(1,dt*.162*depth/d):1
     if(Math.abs(u-x)>.002)face=Math.sign(u-x)
     x=mix(x,u,p);y=mix(y,v,p)
     const before=phase;phase+=dt/.18
     if(Math.floor(phase/2)>Math.floor(before/2))audio.engine?.foot(!room?(x>.36&&x<.8&&y<.78?1:0):room+1)
     if(p===1)path.shift()
     return depth
   }
   if(arrival<0){
     arrival=t;phase=0
     if(Math.abs(job.aim[0]-x)>.001)face=Math.sign(job.aim[0]-x)
     if(job.kind==='jump')audio.engine?.gift()
   }
   if(!fired&&t-arrival>=job.delay){
     fired=true
     const current=job;current.fire();if(current!==job)return depth
     if(focus||book.open||destination!==-1){job=undefined;queue=[];return depth}
   }
   if(t-arrival>=duration(job.kind)&&fired)job=undefined
   return depth
 }
 function duration(kind:Kind){return kind==='light'?1.04:kind==='walk'?0:kind==='look'?.58:.72}
 function pose(t:number,depth:number){
   const acting=job&&arrival>=0?job:undefined
   const kind=acting?.kind
   const p=acting?clamp((t-arrival)/duration(acting.kind)):0
   const pulse=Math.sin(Math.PI*p)**2
   const look=kind==='look'||(flight&&room===2&&!answered)
   const hero=look?'maisui_lookup':phase%2>=.5&&phase%2<1.5?'maisui_walk':'maisui_idle'
   const height=.18*depth
   const nod=kind==='nod'?pulse*(1+.24*Math.sin(p*12)):0
   const lift=Math.sin(phase*Math.PI/2)**2*.003+(kind==='jump'?.029*pulse:kind==='look'?4*pulse/scale:0)
   oval(x,y,.045*depth*(1-5*lift),.01*depth,'#44393366')
   c.save();c.translate(x,y-lift);c.scale(face,1)
   c.rotate(kind==='light'?pulse*Math.PI*8/180:nod*.087)
   c.scale(1+nod*.04,1-nod*.095)
   draw(hero,-height*(hero==='maisui_walk'?.134:.105),0,height,.95)
   c.restore()
   const target=next(),guide=Math.sin(Math.PI*clamp((t-hint)/3.7))**2
   let u=mix(x+.06*face*depth,target[0],guide*.84),v=mix(y-.09*depth+.005*Math.sin(t*3)-lift,target[1],guide*.84)
   if(acting&&kind==='light'){
     u=mix(u,acting.aim[0],pulse);v=mix(v,acting.aim[1],pulse)-.056*Math.sin(pulse*Math.PI)
   }
   glow(u,v,.078,.85);draw('obj_lantern',u,v,.062*depth)
   if(guide)ripple(target[0],target[1],(t-hint)%1)
   return guide
 }
 function next():number[]{
   if(focus)return focus==='tea'?[[.2,.4],[.8,.4],[.5,.29],[.5,.44]][Math.min(step,3)]:[.5,.48]
   if(!frog||lit.size<3){
     if(room)return exits[room][0]
     if(!frog)return selected?[.21,.65]:[.11,.62]
     return lamps.find((_,i)=>!lit.has(i))!
   }
   if(!room)return exits[0][0]
   if(!crane){
     if(room===2)return exits[2][0]
     if(!tea)return [.61,.74]
     if(!music)return [chimes[song[sequence]],.41]
     return [.49,.73]
   }
   if(room===1)return exits[1][1]
   return answered?[.325,.84]:[.58,.28]
 }
 function signal(){
   if(done)return
   hint=last=time()
   say(focus?instruction():!frog?'替小青蛙撑一把伞吧。':lit.size<3?'走近石灯，把光借给它。':!tea?'茶亭的小炉子，等着一点火。':!music?'听听雨滴，再拨动风铃。':!crane?'茶杯下，压着一封信。':answered?'老茶猫留下了一份回礼。':'在荷塘边，向夜空放飞纸鹤。')
 }
 function draw(id:string,a:number,b:number,h:number,pivot=.5,angle=0,dir=1){
   const img=art[id];if(!img)return
   const w=h*img.width/img.height
   c.save();c.translate(a,b);c.rotate(angle);c.scale(dir,1);c.drawImage(img,-w*.5,-pivot*h,w,h);c.restore()
 }
 function glow(a:number,b:number,r:number,strength=1,blue=false){
   const g=c.createRadialGradient(a,b,0,a,b,r)
   g.addColorStop(0,blue?'#d5fbff':'#fff5ba');g.addColorStop(.36,blue?'#96dcf994':'#ffbd4e9c');g.addColorStop(1,'#ffbb4200')
   c.save();c.globalAlpha*=clamp(strength);c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2);c.restore()
 }
 function oval(a:number,b:number,w:number,h:number,color:string){
   c.fillStyle=color;c.beginPath();c.ellipse(a,b,w,h,0,0,7);c.fill()
 }
 function caption(s:string,a:number,b:number,size=.027){
   c.save();c.translate(a,b);c.scale(.001,.001);c.textAlign='center';c.font=size*1000+'px KaiTi,serif'
   c.shadowColor='#292520';c.shadowBlur=5;c.fillStyle='#fff5d1';c.fillText(s,0,0);c.restore()
 }
 function npc(id:string,a:number,b:number,h:number,lift=0,angle=0){
   oval(a,b,.29*h,.06*h,'#45392d59');draw(id,a,b-lift,h,.95,angle)
 }
 function ripple(a:number,b:number,p:number){
   c.save();c.globalAlpha*=1-p;c.strokeStyle='#fff4c2';c.lineWidth=.002
   c.beginPath();c.ellipse(a,b,.006+.086*p,.002+.029*p,0,0,7);c.stroke();c.restore()
 }
 function reflect(a:number,b:number,t:number){
   for(let i=0;i<11;i++)oval(a+.009*Math.sin(i+t*2),b+.006*i,.007+.014*Math.sin(i+t)**2,.0015,'#ffda8188')
 }
 function steam(a:number,b:number,t:number,power:number){
   for(let i=0;i<18;i++){
     const f=(t*.39+i/18)%1
     oval(a+.013*Math.sin(7*f+t+i%2),b-f*.13,.006+f*.01,.011,'rgba(255,249,230,'+.18*power*(1-f)+')')
   }
 }
 function bambooPath(t:number){
   lamps.forEach(([a,b],i)=>{
     glow(a,b,lit.has(i)?.093:.022,lit.has(i)?.88+.1*Math.sin(t*2+i):.5)
     if(lit.has(i))reflect(a,b+.08,t)
   })
   glow(.14,.87,.026,.83);caption('✧',.14,.878)
   npc(frog?'frog_happy':'frog_wet',.21,.68,.074,(frog?.009*Math.max(0,Math.sin(t*5)):0)+.033*Math.max(0,Math.sin((t-frogAt)*10))*Math.exp(-2*(t-frogAt)))
   if(frog)draw('obj_umbrella',.213,.584,.128)
   else{
     const dragging=selected&&down.length>2
     draw('obj_umbrella',dragging?down[2]:.11,dragging?down[3]:.62,.125,.5,-.26)
     if(selected)glow(.21,.644,.05,.65)
   }
 }
 function chime(i:number,t:number){touch[i]=t;audio.engine?.glass(i)}
 function pavilion(t:number){
   if(demo&&t>=demo){
     chime(song[note++],t);demo=note===4?0:t+.77
   }
   chimes.forEach((a,i)=>{
     const u=t-touch[i]
     if(u<1.6)glow(a,.39,.064,1-u/1.6,true)
     draw('obj_windchime',a,.345,.115,0,.033*Math.sin(t+i)+.31*Math.sin(u*13)*Math.exp(-u*2))
     if(tea&&sequence&&!music&&i===song[sequence-1])glow(a,.464,.01)
   })
   glow(.719,.397,.034,.8,true)
   c.fillStyle='#c6edff';c.beginPath();c.moveTo(.719,.372)
   c.bezierCurveTo(.708,.395,.697,.41,.719,.412)
   c.bezierCurveTo(.741,.41,.73,.395,.719,.372);c.fill()
   caption('♪',.722,.407,.023)
   glow(.36,.49,.021,.65);caption('✧',.36,.499,.021)
   npc(tea||t-cat<1.35?'cat_warm':'cat_idle',.68,.76,.133,0,.09*Math.sin((t-cat)*14)*Math.exp(-3*(t-cat)))
   if(t-cat<2)for(let i=0;i<4;i++)caption('♡',.652+.022*i,.63-.07*((t-cat+i*.5)%2),.019)
   if(tea){
     steam(.526,.681,t,t-cup<3?2.8:.84)
     if(!crane){glow(.49,.732,.036,.57);draw('obj_letter',.49,.732,.048,.5,-.14)}
   }else glow(.61,.74,.036,.62)
   if(t-flies<5)for(let i=0;i<3;i++)glow(.691+.056*Math.cos(t+i*3),.526+.077*Math.sin(2*t+i),.013,.6+.38*Math.sin(t*4+i))
 }
 function pond(t:number){
   if(crane)npc('cat_warm',.24,.83,.15)
   const u=t-water
   if(u<3){
     if(koi)draw('obj_koi',mix(wx,wx>.5?.23:.82,u/3),wy+.047*Math.sin(u*3),.085,.5,wx>.5?-1.3:1.3)
     for(let i=0;i<3;i++)if(u>i*.23)ripple(wx,wy,(u-i*.23)/3)
   }
   if(!flight){if(crane)draw('obj_paper_crane',x+.066,y-.117,.061);return}
   const f=ease((t-flight)/2.5)
   c.fillStyle='rgba(255,237,186,'+.126*f+')';c.fillRect(0,0,1,1)
   const p=ease((t-flight)/6)
   if(p<1){
     const a=mix(x,.73,p)-.131*Math.sin(p*Math.PI*2),b=mix(y-.12,.39,p)-.31*Math.sin(p*Math.PI)
     glow(a,b,.082-.04*p,.78)
     draw('obj_paper_crane',a,b,(.092-.07*p)*(1+.12*Math.sin(t*10)),.5,-.25*Math.cos(t*3))
   }else{
     if(!answered){
       answered=true;last=t;audio.engine?.progress(4);audio.engine?.glass(3)
       say('原来没有失约，只是彼此的光都在路上。')
     }
     glow(.73,.39,.086,.76+.1*Math.sin(t*2));c.fillStyle="#ffea94";c.fillRect(.721,.38,.017,.012);reflect(.73,.57,t)
     if(!done){
       const v=ease((t-flight-6)/2.8),a=.325+.019*Math.sin(v*7),b=.63+.212*v
       glow(a,b,.047,.87);draw('item_bookmark',a,b,.075,.5,.3*Math.sin(t*2))
     }
   }
 }
 function instruction(){
   if(focus==='tea')return ['把左边的松针火绒放进炉心','让右边的风灯靠近炉火','把茶壶放在炭炉上','按住茶壶，斟满两杯茶','听，茶汤落进了杯子里'][step]
   return ['沿虚线，对角折起','从两边向内，折出双翼','向上轻推，展开纸鹤',''][step]
 }
 function closeup(t:number){
   c.fillStyle='#241c18ba';c.fillRect(-2,-2,5,5)
   const g=c.createRadialGradient(.5,.47,0,.5,.47,.47)
   g.addColorStop(0,'#986745');g.addColorStop(1,'#37271feb')
   c.fillStyle=g;c.beginPath();c.roundRect(.046,.068,.908,.864,.052);c.fill()
   caption('×',.88,.163,.06);caption(focus==='tea'?'温 炉   ·   煮 茶':'一 纸   ·   归 心',.5,.18,.036)
   caption(instruction(),.5,.863,.035)
   if(focus==='tea'){
     oval(.5,.6,.119,.097,'#64321f')
     oval(.5,.546,.12,.061,'#b67d53');oval(.5,.546,.10,.043,'#3f261b')
     if(step>=1)draw('obj_tinder',.5,.53,.119)
     if(step>=2){
       glow(.5,.532,.195,.89)
       for(let i=0;i<13;i++)glow(.5+.059*Math.sin(i*4),.55-(t*.28+i/13)% .19,.009)
     }
     const p=pouring?clamp((t-pouring)/1.2):0
     for(let i=0;i<2;i++){
       const u=.31+i*.38
       oval(u,.733,.079,.044,'#dbbd91');oval(u,.708,.086,.03,'#fff3cd')
       oval(u,.708,.068*clamp(p*2-i),.021,'#af5e1d')
     }
     const dragging=down.length>2
     if(!step)draw('obj_tinder',dragging?down[2]:.2,dragging?down[3]:.4,.165)
     const reach=t-ignite>=1.04?0:Math.sin(Math.PI*clamp((t-ignite)/1.04))**2
     if(step<2||reach>0){
       const u=step===1&&dragging?down[2]:mix(.8,.5,reach)
       const v=step===1&&dragging?down[3]:mix(.4,.53,reach)-.128*Math.sin(Math.PI*reach)
       glow(u,v,.15,.85);draw('obj_lantern',u,v,.21)
     }
     if(step===1&&ignite>=0&&t-ignite>=.52){step=2;audio.engine?.spark()}
     if(reach>0){
       c.save();c.globalAlpha=clamp(reach*5)
       oval(.84,.676,.036,.009,'#28160677')
       draw('maisui_idle',.855,.676,.173,.95,-reach*Math.PI*8/180,-1)
       c.restore()
     }
     const a=step===2&&dragging?down[2]:p?.31+.38*ease((p-.42)/.16):.5
     const b=step===2&&dragging?down[3]:step<3?.308:.425
     if(step>=3)steam(a,b-.07,t,1.85)
     if(p&&Math.abs(p-.5)>.062){
       c.strokeStyle='#efb455';c.lineWidth=.009;c.beginPath();c.moveTo(a-.04,b+.052);c.quadraticCurveTo(a,.53,a,.703);c.stroke()
     }
     draw('obj_teapot',a,b,.215,.5,p?-.85:0)
     if(p===1){
       focus='';tea=true;pouring=0;inventory();audio.engine?.progress(2)
       say('热茶一冒烟，久违的暖意就回来了。');last=t
     }
   }else{
     const p=ease((t-folded)/.42)
     if(step<3){
       c.save();c.beginPath()
       if(step===0)c.rect(.23,.23,.54,.54)
       if(step===1){c.moveTo(.23,.77);c.lineTo(.77,.23);c.lineTo(.77,.77);c.lineTo(.23+.54*p,.23+.54*p)}
       if(step===2){c.moveTo(.23,.33);c.lineTo(.5,.51);c.lineTo(.77,.33);c.lineTo(.5,.76);c.closePath()}
       c.clip();draw('obj_letter',.5,.5,.54);c.restore()
       const [a,b,u,v]=[[.27,.73,.73,.27],[.72,.69,.51,.63],[.5,.7,.5,.34]][step]
       c.save();c.strokeStyle='#b57934';c.shadowColor='#ffe27c';c.shadowBlur=8;c.lineWidth=.007;c.setLineDash([.019,.012])
       c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke();c.restore()
       const q=(t*.63)%1;glow(mix(a,u,q),mix(b,v,q),.046)
     }else{
       glow(.5,.47,.4,1-p*.4);draw('obj_paper_crane',.5,.47,.43*p)
       if(t-folded>1.1){
         focus='';crane=true;collect('obj_paper_crane');last=t
         say('把紧皱的纸轻轻摊平，风就能替你把牵挂送远。')
       }
     }
   }
 }
 function takeTinder(){
   audio.engine?.turn();step=1;bag.classList.remove('tinder')
   bag.style.backgroundImage='';bag.title='旅人行囊'
 }
 bag.addEventListener('pointerdown',e=>{
   if(!active||focus!=='tea'||step!==0)return
   e.preventDefault()
   canvas.setPointerCapture(e.pointerId)
   down=[.2,.4,...coords(e)]
 })
 function play(t:number,dt:number){
   const w=canvas.clientWidth,h=canvas.clientHeight,r=devicePixelRatio
   if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){
     canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)
   }
   if(destination>=0&&t-change>.42)switchRoom()
   if(destination===-2&&t-change>.84)destination=-1
   scale=Math.min(w,h);left=(w-scale)/2;top=(h-scale)/2
   c.setTransform(r,0,0,r,0,0)
   if(!art[backgrounds[room]]){c.fillStyle="#24353a";c.fillRect(0,0,w,h)}
   const bg=art[backgrounds[room]]
   if(!bg)return
   c.clearRect(0,0,w,h)
   c.translate(left,top);c.scale(scale,scale)
   paintSceneBackground(c,bg,2,w>h)
   const depth=walk(focus?0:dt,t)
   if(!room)bambooPath(t);else if(room===1)pavilion(t);else pond(t)
   if(t-bamboo<2&&room!==1){
     for(let i=0;i<9;i++){
       const a=bx+.053*Math.sin(i*7+t*9),b=by+.027*Math.cos(i)
       oval(a,b,.019,.005,'#63877a')
       oval(a,b+.21*((t-bamboo+i*.13)%1),.002,.006,'#c4edfa')
     }
   }
   const guide=pose(t,depth)
   foreground(c,room,y,bg)
   if(!room&&y<.92&&lit.has(0))glow(.14,.74,.093,.88+.1*Math.sin(t*2))
   for(const [a,b,to] of exits[room]){
     glow(a,b,.051,.7+.26*Math.sin(3*t));caption(to>room?'›':'‹',a,b+.013,.063)
   }
   if(!book.open&&t-last>=20&&!done)signal()
 
   const rain=flight?1-clamp((t-flight)/2.5):1
   if(rain){
     c.strokeStyle='rgba(216,240,255,'+.3*rain+')';c.lineWidth=.0012;c.beginPath()
     for(let i=0;i<160;i++){
       const b=(i*.739+t*(.54+i%6*.05))%1
       const a=(i*.618%1)*w/scale-left/scale-.036*b
       const z=b*h/scale-top/scale
       if(room===1&&a>.25&&a<.92&&z>.22)continue
       c.moveTo(a,z);c.lineTo(a-.002,z+.023)
       if(i%4===0&&b>.92&&room!==1){
         const r=.002+.013*(b-.92)/.08,sy=.64+i*.173%.28
         c.moveTo(a+r,sy);c.ellipse(a,sy,r,r*.3,0,0,7)
       }
     }
     c.stroke()
   }
   if(flyItem){
     const p=ease((t-flyAt)/1.13),box=bag.getBoundingClientRect()
     const a=mix(flyItem==='obj_tinder'?.21:flyItem==='item_bookmark'?.325:.5,(box.left+20-left)/scale,p)
     const b=mix(flyItem==='obj_tinder'?.62:flyItem==='item_bookmark'?.84:.5,(box.top+20-top)/scale,p)-.13*Math.sin(p*Math.PI)
     glow(a,b,.067);draw(flyItem,a,b,.088-.046*p)
     if(p===1){flyItem='';inventory();if(done)cards.finish()}
   }
   if(focus){
    closeup(t)
    if(guide){
      const [a,b]=next()
      glow(a,b,.08,guide);ripple(a,b,(t-hint)%1)
    }
  }
   if(destination!==-1){
     c.fillStyle='rgba(29,47,55,'+clamp(1-Math.abs((t-change)/.42-1))+')'
     c.fillRect(-left/scale,-top/scale,w/scale,h/scale)
   }
   text.style.opacity=String(clamp((spoken-t)*2))
   canvas.dataset.motion=job?(arrival<0?'walking':job.kind):queue.length?'queued':'idle'
   saveProgress()
   canvas.dataset.progress=[lit.size,+frog,+tea,+music,+crane,+answered,+done].join('')
 }
 function act(a:number,b:number,dx:number,dy:number){
   const t=time(),near=(u:number,v:number,r=.05)=>distance(a,b,u,v)<Math.max(r,17/scale)
   last=t;hint=-50
   if(focus){
     if(near(.88,.15)&&!pouring){focus='';inventory();return}
     if(focus==='tea'){
       const [u,v]=[[.2,.4],[.8,.4],[.5,.31],[.5,.42],[0,0]][step]
       if(!near(u,v,.124)||pouring)return
       if(!step){takeTinder();return}
       if(step===1){if(ignite<0)ignite=t;return}
       audio.engine?.drop()
       if(++step===4)pouring=t
     }else if(step<3){
       const ok=[Math.abs(dx)>.08&&Math.abs(dy)>.08,Math.abs(dx)>.085&&Math.abs(a+dx-.5)<Math.abs(a-.5)+.04,dy<-.09][step]
       if(ok){step++;folded=t;audio.engine?.turn()}
     }
     return
   }
   if(a<0||a>1||b<0||b>1)return
   const aim:Point=[a,b]
   for(const [u,v,to] of exits[room])if(near(u,v,.055)){
     const stand:Point=room===0?[.86,.58]:room===2?[.17,.79]:to===0?[.17,.88]:[.77,.714]
     visit(stand,[u,v],'walk',()=>go(to));return
   }
   if(room===0){
     if(!frog&&selected&&(near(.21,.65,.068)||distance(a+dx,b+dy,.21,.65)<.078)){
       visit([.32,.787],[.21,.65],'nod',()=>{
         if(frog)return
         frog=true;selected=false;frogAt=time();audio.engine?.splash()
         queue.unshift({stand:[x,y],aim:[.21,.65],kind:'jump',fire:()=>collect('obj_tinder'),delay:.24})
       });return
     }
     if(!frog&&near(.11,.62,.065)){
       selected=true;visit([.32,.787],aim,'nod',()=>{if(!frog)say('把伞递给躲雨的小青蛙。')});return
     }
     if(near(.21,.65,.06)){
       visit([.32,.787],aim,'nod',()=>{frogAt=time();audio.engine?.splash();if(!frog)say('小青蛙在等一把伞。')});return
     }
     if(near(.14,.87)){visit([.265,.874],aim,'jump',()=>memory(0),.65);return}
     for(const [i,[u,v]] of lamps.entries())if(near(u,v,.073)){
       visit(stations[i],[u,v],'light',()=>light(i));return
     }
   }
   if(room===1){
     if(near(.36,.49,.077)){visit([.399,.737],aim,'jump',()=>memory(1),.65);return}
     if(near(.68,.704,.063)&&a>.636){
       visit([.76,.777],aim,'nod',()=>{cat=time();audio.engine?.purr()});return
     }
     if(near(.719,.397,.041)&&a>.677){
       visit([.68,.723],aim,'look',()=>{if(!demo){sequence=note=0;demo=time();say('听一听，再照着雨声轻拨风铃。')}});return
     }
     const i=chimes.findIndex(u=>Math.abs(u-a)<.035)
     if(i>=0&&b>.33&&b<.48){
       if(demo)return
       visit([clamp(chimes[i]-.044,.39,.62),.805],[chimes[i],.405],'look',()=>{
         if(demo)return
         chime(i,time())
         if(!tea){say('先温一壶茶吧。');return}
         if(!music){
           sequence=i===song[sequence]?sequence+1:i===0?1:0
           if(sequence===4){music=true;audio.engine?.progress(3);say('四声风铃响过，竹林记起了旧日的约定。')}
         }
       });return
     }
     if(near(.69,.53,.097)){visit([.737,.72],aim,'look',()=>{flies=time();audio.engine?.glass(1)});return}
     if(tea&&!crane&&near(.49,.732,.038)&&b>.701&&a<.519){
       visit([.448,.812],aim,'jump',()=>{
         if(!seen.has(2)||!music)memory(2)
         if(music){focus='fold';step=0;spoken=0}
       },.65);return
     }
     if(near(.61,.74,.055)||near(.52,.71,.073)&&b>=.68){
       visit([.57,.817],aim,'nod',()=>{
         if(tea){cup=time();audio.engine?.drop();return}
         if(!frog||lit.size<3){signal();return}
         focus='tea';step=0;spoken=0;ignite=-20
       },.65);return
     }
   }
   if(room===2){
     if(answered&&!done&&near(.325,.63+.212*ease((t-flight-6)/2.8),.074)){
       visit([.389,.87],aim,'jump',()=>{if(!done){done=true;collect('item_bookmark')}});return
     }
     if(crane&&!flight&&((b<.49&&a>.15&&a<.92)||dy<-.105)){
       visit([.475,.835],[.73,.39],'look',()=>{
         if(flight)return
         flight=time();face=1;inventory();audio.engine?.weather(false);audio.engine?.flap()
       });return
     }
     if(b>=.49&&b<.76){
       const u=clamp(a-.052,.16,.892)
       visit([u,.784+.097*u],aim,'nod',()=>{water=time();wx=a;wy=b;koi=Math.random()<.65;audio.engine?.drop()});return
     }
   }
   if(room!==1&&b<.6&&(a<.27||a>.81)){
     const stand:Point=room===0?(a<.27?[.32,.787]:[.803,.604]):(a<.27?[.172,.79]:[.89,.874])
     visit(stand,aim,'look',()=>{bamboo=time();bx=a;by=b;audio.engine?.rustle()});return
   }
   move(a,b)
 }

 function coords(e:PointerEvent){return [(e.clientX-left)/scale,(e.clientY-top)/scale]}
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||destination!==-1||!scale)return
   canvas.setPointerCapture(e.pointerId);down=coords(e)
   if(!room&&!frog&&distance(down[0],down[1],.11,.62)<.065)selected=true
   if(focus==='tea'&&step===3){act(down[0],down[1],0,0);if(pouring)down=[]}
 }
 canvas.onpointermove=e=>{
   if(e.isPrimary&&down.length)down=[down[0],down[1],...coords(e)]
 }
 canvas.onpointercancel=()=>down=[]
 canvas.onpointerup=e=>{
   if(!e.isPrimary||!down.length)return
   const [a,b]=down,[u,v]=coords(e);down=[]
   act(a,b,u-a,v-b);announce()
 }
 book.onclose=()=>{last=time();if(active)announce()}
 return {enter,leave,album,reset,signal,play,get active(){return active}}
}






