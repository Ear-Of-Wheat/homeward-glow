declare const __HAS_LAMP_RESERVOIR__: boolean

export function loadReservoir(){
  const fallback=document.createElement('canvas')
  fallback.width=320;fallback.height=460
  const c=fallback.getContext('2d')!
  const glass=new Path2D('M112 90 Q108 114 62 128 C-14 159 0 291 49 323 Q160 359 271 323 C320 291 334 159 258 128 Q212 114 208 90Z')
  const reflection=c.createLinearGradient(24,0,298,0)
  reflection.addColorStop(0,'#446875');reflection.addColorStop(.2,'#9ebec3')
  reflection.addColorStop(.4,'#527c88');reflection.addColorStop(.77,'#6e9298');reflection.addColorStop(1,'#395969')
  c.fillStyle=reflection;c.fill(glass)
  c.strokeStyle='#e0c699';c.lineWidth=7;c.stroke(glass)
  const bronze=c.createLinearGradient(38,0,282,0)
  bronze.addColorStop(0,'#644325');bronze.addColorStop(.25,'#c99552');bronze.addColorStop(.46,'#efd99e');bronze.addColorStop(.77,'#a9743d');bronze.addColorStop(1,'#54361f')
  for(const part of ['M113 63 Q160 33 207 63 L215 90 Q160 110 105 90Z','M49 324 Q160 346 271 324 L274 359 Q160 386 46 359Z','M97 364Q160 385 223 364L232 401Q160 430 88 401Z']){
    const shape=new Path2D(part);c.fillStyle=bronze;c.fill(shape);c.strokeStyle='#604127';c.lineWidth=4;c.stroke(shape)
  }
  c.fillStyle='#382818';c.beginPath();c.ellipse(160,61,42,9,0,0,7);c.fill()
  c.strokeStyle='#f2dbb4';c.lineWidth=13;c.lineCap='round'
  c.stroke(new Path2D('M160 107Q140 163 160 218T160 320'))
  c.strokeStyle='#a78658';c.lineWidth=2
  c.stroke(new Path2D('M159 110Q146 163 161 218T160 316'))
  c.strokeStyle='#eaf8eabb';c.lineWidth=7;c.stroke(new Path2D('M58 158Q33 186 38 227 M58 265Q62 285 75 295'))
  c.strokeStyle='#ffedc9';c.lineWidth=4;c.stroke(new Path2D('M243 162h20 M252 211h20 M242 262h20'))
  const image=new Image()
  if(__HAS_LAMP_RESERVOIR__)image.src='./assets/chapter3/obj_lamp_reservoir.png'
  return ()=>image.complete&&image.naturalWidth?image:fallback
}
