import {chapter1} from '../chapters/chapter1'
export async function loadAssets(names=chapter1.assets,folder='chapter1'){
  const images:Record<string,HTMLImageElement|HTMLCanvasElement>={}
  await Promise.all(names.map(async key=>{
    const img=new Image()
    img.src='./assets/'+folder+'/'+key+'.png'
    try{await img.decode(); images[key]=img}
    catch{
      const el=document.createElement('canvas')
      el.width=el.height=256
      const c=el.getContext('2d')!
      const shade=c.createLinearGradient(0,0,0,256)
      shade.addColorStop(0,'#bfd4db')
      shade.addColorStop(1,'#f5d699')
      c.fillStyle=shade
      if(key.startsWith('bg_')) c.fillRect(0,0,256,256)
      else {c.beginPath();c.ellipse(128,128,75,120,0,0,Math.PI*2);c.fill()}
      images[key]=el
    }
  }))
  return images
}

