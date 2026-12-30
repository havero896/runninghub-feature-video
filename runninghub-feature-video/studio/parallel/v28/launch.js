import MARK from './mark.json'

// In output frames. The two outlines and the aperture all come from the
// supplied brand artwork. The small opening is also the wipe into the desk.
const W=1920,H=1080,origin=[172.5,82],gate=[197.64,97.5]
const clamp=t=>Math.max(0,Math.min(1,t))
const u=(t,a,b)=>clamp((t-a)/(b-a))
const ease=(t,a,b)=>{const v=u(t,a,b);return v*v*(3-2*v)}
const win=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const mix=(a,b,t)=>a+t*(b-a)
const hash=n=>{const v=Math.sin(921.13*n+127.7)*8342.79;return v-Math.floor(v)}
let screen,screenCtx,marks,aperture,inks
const colors=['#fbfcff','#dfff11']
const cuts=[0,140,297,455,600]
function prepare(type){
 if(screen)return
 screen=document.createElement('canvas');screen.width=W;screen.height=H
 screenCtx=screen.getContext('2d')
 marks=MARK.map(d=>new Path2D(d))
 aperture=new Path2D('M'+MARK[1].split('M')[2])
 // Tint only the moving optical echoes. The locked type uses the original.
 inks=['#d8ff10','#6efafa'].map(color=>{
  const a=document.createElement('canvas');a.width=600;a.height=101
  const g=a.getContext('2d')
  g.drawImage(type,0,0);g.globalCompositeOperation='source-in'
  g.fillStyle=color;g.fillRect(0,0,600,101)
  return a
 })
}
function layer(c,a,fn){
 if(a<.0001)return
 c.save();c.globalAlpha*=clamp(a);fn();c.restore()
}
function bloom(c,x,y,rx,ry,rgb,strength){
 layer(c,strength,()=>{
  c.globalCompositeOperation='screen'
  c.translate(x,y);c.scale(rx,ry)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  for(const [r,k] of [[0,1],[.12,.79],[.4,.34],[.72,.09],[1,0]])
   g.addColorStop(r,'rgba('+rgb+','+k+')')
  c.fillStyle=g;c.fillRect(-1,-1,2,2)
 })
}
function flash(c,x,y,p,size){
 bloom(c,x,y,690*size,126*size,'189,243,84',.56*p)
 bloom(c,x,y,190*size,136*size,'252,255,225',.96*p)
 bloom(c,x,y,1050*size,5.5*size,'252,255,207',p)
 bloom(c,x,y,4*size,210*size,'250,255,237',.68*p)
}
function streak(c,x,y,length,thickness,ink,p){
 layer(c,p,()=>{
  c.translate(x,y)
  if(length<0)c.scale(-1,1)
  const l=Math.abs(length)
  const g=c.createLinearGradient(-l,0,0,0)
  g.addColorStop(0,ink+'00');g.addColorStop(.78,ink+'af');g.addColorStop(1,'#ffffff')
  c.fillStyle=g;c.fillRect(-l,-thickness/2,l,thickness)
 })
}
// Parallel film perforations leave short, directional light traces.
function tracks(c,t){
 const energy=win(t,0,8,17,31)
 layer(c,energy,()=>{
  c.globalCompositeOperation='screen'
  for(const j of [-1,1]){
   const ink=j<0?'#acdcff':'#dcff14'
   const y=540+j*(250-126*ease(t,3,23))
   const x=960+j*(1580-3040*u(t,1,22))
   c.save();c.translate(x,y);c.transform(1,0,-.262,1,0,0)
   for(let i=0;i<10;i++){
    const px=j*(i*157)
    streak(c,px,0,-j*(143-i*7),21,ink,.8*(1-i/11))
    streak(c,px,j*32,-j*183,1.8,ink,.6*(1-i/10))
   }
   streak(c,0,-j*29,-j*1880,4,ink,.98)
   c.restore()
  }
 })
 layer(c,win(t,10,16,21,35),()=>{
  c.globalCompositeOperation='screen'
  for(let i=0;i<84;i++){
   const a=hash(i)*Math.PI*2
   const z=u(t,9+hash(i+3)*6,27+hash(i+11)*9)
   const r=(130+z*z*1270)*(.69+.66*hash(37+i))
   c.save()
   c.translate(960+Math.cos(a)*r,488+Math.sin(a)*r*.62)
   c.rotate(Math.atan2(Math.sin(a)*.62,Math.cos(a)))
   streak(c,0,0,(5+104*hash(i+26))*z,1+hash(i+8)*2,i%3?'#e3ff50':'#91dfff',(.09+.55*hash(i+7))*Math.sin(z*Math.PI))
   c.restore()
  }
 })
}
function placement(t){
 const approach=1-ease(t,2,19)
 const hit=win(t,16,22,23,30)
 const settle=1+.064*hit-.032*ease(t,28,54)
 const z=ease(t,50,67)
 // Match the centre of the hole, not the outer bounding box, to the lens.
 const mag=1+21.6*z**3.1
 const scale=settle*(.996+4.18*approach**1.6)*mag
 const y=mix(368+172*(1-ease(t,9,22)),540,z)
 const ox=mix(origin[0],gate[0],z),oy=mix(origin[1],gate[1],z)
 return {scale,settle,mag,x:960-scale*ox,y:y-scale*oy,z}
}
function align(c,p){c.translate(p.x,p.y);c.scale(p.scale,p.scale)}
function film(c,t,j,trail=0){
 const sign=j?1:-1
 const d=1-ease(t,1+j,14+j)
 const p=placement(t)
 const offset=sign*d*(W*.78)
 c.save()
 c.translate(offset,d*sign*172)
 align(c,p)
 const mark=marks[j]
 if(trail){
  c.strokeStyle=colors[j];c.lineWidth=2.2/p.scale;c.stroke(mark)
 }else{
  const light=win(t,1,9,16,25)
  const g=c.createLinearGradient(0,0,64,170)
  const stops=j?['#fdffbb','#d7fa0c','#efff27','#b9ef09']:['#ffffff','#edf8ff','#c6e9ff','#ffffff']
  stops.forEach((s,i)=>g.addColorStop(i/3,s))
  c.fillStyle=colors[j];c.fill(mark,'evenodd')
  layer(c,light,()=>{c.fillStyle=g;c.fill(mark,'evenodd')})
  c.clip(mark,'evenodd')
  const q=-350+880*u(t,11,31)
  const gleam=c.createLinearGradient(q-60,0,q+52,44)
  gleam.addColorStop(0,'#ffffff00');gleam.addColorStop(.52,'#ffffffcc');gleam.addColorStop(1,'#ffffff00')
  c.fillStyle=gleam;c.fillRect(0,0,345,164)
 }
 c.restore()
}
function glyph(c,type,i,w,h,x,y){
 const a=cuts[i],b=cuts[i+1]
 c.drawImage(type,a,0,b-a,101,x-w/2,y-h/2,w,h)
}
function lettering(c,type,t,p){
 const size=2.235*p.settle
 const midY=624+(1-ease(t,14,26))*81
 for(const i of [1,2,0,3]){
  const a=cuts[i],b=cuts[i+1],dir=i<2?-1:1
  const time=t-14-(i===0||i===3?2.8:0)-(i%2)*.65
  const v=1-(1-u(time,0,12))**2.6
  const chroma=1-ease(time,5,16)
  const pos=((a+b)/2-300)*size
  const gx=pos*(.35+.65*v)
  const gy=midY+(1-v)*dir*33
  const w=(b-a)*size*(.18+.82*v),h=101*size*(.32+.68*v)
  layer(c,ease(time,0,3.5),()=>{
   c.translate(960,540);c.scale(p.mag,p.mag);c.translate(-960,-540+155*p.z)
   c.translate(960+gx,gy)
   c.transform(1,0,-(1-v)*.50,1,0,0)
   layer(c,chroma,()=>{
    c.globalCompositeOperation='screen'
    for(let k=10;k>0;k--){
     const z=k*.085*chroma
     layer(c,.083*(1-k/14),()=>glyph(c,inks[i%2],i,w*(1-z*.7),h*(1-z*.7),-gx*z*.8,-z*82))
    }
    const d=(11+19*(1-v))*chroma
    layer(c,.87,()=>glyph(c,inks[0],i,w,h,dir*d,3*d/9))
    layer(c,.74,()=>glyph(c,inks[1],i,w,h,-dir*d*.6,-.23*d))
   })
   glyph(c,type,i,w,h,0,0)
  })
 }
}
function renderSample(target,assets,t){
 const c=screenCtx
 c.reset();c.imageSmoothingQuality='high'
 const p=placement(t)
 c.drawImage(assets.liveStage,0,0,W,H)
 const shade=.75*ease(t,1,13)+.09*ease(t,12,30)
 c.fillStyle='rgba(4,7,12,'+shade+')';c.fillRect(0,0,W,H)
 layer(c,ease(t,4,17),()=>{
  const g=c.createRadialGradient(960,515,180,960,515,1150)
  g.addColorStop(0,'#080b0e00');g.addColorStop(.6,'#080c1225');g.addColorStop(1,'#020306cd')
  c.fillStyle=g;c.fillRect(0,0,W,H)
 })
 bloom(c,660,364,1030,726,'85,173,255',.16*win(t,1,12,22,55))
 bloom(c,1190,422,645,590,'204,240,46',.14*win(t,9,16,23,46))
 tracks(c,t)
 const punch=win(t,9,14,14,22)
 bloom(c,960,508,1150,680,'230,255,187',.72*punch)
 for(let j=0;j<2;j++){
  for(let k=4;k>=1;k--)layer(c,.18*win(t,4,9,16,24)*(1-k/6),()=>film(c,t-k*1.35,j,1))
  layer(c,ease(t,2,7),()=>film(c,t,j))
 }
 if(t>=53){
  c.save()
  align(c,p);c.clip(aperture)
  c.resetTransform()
  // Frame the full group in the little viewfinder before it fills the screen.
  const k=clamp(198*p.scale/W)
  const dx=(p.x+p.scale*gate[0]-960)*(1-ease(k,.78,1))
  const dy=(p.y+p.scale*gate[1]-540)*(1-ease(k,.78,1))
  c.globalAlpha=ease(t,53,57)
  c.drawImage(target.canvas,960+dx-W*k/2,540+dy-H*k/2,W*k,H*k)
  c.restore()
 }
 lettering(c,assets.type,t,p)
 flash(c,960,486,punch,1.9)
 const split=ease(t,15,30)
 for(const j of [-1,1])flash(c,960+j*split*792,609+(1-split)*37,win(t,14,18,21,31),.93)
 flash(c,960+mix(-210,210,ease(t,22,43)),392,win(t,22,28,29,41)*.81,.71)
}
let accumulator
export function launch(target,assets,f){
 if(f<147||f>=211)return
 prepare(assets.type)
 const t=f-144
 const shutter=.28*win(t,2,6,11,16)+.34*win(t,54,58,63,66)
 if(shutter<.01){
  renderSample(target,assets,t)
  layer(target,1-ease(t,64,67),()=>target.drawImage(screen,0,0))
  return
 }
 if(!accumulator){
  const surface=document.createElement('canvas');surface.width=W;surface.height=H
  accumulator=surface.getContext('2d',{alpha:false})
 }
 const steps=9
 for(let i=0;i<steps;i++){
  renderSample(target,assets,t+((i+.5)/steps-.5)*shutter)
  accumulator.globalAlpha=1/(i+1)
  accumulator.drawImage(screen,0,0)
 }
 layer(target,1-ease(t,64,67),()=>target.drawImage(accumulator.canvas,0,0))
}
