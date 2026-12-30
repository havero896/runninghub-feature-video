import {launch} from './launch.js'
import MARK from './mark.json'
import timing from './timing.json'
import {pane} from './glass.js'
import {pullStart, cameraAt, cardAt, catSample, liveFrames} from './outro.js'
const W=1920,H=1080,pi=Math.PI, mix=(a,b,k)=>a+(b-a)*k
const sat=x=>Math.min(1,Math.max(0,x)),lin=(f,a,b)=>sat((f-a)/(b-a)),smooth=x=>x*x*(3-2*x),ez=(f,a,b)=>smooth(lin(f,a,b)),out=(f,a,b)=>1-(1-lin(f,a,b))**4
const win=(f,a,b,c,d)=>ez(f,a,b)*(1-ez(f,c,d))
const lerp=(u,v,t)=>u.map((x,i)=>mix(x,v[i],t))
// Map gesture time only. Footage, switch points and the soundtrack have
// independent clocks. Linear segments retain the keyed easing inside each cue.
const clock=(f,points)=>{
 for(let i=1;i<points.length;i++){
  const [b,y]=points[i], [a,x]=points[i-1]
  if(f<=b)return mix(x,y,lin(f,a,b))
 }
 return points[points.length-1][1]
}
const keys=(f,arr)=>{let v=arr[0][1];for(let j=1;j<arr.length;j++)v=mix(v,arr[j][1],ez(f,arr[j-1][0],arr[j][0]));return v}
const rand=i=>((Math.sin(i*77.834+5.31)*46831.3%1)+1)%1
const font='-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif'
const mono='"SF Mono", ui-monospace, Menlo, monospace'
let c,F,A
// [output frame, version 1 cue]. Sample all graphics at fractional times
// and make the two dancers' source clocks identical in either cut.
export function cue(frame,contrast=true){return contrast?clock(frame,timing):frame}
// Only the top-right card uses this local clock. The car ignites on F1058.
export function relight(frameNo){
 const u=lin(frameNo,1071,1116)
 const position=clock(frameNo,[
  [950,66],[951,67],[957,69],[1071,92],[1083,95],
  [1090,96],[1103,103],[1115,112],[1134,136],[1141,144],[1151,155]
 ])
 return {position,drag:.72*smooth(u)+.28*u}
}
export function plan(frameNo,contrast=true){
 const f=cue(frameNo,contrast)
 const o={type:'ui/type.png'}
 const icons=s=>s.split(' ').forEach(n=>o[n]='ui/'+n+'.svg')
 const strip=s=>s.split(' ').forEach(n=>o[n+'Strip']='ui/'+n+'.jpg')
 const frame=(id,t,rate=24,key=id)=>{
  const num=String(Math.floor(Math.max(0,t)*rate+.00001)).padStart(4,'0')
  o[key]=(id==='高清'||id==='低清')?'quality/'+id+'/'+num+'.png':'frames/'+id+'/'+num+'.jpg'
 }
 if(f<550){
  o.nightBG='refs/night.png';o.vinylBG='refs/vinyl.png'
  for(let i=3;i<=12;i++)o['p'+i]='cast/'+i+'.png'
  // Slip the second shot under the opaque brand card. As the range settles,
  // keep dance movement behind it without extending the 15 s source.
  const dance=contrast&&frameNo>=197?frameNo-40:frameNo
  const t=6.05+Math.min(dance,539)/60
  frame('night',t,30);frame('vinyl',t,30)
 }
 if(f>=218&&f<550){
  for(const n of ['sidebar','bar','bottom','tabs'])o[n]='ui/'+n+'.png'
  strip('night vinyl road')
  icons('scissors replace_location replace_person play pause volume minus plus fit upload sparkle check')
 }
 if(f>=518&&f<808){
  frame('road',roadTime(f),30)
  o.sea='refs/sea.jpg'; icons('replace_location upload sparkle check')
 }
 // The whip transition keeps its old samples. Within the orbit, the
 // camera plate is sampled at 72 Hz then played at 60 Hz below the UI.
 if(f>=794&&f<952){
  if(f<808)frame('cam',(66+(f-808)/3)/24)
  else o.cam='orbit/'+String(frameNo).padStart(4,'0')+'.png'
  icons('move_camera')
 }
 if(f>=860&&f<1177){
  // Let the car appear before the stroke, keeping the subject continuous.
  const fireTime=4.09+(f-1043)/60
  frame('prompt',f<1043?clock(f,[[860,0],[934,.26+16/60],[1043,.26+125/60]]):fireTime)
  if(f<1043)frame('prompt',fireTime,24,'portrait')
  // Run the warm part through the prompt. Interpolate the original
  // 95 -> 96 colour change under the moving globe, then continue in blue.
  if(frameNo<950)frame('light',clock(f,[[918,1.81],[960,3.08]]))
  else{
   const {position}=relight(frameNo)
   frame('light',Math.floor(position),1)
   if(position%1>0)frame('light',Math.ceil(position),1,'lightNext')
  }
  frame('angle',clock(f,[[918,.04],[945,.35],[991,2.32],[1012,2.8],[1080,3.47],[1142,5.08],[1177,5.78]]))
  frame('light',2.9,24,'warm');frame('light',4.9,24,'cold')
  icons('brush relight change_angle')
  if(f>980&&f<1081)o.send='ui/send.png'
 }
 if(f>=1124&&frameNo<=pullStart){
  frame('race',103/24+((contrast?frameNo:f)-1154)/60);icons('fps_boost upscale')
  if(f>=1172){
   // Keep a native cadence once the paw exits. Use the same HD frame
   // number on both sides of the slider throughout the comparison.
   const pose=contrast&&f>=1252&&f<1311?Math.round(mix(222,251,lin(frameNo,1239,1314))):catFrame(f)
   frame('高清',pose/24);frame('低清',pose/24)
  }
 }
 if(frameNo>144&&frameNo<211)frame('night',6.05+frameNo/60,30,'liveStage')
 if(f>=808)strip('night vinyl road cam race angle light prompt 高清')
 if(frameNo>pullStart&&frameNo<1414){
  const live=liveFrames(frameNo)
  for(const [k,n] of Object.entries(live))frame(k,n,1,k+'Hero')
  frame('高清',Math.ceil(catSample(frameNo)),1,'catNext')
 }
 return o
}
const roadTime=f=>111*.0127*lin(f,518,623)+Math.max(0,f-623)/60
// The unrounded pose drives the 60 fps divider. The two 24 fps pictures
// keep the identical sample from the original timeline, including the meow.
const catPose=f=>mix(185,251,lin(f,1172,1314))
const catFrame=f=>f<1315?Math.round(catPose(f)):Math.min(256,252+Math.floor((f-1315)/4))

// Divider x in the supplied 1920-wide feature demo. Source frames 185–221
// correspond to demo frames 165–201. The last point clears the right edge.
const pawX=[
 64,139,209,266,308,344,377,411,448,484,520,558,598,
 642,691,746,805,866,927,988,1048,1110,1173,1235,1295,
 1350,1403,1452,1500,1546,1593,1640,1689,1736,1784,1831,1879,1920,
]
export function catDivider(frame){
 const pos=catPose(frame)-185
 if(pos>=pawX.length-1)return 1
 const j=Math.floor(pos)
 return mix(pawX[j],pawX[j+1],pos-j)/1920
}

const save=fn=>{c.save();fn();c.restore()}
const alpha=(a,fn)=>{if(a>.0001)save(()=>{c.globalAlpha*=sat(a);fn()})}
const rrect=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,Math.max(0,r||0))}
const box=(x,y,w,h,col,r=0)=>{c.fillStyle=col;if(!r){c.fillRect(x,y,w,h)}else{rrect(x,y,w,h,r);c.fill()}}
const edge=(x,y,w,h,r,col,l=1)=>{rrect(x,y,w,h,r);c.lineWidth=l;c.strokeStyle=col;c.stroke()}
const clip=(x,y,w,h,r,fn)=>save(()=>{rrect(x,y,w,h,r);c.clip();fn()})
const pic=(id,...p)=>c.drawImage(A[id],...p)
const line=(x,y,u,v,col,l=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=l;c.stroke()}
function text(t,x,y,size,weight=500,col='#fff',align='left',family=font,spacing=0){
 c.font=weight+' '+size+'px '+family;c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.letterSpacing=spacing+'px';c.fillText(t,Math.round(x),Math.round(y));c.letterSpacing='0px'
}
function grad(g,cols){cols.forEach((c,i)=>g.addColorStop(Array.isArray(c)?c[0]:i/(cols.length-1),Array.isArray(c)?c[1]:c));return g}
const linear=(x,y,u,v,...colors)=>grad(c.createLinearGradient(x,y,u,v),colors)
function glow(x,y,w,h,col){
 save(()=>{c.translate(x,y);c.scale(w,h);box(-1,-1,2,2,grad(c.createRadialGradient(0,0,0,0,0,1),[col,'#ffffff00']))})
}
function shadow(blur,y,color,fn){save(()=>{c.shadowBlur=blur;c.shadowOffsetY=y;c.shadowColor=color;fn()})}
function sweep(x,y,w,h,u,opacity=.65){
 if(u<=0||u>=1)return
 const q=x+mix(-.25*w,w*1.3,u)
 alpha(opacity,()=>{box(x,y,w,h,linear(q-.18*w,y,q+.16*w,y+h*.26,'#fff0','#fff3','#fff9','#fff1','#fff0'))})
}
// Keep the tip fixed through pickup, drag and release, even on a zoomed timeline.
function mouse(x,y,k=1,pressed=0,drag=0){
 save(()=>{
  c.translate(Math.round(x),Math.round(y))
  k*=1-.12*pressed-.05*drag
  c.scale(k,k)
  const path=new Path2D('M0 0L3 46L14 34L23 54L31 50L22 31L39 31Z')
  // Press and drag affect scale only. Keep the white tip visible throughout.
  c.lineJoin='round'
  c.lineWidth=3.4
  c.strokeStyle='#000'
  c.fillStyle='#fff'
  shadow(6,3,'#000a',()=>c.stroke(path))
  c.fill(path)
 })
}
// V2's centre-out replacement. Split 20 px cells into 10 and 5 px squares
// toward the edges. Each output pixel belongs to exactly one source.
const masks=new Map()
function tileTimes(seed){
 if(masks.has(seed))return masks.get(seed)
 const field=new Float32Array(384*216)
 function cell(x,y,d){
  const cx=(x+d/2)/W,cy=(y+d/2)/H
  const id=x+y*W+seed
  const edge=Math.hypot((cx-.5)*2,(cy-.5)*2)
  const radius=Math.max(edge*.85,Math.max(Math.abs(cx-.5),Math.abs(cy-.5))*2)
  if(d>5 && radius>(d===20?.48:.79)+.16*(rand(id+1925)-.5)){
   const r=d/2
   cell(x,y,r);cell(x+r,y,r);cell(x,y+r,r);cell(x+r,y+r,r)
   return
  }
  const dx=(cx-.49)*2,dy=(cy-.565)*1.81
  const cluster=rand(Math.floor(x/60)+Math.floor(y/60)*32)
  const noise=(.008+.095*d/20)*(rand(id)-.5)
  const at=.54*Math.hypot(dx,dy)*.71+.16*cx+(.015+.040*d/20)*cluster+noise+.067
  for(let j=y/5;j<(y+d)/5;j++)field.fill(at,j*384+x/5,j*384+(x+d)/5)
 }
 for(let y=0;y<H;y+=20)for(let x=0;x<W;x+=20)cell(x,y,20)
 masks.set(seed,field)
 return field
}
function prism(t,first,second,seed){
 if(t<=0||t>=1){pic(t>=1?second:first,0,0,W,H);return}
 pic(first,0,0,W,H)
 const field=tileTimes(seed),wave=t*1.04
 const tiles=new Path2D()
 for(let j=0;j<216;j++){
  let start=-1
  for(let i=0;i<=384;i++){
   const visible=i<384 && field[j*384+i]<wave
   if(visible&&start<0)start=i
   if(!visible&&start>=0){tiles.rect(start*5,j*5,(i-start)*5,5);start=-1}
  }
 }
 save(()=>{c.clip(tiles);pic(second,0,0,W,H)})
}
function fan(x,y,scale,ids,t=1){
 save(()=>{
  c.translate(x,y);c.scale(scale,scale)
  for(const i of [0,4,1,3,2]){
   const h=i-2
   save(()=>{c.translate(h*(87+71*t),11*h*h);c.rotate(h*.073*t)
    shadow(18,11,'#0007',()=>box(-91,-134,182,268,'#19191bfd',21))
    clip(-91,-134,182,268,21,()=>{
     box(-91,-134,182,268,linear(-70,-140,60,132,'#ffffff48','#ffffff2b','#ffffff08'))
     pic('p'+ids[i],-86,-128,172,306)
    });edge(-91,-134,182,268,21,'#ffffff79',1.6)
   })
  }
 })
}
function cards(t,ids,sign,bg){
 if(t<=0||t>=65)return
 const u=out(t,0,32),p=ez(t,43,60),b=out(t,4,29)
 const cx=960+sign*(1-u)*920,cy=796+(1-u)*354-p*148
 const k=(.81+.19*u)*(1-.71*p)
 alpha(win(t,0,10,47,58),()=>{
  save(()=>{c.translate(cx,cy);c.rotate(-sign*(1-u)*.16);c.scale(k,k)
   // The image and talent travel as a group.
   save(()=>{c.translate(sign*433*b,15*b);c.rotate(.105*sign);shadow(19,12,'#0009',()=>box(-152,-93,304,186,'#17181a',17))
    clip(-152,-93,304,186,17,()=>pic(bg,-164,-93,332,186));edge(-152,-93,304,186,17,'#ffffff9a',1.6)})
   fan(-sign*72,0,.89,ids,b)
  })
 })
 alpha(win(t,0,9,49,65),()=>mouse(cx-sign*14+sign*p*230,cy+84-56*p,1.1,win(t,35,41,43,51),1-ez(t,42,49)))
}
function flare(x,y,p,size=1){
 if(p<=0)return
 alpha(p,()=>{c.globalCompositeOperation='screen'
  glow(x,y,310*size,3.7*size,'#f6faffee');glow(x,y,47*size,40*size,'#fdfefeef')
  glow(x,y,4*size,72*size,'#edf3ffbc');glow(x,y,193*size,95*size,'#c9dbf945')})
}
function open(){
 if(F<218){
  if(F<104)prism(lin(F,51,77),'night','vinyl',13)
  else prism(lin(F,140,155),'vinyl','night',89)
  cards(F-7,[3,4,5,6,7],1,'vinylBG')
  cards(clock(F,[[108,0],[129,32],[138,42],[154,65]]),[10,12,8,11,9],-1,'nightBG')
 }
}
export function draw(ctx,frameNo,assets,contrast=true){
 const f=cue(frameNo,contrast)
 c=ctx;F=f;A=assets;c.imageSmoothingQuality='high';box(0,0,W,H,'#101114')
 if(f>=218&&f<550)desk(contrast)
 if(f<232)open()
 if(frameNo>144&&frameNo<211)launch(c,A,frameNo)
 if(f>=550&&f<808)road()
 if(f>=794&&f<808)orbit()
 if(f>=808&&f<1177)gallery(frameNo)
 if(f>=1124&&frameNo<=pullStart)pair()
 if(frameNo>pullStart){F=frameNo;end()}
}
function thumb(name,index,x,y,w,h){
 const im=A[name+'Strip'],ct=({night:15,vinyl:15,road:8,cam:7,angle:8,light:8,prompt:8,race:10,'高清':12})[name]
 c.drawImage(im,((name==='road'&&index%8===2?1:Math.abs(index)%ct))*192,0,192,108,x,y,w,h)
}
function block(name,at,len,x,y,w,h,id,lab,ord,shown=1,chosen=false){
 if(shown<=0)return
 const wid=Math.round(w*shown),tw=Math.ceil(h*16/9)
 clip(x,y,wid,h,8,()=>{
  for(let i=0;i*tw<w;i++)thumb(name,Math.floor(at+i*tw/w*len),x+tw*i,y,tw,h)
  box(x,y,w,h,linear(x,y,x,y+h,'#000b','#0004','#0002'))
  if(id){
   if(id==='replace_location'){
     for(let j=0;j*tw<w;j++)pic('vinylBG',x+j*tw,y,tw,h)
     box(x,y,w,h,linear(x,y,x,y+h,'#000d','#0005','#0002'))
   }
   pic(id,x+10,y+6,13,13)
   shadow(3,1,'#000a',()=>{text(lab,x+29,y+13,12,600);text(len.toFixed(1)+' 秒',x+37+lab.length*12,y+13,11,450,'#eee')})
  }else{
   box(x+4,y+4,19,16,'#101010cc',4);text(ord+'',x+13,y+12,11,600,'#fff','center')
  }
  sweep(x,y,w,h,shown,.95)
 })
 if(chosen||shown<1)edge(x,y,wid,h,8,'#f7f7f9',1.6)
 if(shown<1){glow(x+wid,y+h/2,50,52,'#d9e9ff6c');glow(x+wid,y+h/2,7,32,'#fff')}
}
const lime='#e2ff1a'
function glassPanel(x,y,w,h,r){
 shadow(24,9,'#0007',()=>box(x,y,w,h,'#17191cf9',r))
 box(x,y,w,h,linear(x,y,x+w,y+h,'#ffffff16','#ffffff00','#ffffff0c'),r)
 edge(x+.55,y+.55,w-1.1,h-1.1,r,'#ffffff40',1.12)
}
function generate(x,y,w,h,enabled,z,pressed,label='生成'){
 save(()=>{
  c.translate(x+w/2,y+h/2);c.scale(1-.047*pressed,1-.047*pressed)
  const r=h*.32
  if(enabled)glow(0,1,w*.7,h*1.16,'#e4ff1a23')
  box(-w/2,-h/2,w,h,enabled?lime:'#ffffff14',r)
  if(enabled)clip(-w/2,-h/2,w,h,r,()=>sweep(-w/2,-h/2,w,h,z))
  const size=.42*h
  save(()=>{if(enabled)c.filter='brightness(0)';pic('sparkle',-size*(.74+.50*label.length),-size/2,size,size)})
  text(label,size*.62,0,size,650,enabled?'#161716':'#fffb','center')
 })
}
function sceneCard(name,x,y,w,h,round=9){
 shadow(12,5,'#0006',()=>box(x,y,w,h,'#101216',round))
 clip(x,y,w,h,round,()=>pic(name,x,y,w,h))
 edge(x,y,w,h,round,'#ffffff77',1.3)
}
function drawnCheck(x,y,a,r){
 alpha(a,()=>{box(x-r,y-r,r*2,r*2,lime,r);c.filter='brightness(0)';pic('check',x-r*.69,y-r*.69,r*1.38,r*1.38)})
}
function popup(f){
 if(f<337||f>441)return
 const t=clock(f,[[337,-1],[338,0],[351,16],[376,48],[382,56],[398,77],[402,82],[426,97],[430,104],[441,119]])
 const show=win(t,-1,10,104,119),drop=ez(t,46,53),drop2=ez(t,75,81)
 const press=win(t,92,97,99,105)
 alpha(show,()=>{
  c.translate(343,146);const z=.89+.11*show;c.translate(0,195);c.scale(z,z);c.translate(0,-195)
  glassPanel(0,0,369,389,22)
  c.globalAlpha*=ez(show,.62,1)
  pic('replace_person',23,22,21,21);text('换人',53,33,22,630)
  const zone=(y,h,over)=>{
   box(22,y,325,h,'#00000025',12)
   save(()=>{c.setLineDash([4,4]);edge(22,y,325,h,12,over?'#fff':'#ffffff66',1.4)})
  }
  zone(66,137,t>33&&t<53)
  alpha(1-drop,()=>{pic('upload',171,98,27,27);text('拖入人物参考图',184,158,16,490,'#eee','center')})
  alpha(drop,()=>{
   clip(22,66,325,137,12,()=>{
    for(let i=0;i<5;i++)pic('p'+(3+i),8+i*65,71,94,167)
   })
   drawnCheck(330,81,1,10)
  })
  zone(218,74,t>62&&t<82)
  pic('replace_location',36,246,19,19);text('换地点',62,256,18,600)
  alpha(1-drop2,()=>{text('夜空',198,256,15,520,'#ccc','right');sceneCard('nightBG',216,226,120,58,8)})
  alpha(drop2,()=>{text('唱片舞台',198,256,15,520,'#fff','right');sceneCard('vinylBG',216,226,120,58,8);drawnCheck(330,233,1,10)})
  generate(22,312,325,55,t>=82,lin(t,82,103),press)
 })
 // First drop the five cut-outs. The second drag replaces the stage image.
 const v=ez(t,15,48),q=ez(t,53,77)
 const cx=798-270*v,cy=511-233*v-53*Math.sin(v*pi)
 const sx=831-213*q,sy=505-104*q-47*Math.sin(q*pi)
 alpha(win(t,8,19,47,56),()=>fan(cx,cy,.29+v*.075,[3,4,5,6,7],1))
 alpha(win(t,47,55,76,82),()=>{const w=155-35*q;sceneCard('vinylBG',sx-w/2,sy-w*.272,w,w*.544,10)})
 const p=keys(t,[[0,0],[16,1]])
 let x=mix(101,cx,p),y=mix(364,cy+14,p)
 if(t>=48){
  x=mix(528,sx,ez(t,48,56));y=mix(292,sy+8,ez(t,48,56))
  x=mix(x,540,ez(t,78,96));y=mix(y,486,ez(t,78,96))
 }
 const drag=win(t,14,17,48,52)+win(t,54,57,77,81)
 const down=Math.max(press,1-ez(t,1,5),win(t,13,16,17,21),win(t,53,56,57,61))
 alpha(win(t,-1,0,105,118),()=>mouse(x,y,.87,down,drag))
}
function desk(contrast){
 const f=F,full=[964,347.25,1.92],base=[800,450,1.2]
 // The selection and the completed two tracks each get a static camera.
 let view=lerp(full,base,ez(f,218,244))
 view=lerp(view,[810,655,2.06],ez(f,244,260))
 view=lerp(view,[528,305,1.75],ez(f,319,339))
 view=lerp(view,[964,445,1.36],ez(f,426,453))
 view=lerp(view,full,ez(f,514,549))
 const [cx,cy,k]=view
 const start=376,end=1552,px=73.5,a=560,b=964,d=b
 const p=ez(f,275,298),w=Math.round((b-a)*p),cut=f>=260
 const now=f<319?keys(f,[[218,1.75],[258,2.5],[275,2.5],[298,8]]):
   f<426?keys(f,[[319,8],[345,2.5],[426,2.5]]):
   f<531?mix(2.5,8,lin(f,426,531)):mix(8,8.6,lin(f,531,549))
 const hx=Math.round(start+now*px),tc=(t)=>'00:'+String(Math.floor(t)).padStart(2,'0')+':'+String(Math.floor((t%1)*30)).padStart(2,'0')
 const selected=win(f,275,280,446,464)
 save(()=>{
 c.translate(960-cx*k,540-cy*k);c.scale(k,k)
 box(-100,-100,1800,1100,'#141414')
 pic('sidebar',0,0,328,892)
 alpha(ez(f,435,453),()=>box(0,0,328,892,'#141414bd'))
 box(336,8,1256,884,'#1f1f1f',14)
 pic('bar',0,0,1430,108,345,10,715,54)
 for(const [x,show] of [[18,win(f,330,338,432,450)],[172,win(f,380,398,432,450)]]){
  alpha(show,()=>{box(x,327,146,72,'#edff5514',12);edge(x,327,146,72,12,'#efff91',1.3)})
 }
 box(346,66,1236,562.5,'#101010',12)
 clip(464,66,1000,562.5,12*(1-ez(f,510,549)),()=>{
  c.translate(464,66);c.scale(1000/W,1000/W)
  if(f<=518){
   prism(lin(f,433,455),'night','vinyl',13)
   alpha(win(f,245,263,319,337),()=>box(0,0,W,H,'#090a0d6b'))
  }
  else{
   // A solid edge travels with the playhead at the next edit point.
   const s=ez(f,518,544),left=Math.round((1-s)*(W+26)),gap=26
   pic('vinyl',left-W-gap,0,W,H);pic('road',left,0,W,H)
   if(s>0&&s<1)glow(left-12,540,51,1000,'#edf5ff44')
  }
 })
 alpha(win(f,231,242,505,520),()=>{
  box(356,76,235,35,'#141414ed',9);box(359,79,42,28,'#3a3a3a',7)
  text('成片',380,93,12,600,'#fff','center')
  text('原片',411,93,12,450,'#aaa');text('滑动对比',448,93,12,450,'#aaa');text('并排对比',521,93,12,450,'#aaa')
  text('00:00:00–00:16:00',1566,93,12,500,'#bcbcbc','right')
 })
 box(374,665,1180,50,'#171717',8);box(374,721,1180,50,'#171717',8)
 for(let i=0;i<=64;i++){
  const x=Math.round(start+i*px/4)
  line(x,i%8?657:652,x,662,i%8?'#444':'#777',.9)
  if(i%8===0)text(tc(i/4),x,645,11,450,'#ababab','center',mono)
 }
 if(cut){
  block('night',6,2.5,start,779,a-start-2,44,null,null,1)
  block('night',8,5.5,a+1,779,d-a-3,44,null,null,2)
 }else block('night',6,8,start,779,d-start-2,44,null,null,1)
 block('road',0,1.35,d,779,end-d,44,null,null,cut?3:2)
 alpha(win(f,259,261,263,274),()=>{glow(a,800,67,92,'#dfecff8c');line(a,777,a,825,'#fff',2)})
 alpha(selected,()=>{
  if(w<4)return
  box(a,721,w,50,'#f6f6fa30',8);edge(a,721,w,50,8,'#d1d1d1',1.2)
  for(const x of [a,a+w-10]){box(x,721,10,50,'#dedede',4);box(x+4,739,2,14,'#333',1)}
  if(w>114)text('已选 '+(p*5.5).toFixed(1)+' 秒',a+w/2,746,contrast?15:12,550,'#fff','center')
  box(a,776,w,49,'#ffffff14',6)
  alpha(win(f,294,300,319,333),()=>edge(a,721,w,50,8,'#e2ff1ae0',1.45))
 })
 block('vinyl',8,5.5,a,721,b-a-2,50,'replace_person','换人',0,ez(f,446,467),f<515)
 block('vinyl',8,5.5,a,665,b-a-2,50,'replace_location','换地点',0,ez(f,455,478),f<515)
 alpha(win(f,478,484,503,514),()=>{
  for(const y of [665,721])edge(a,y,b-a-2,50,8,'#e2ff1ad9',1.75)
 })
 alpha(win(f,515,528,535,547),()=>{edge(d,778,end-d,46,8,'#fff',1.5);glow(d,800,50,64,'#d8e6ffc9')})
 const hx2=Math.min(end-30,Math.max(start+10,hx))
 line(hx,655,hx,827,'#fff',1.6)
 shadow(5,2,'#0007',()=>box(hx2-34,639,68,18,'#f5f5f5',6))
 text(tc(now),hx2,648,11,650,'#111','center',mono)
 pic('bottom',0,0,168,100,346,830,84,50)
 box(438,836,159,34,'#272727',17)
 text(tc(now),450,853,12,600,'#fff');text('/ 00:16:00',516,853,12,500,'#999')
 const hover=win(f,251,258,264,270)
 box(912,836,104,34,'#292929',17);alpha(hover,()=>box(912,836,104,34,'#444',17))
 pic('scissors',927,846,14,14);text('在此剪切',950,853,13,550)
 pic('bottom',1730,0,422,106,1360,830,211,53)
 const x=keys(f,[[243,1196],[258,1006],[263,1006],[275,a],[298,b],[319,b],[338,101]])
 const y=keys(f,[[243,592],[258,851],[263,851],[275,745],[298,745],[319,745],[338,364]])
 const m=Math.max(...[260,275,298,338].map(i=>win(f,i-4,i,i+1,i+4)))
 alpha(win(f,237,247,337,338),()=>mouse(x,y,.87,m,win(f,274,277,298,303)))
 popup(f)
 })
}
function road(){
 // Full source aperture throughout the scan. No zoom on either version.
 const f=clock(F,[[550,549],[562,550],[574,566],[583,580],[599,601],[616,619],[629,641]])
 pic('road',0,0,W,H)
 // One control, shown only after the road has filled the screen.
 const a=win(f,550,565,628,641),u=ez(f,566,581),d=ez(f,578,603)
 const x=1577,y=81
 alpha(a,()=>{
  const held=f>=601
  const width=274,height=79
  if(u>0)alpha(u,()=>{
   glassPanel(x-3,y+94,280,175,24)
   if(!held){
    save(()=>{c.setLineDash([6,6]);edge(x+8,y+105,258,153,15,'#ffffff72',2)})
    pic('upload',x+112,y+141,46,46)
    text('拖入地点参考图',x+137,y+218,22,480,'#efefef','center')
   }else{
    sceneCard('sea',x+10,y+106,254,151,15)
    drawnCheck(x+241,y+128,1,17)
   }
  })
  generate(x,y,width,height,true,lin(f,550,570),Math.max(win(f,561,566,567,573),win(f,613,619,621,629)),held?'生成':'换地点')
  const ax=x+136+(1-d)*48,ay=y+184+(1-d)*367
  if(!held)alpha(ez(f,572,582),()=>{const w=175+79*d;sceneCard('sea',ax-w/2,ay-w*.284,w,w*.568,15)})
  let mx=keys(f,[[550,1508],[565,1784],[568,1784],[580,ax]])
  let my=keys(f,[[550,326],[565,131],[568,131],[580,ay]])
  if(f>=580){mx=mix(ax,1775,ez(f,603,618));my=mix(ay,129,ez(f,603,618))}
  const down=win(f,562,566,568,573)+win(f,577,580,581,586)+win(f,615,619,621,629)
  mouse(mx,my,1.06,down,win(f,577,581,601,605))
 })
}
function orbit(){
 const f=F,s=ez(f,794,808)
 if(f<808){
  // Move along the horizon. Defocus each side before the horizontal motion covers the seam.
  const a=lin(f,794,808),q=Math.sin(a*pi)**1.65,b=1+q*.14
  const smudge=document.createElement('canvas')
  smudge.width=Math.max(8,Math.round(1920/(1+q*q*56)))
  smudge.height=Math.max(46,Math.round(1080/(1+q*q*16)))
  const g=smudge.getContext('2d',{alpha:false})
  g.imageSmoothingQuality='high'
  const rw=smudge.width,rh=smudge.height
  for(const name of ['road','cam']){
   const isCam=name==='cam',x=isCam?1:-1
   g.globalAlpha=isCam?ez(f,798,804):1
   g.drawImage(A[name],rw*((1-b)/2+x*q*.065),rh*(1-b)/2,rw*b,rh*b)
  }
  save(()=>{
   const stretch=Math.round(q*64)
   if(stretch)c.filter='blur('+stretch+'px)'
   c.drawImage(smudge,-stretch*3,-stretch*2,W+stretch*6,H+stretch*4)
  })
  glow(W*s,540,1200,1210,'rgba(244,247,251,'+q*.24+')')
  return
 }
 // The orbit window is anchored in the upper right. The lower-right
 // inset overlaps only the right end of the image, clear of the arc.
 const enter=ez(f,810,843),leave=ez(f,927,952)
 const w=mix(W,1648,enter)*(1-.28*leave),h=w*9/16
 const left=170*enter-177*leave,top=38*enter-122*leave,r=24*enter
 alpha(1-ez(f,930,952),()=>{
  plate(left,top,w,h,r,enter)
  clip(left,top,w,h,r,()=>{
   c.translate(left,top);c.scale(w/W,w/W)
   save(()=>{
    const blur=Math.round(35*ez(f,929,944))
    if(blur)c.filter='blur('+blur+'px)'
    pic('cam',0,0,W,H)
   })
   alpha(win(f,809,832,907,926),()=>{
   box(0,555,W,525,linear(0,555,0,H,'#10111500','#10111580'))
   const x=691,y=761,rx=517,ry=177,u=ez(f,822,902),v=pi*(.95-.9*u)
   for(let i=0;i<61;i++){
    const a=pi*(.05+.9*i/60),q=i%5===0?16:7
    line(x+rx*Math.cos(a),y+ry*Math.sin(a),x+(rx+q)*Math.cos(a),y+(ry+q)*Math.sin(a),'#ffffffa0',1.6)
   }
   for(const [stop,col,weight] of [[.05*pi,'#ffffff64',1.8],[v,'white',3.2]]){
    c.beginPath();c.ellipse(x,y,rx,ry,0,stop,.95*pi);c.strokeStyle=col;c.lineWidth=weight;c.stroke()
   }
   const dx=x+rx*Math.cos(v),dy=y+ry*Math.sin(v)
   glow(dx,dy,68,54,'#ffffff96');box(dx-9,dy-9,18,18,'#fff',10);edge(dx-19,dy-19,38,38,20,'#fff9',1.6)
   shadow(14,3,'#000e',()=>{pic('move_camera',x-111,823,46,46);text('环绕运镜',x-43,847,38,600,'#fff')})
   })
  })
  if(r>0)edge(left,top,w,h,r,'#ffffff38',1)
 })
}
function studio(u){
 box(0,0,W,H,'#090a0c')
 glow(901+60*u,413,1260,872,'#47494d9e');glow(1740,1030,800,730,'#30333970')
 save(()=>{c.translate(928-48*u,540);c.transform(1,0,-.18,1,0,0)
  for(let j=-6;j<=6;j++)line(-1500,j*104,1500,j*104,'#ffffff0b',1.1)
  for(let j=-10;j<=10;j++)line(125*j,-540,125*j,540,'#ffffff0b',1.1)
  for(let i=-10;i<=10;i+=2)for(let j=-6;j<=6;j+=2)box(i*125-1.7,j*104-1.7,3.4,3.4,'#ffffff40',1.4)
 })
 const st=['cam','vinyl','night','road','light','prompt','angle','race','高清']
 for(let i=0;i<19;i++){
  const a=i%2===0,sc=.4+rand(i+17)*1.12,w=212*sc,h=w*9/16
  const x=(i%10)*258-253-u*100*sc
  const y=(i<10?-69:855)+rand(i+23)*144+(i<10?-1:1)*u*41*sc
  save(()=>{c.translate(x,y);c.rotate(-.075+.12*rand(i+99));c.transform(1,0,-.045,1,0,0)
   alpha(.13+.14*rand(i+37),()=>{clip(0,0,w,h,12,()=>thumb(st[(i+4)%9],i+4,0,0,w,h));edge(0,0,w,h,12,'#fff8',1.4)})
  })
 }
 box(0,0,W,H,linear(0,0,0,H,'#08090b73','#08090b26','#08090b71'))
 // Blurred seams and graphite highlights on the back plane.
 for(let i=0;i<3;i++) {
  const x=420*i+110-u*87,y=i%2?99:933
  glow(x,y,431,1.5,'#dee5f658');glow(x,y,110,11,'#ecf1ff35')
 }
}
function plate(x,y,w,h,r,amount=1){
 if(amount<=0)return
 // An even 3 px optical margin. No independent lip or offset highlight.
 const a=amount*3,ax=x-a,ay=y-a,aw=w+2*a,ah=h+2*a,ar=r+a
 alpha(amount,()=>{
  shadow(22,9,'#0007',()=>box(x,y,w,h,'#141516cc',r))
  box(ax,ay,aw,ah,linear(ax,ay,ax+aw,ay+ah,'#ffffff34','#ffffff0c','#ffffff1c','#ffffff0f','#ffffff2a'),ar)
  edge(ax+.5,ay+.5,aw-1,ah-1,Math.max(0,ar-.5),linear(ax,ay,ax+aw,ay+ah,'#ffffff60','#ffffff14','#ffffff34','#ffffff11','#ffffff52'),1)
 })
}
function badge(x,y,id,name,a=1,sc=1){
 alpha(a,()=>{c.translate(x,y);c.scale(sc,sc)
  shadow(11,3,'#000a',()=>{pic(id,0,0,35,35);text(name,48,19,32,610,'#fff','left',font,1)})
 })
}
function sendButton(x,y,t,pressed){
 const hover=win(t,52,63,70,79)
 const d=60*(1-.105*pressed)
 save(()=>{
  c.translate(x,y)
  c.filter='brightness('+(1.11+.24*hover-.30*pressed)+')'
  shadow(5,2,'#0006',()=>pic('send',-d/2,-d/2,d,d))
 })
}
function prompt(t){
 const p=out(t,0,17)
 alpha(p*(1-ez(t,86,101)),()=>{
  const x=47,y=68,w=412,h=87
  c.translate(0,Math.round((1-p)*19))
  const u=lin(t,11,53)
  line(x+178,y+h,225,313,'#ffffffba',1.4)
  edge(217,305,16,16,9,'#fff',2)
  shadow(22,9,'#0007',()=>box(x,y,w,h,'#14161ac2',36))
  clip(x,y,w,h,36,()=>{
   save(()=>{c.filter='blur(14px)';pic('prompt',0,0,1032,580.5)})
   box(x,y,w,h,'#17181c9c')
  })
  edge(x,y,w,h,36,linear(x,y,x+w,y+h,'#fff4','#fff7','#fff2','#fffb'),1.4)
  const chars='让汽车燃烧起来',n=Math.min(7,Math.floor(u*7.9))
  // A single fixed baseline. Reveal by glyph, never reflow the string.
  text(chars.slice(0,n),x+31,y+44,35,610,'#fff','left',font,1)
  if(t>8&&t<56)box(x+32+36*n,y+26,2,35,'#fffd')
  const bx=x+w-48,by=y+44,down=win(t,62,68,69,74)
  sendButton(bx,by,t,down)
  const z=ez(t,42,66)
  alpha(win(t,38,51,73,86),()=>mouse(bx+14+145*(1-z),by+12+128*(1-z),.78,down))
 })
}
function lighting(f,z){
 const a=win(f,943,957,1124,1140)
 alpha(a,()=>{
  // The V1 sphere rolls with the drag. Match the V3 direction of the light.
  const x=524,y=145,r=56
  shadow(12,4,'#0008',()=>box(x-76,y-78,152,195,'#121518a9',20))
  edge(x-76,y-78,152,195,20,'#ffffff54',1.25)
  const dx=Math.sin((.5-z)*2.9)*r*.74,dy=(-.2+.38*Math.cos(z*pi))*r
  clip(x-r,y-r,r*2,r*2,r,()=>{
   box(x-r,y-r,2*r,2*r,grad(c.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,2*r),[
    '#eeeeeed0',[.13,'#cfcfcf55'],[.28,'#55555577'],[.61,'#11111199'],'#99999977']),r)
   save(()=>{
    c.translate(x,y)
    c.scale(2*r/100,2*r/100)
    c.rotate((12-22*z)*pi/180)
    const grid=(cy,rx,ry,col,width)=>{
     c.beginPath();c.ellipse(0,cy,rx,ry,0,0,2*pi)
     c.lineWidth=width;c.strokeStyle=col;c.stroke()
    }
    for(let n=0;n<6;n++)grid(0,Math.max(.5,48*Math.abs(Math.cos(n*pi/6+z*1.6))),48,'#ffffff84',.85)
    for(let n=-2;n<=2;n++)grid(n*17,Math.sqrt(48**2-(n*17)**2),6-Math.abs(n),'#ffffff96',.85)
   })
   box(x-r,y-r,2*r,2*r,grad(c.createRadialGradient(x,y,r*.69,x,y,r),['#ffffff00','#ffffff07','#ffffff43']),r)
  })
  edge(x-r,y-r,r*2,r*2,r,'#ffffffac',1.25)
  glow(x+dx,y+dy,23,23,'#ffffffdb')
  edge(x+dx-9,y+dy-9,18,18,9,'#ffffffed',1)
  box(x+dx-5.2,y+dy-5.2,10.4,10.4,'#fff',5.2)
  line(x-51,y+77,x+51,y+77,'#fff6',3);line(x-51,y+77,x+dx,y+77,'#fff',3)
  box(x+dx-5,y+72,10,10,'white',5)
  text('光照方向',x,y+99,19,580,'#fff','center')
  for(let j=0;j<2;j++){
   const q=j===0?1-z:z
   const xx=24,yy=24+j*69
   alpha(.51+.49*q,()=>sceneCard(j?'cold':'warm',xx,yy,102,57,10))
   alpha(q,()=>edge(xx-1,yy-1,104,59,10,'#fff',2.4))
  }
  alpha(win(f,1066,1072,1117,1124),()=>mouse(x+dx+9,y+dy+8,.68,win(f,1068,1071,1072,1077),win(f,1069,1073,1115,1119)))
 })
}
// The whole figure and flower come from one continuous take. Run the
// boundary exclusively through open sky and the field, clear of the car.
let matte
function followSubject(body,portrait,frame){
 if(!matte){
  matte=document.createElement('canvas');matte.width=854;matte.height=480
  const m=matte.getContext('2d')
  m.fillStyle='#fff';m.filter='blur(13px)'
  m.fill(new Path2D('M369 -65 L920 -65 L920 550 L258 550 L275 424 Q280 378 329 353 Q374 328 374 291 L374 140 Z'))
 }
 const patch=document.createElement('canvas')
 patch.width=854;patch.height=480
 const p=patch.getContext('2d')
 p.drawImage(portrait,0,0)
 p.globalCompositeOperation='destination-in'
 p.globalAlpha=1
 p.drawImage(matte,0,0)
 p.globalAlpha=1
 p.globalCompositeOperation='destination-over'
 p.drawImage(body,0,0)
 return patch
}
function gallery(frameNo){
 const f=F,v=ez(f,1124,1154)
 const light=relight(frameNo)
 if(A.portrait)A.prompt=followSubject(A.prompt,A.portrait,f)
 studio((f-918)/148)
 if(f<952)orbit()
 if(f<860)return
 for(const [id,ic,txt,x,y,w,lag] of [
   ['light','relight','重打光',1206,133,622,13],
   ['angle','change_angle','换角度',1206,557,622,26],
   ['prompt','brush','提示词编辑',76,243,1032,0]]){
   const big=id==='prompt',h=w*9/16,lower=id==='angle'
   const g=big?ez(f,923,967):out(f,925+lag,951+lag)
   const incoming=out(f,860,887)
   const sc=big?mix(610/1032,1,g)-v*.37:1-.29*(1-g)-v*.49
   // The inset becomes the main prompt card in one continuous move.
   alpha(big?ez(f,860,876):ez(f,927+lag,939+lag),()=>{
    const cx=big?mix(1561+680*(1-incoming),x+w/2,g):x+w/2+(1-g)*420
    const cy=big?mix(859+65*(1-incoming),y+h/2,ez(f,929,967)):y+h/2+(1-g)*(lower?180:-160)
    c.translate(cx-v*680,cy+(lower?1:-1)*v*130)
    c.scale(sc,sc)
    if(!big)c.transform(1,-.06*(1-g),-.06*(1-g),1,0,0)
    c.translate(-w/2,-h/2)
    plate(0,0,w,h,21)
    clip(0,0,w,h,21,()=>{
     pic(id,0,0,w,h)
     if(id==='light'&&A.lightNext)alpha(light.position%1,()=>pic('lightNext',0,0,w,h))
     if(!big)alpha(win(f,992,1016,1084,1116),()=>box(0,0,w,h,id==='angle'?'#0609125e':'#06091236'))
     box(0,h-142,w,142,linear(0,h-142,0,h,'#07090a00','#090a0cb0'))
     badge(29,h-61,ic,txt,big?ez(f,878,892):ez(f,948,972),big?mix(1.30,1,g):.93)
     if(big)prompt(f-980)
     if(id==='light')lighting(frameNo,light.drag)
    })
    edge(0,0,w,h,21,'#ffffff26',.9)
   })
 }
}
function pair(){
 const f=F,start=ez(f,1124,1151)
 if(f<1172){
  const v=1-start,w=W*(.32+.68*start),h=w*9/16,x=(W-w)/2+v*1254,y=(H-h)/2+v*169
  if(v>0)plate(x,y,w,h,22*v,v)
  clip(x,y,w,h,22*v,()=>{
   pic('race',x,y,w,h)
   box(x,y+h*.63,w,h*.37,linear(0,y+h*.63,0,y+h,'#0000','#0009'))
   badge(x+91,y+h-137,'fps_boost','FPS 补帧',ez(f,1136,1150),1.32)
  })
  return
 }
 const t=(f-1172)*.4
 if(f<1282)studio(.6+lin(t,0,44)*.6)
 for(const old of [false,true]){
  const d=pane(t,old),{left:x,top:y,width:w,height:h,opacity:a}=d.group,r=d.clip.borderRadius
  alpha(a,()=>{
   plate(x,y,w,h,r,d.plate.opacity)
   clip(x,y,w,h,r,()=>{
    if(old){
     pic('race',x,y,w,h);box(x,y+h*.63,w,h*.37,linear(0,y+h*.63,0,y+h,'#0000','#0009'))
     const k=Math.max(.76,w/W*1.32)
     badge(x+91*w/W,y+h-137*k/1.32,'fps_boost','FPS 补帧',1,k)
    }else{
     const u=catDivider(F)
     // Sides share a pose and an opacity even during the panel entrance.
     if(u<1)clip(x+w*u,y,w*(1-u),h,0,()=>{
      c.imageSmoothingQuality='low'
      pic('低清',x,y,w,h)
     })
     if(u>0)clip(x,y,w*u,h,0,()=>pic('高清',x,y,w,h))
     if(u>0&&u<1){
      const g=x+w*u
      glow(g,y+h/2,47,h,'#ffffff41');line(g,y,g,y+h,'#ffffffbb',2)
      box(g-23,y+h/2-23,46,46,'#1c1d21b8',24);edge(g-23,y+h/2-23,46,46,24,'#ffffffbd',1.5)
      for(let s of [-1,1]){line(g+s*6,y+h/2-7,g+s*13,y+h/2,'#fff',2);line(g+s*6,y+h/2+7,g+s*13,y+h/2,'#fff',2)}
     }
     const k=w/1296
     alpha(win(f,1190,1205,1262,1281),()=>{
      box(x,y,w,h*.24,linear(0,y,0,y+h*.24,'#0009','#0000'));badge(x+36*k,y+36*k,'upscale','高清放大',1,k)
     })
    }
   })
   if(r>0)edge(x,y,w,h,r,'#ffffff22',.9)
  })
 }
}
// One short exposure around the moving camera. Each sample uses a complete
// opaque scene so the foreground cat correctly occludes the side cards.
let exposure
function end(){
 const target=c
 const aperture=.23*win(F,1286,1298,1315,1329)+.17*win(F,1375,1385,1394,1399)
 if(aperture<.01){outroScene(F);return}
 if(!exposure){
  const canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  exposure=canvas.getContext('2d',{alpha:false})
 }
 const steps=9
 save(()=>{
  try{
   for(let i=0;i<steps;i++){
    c=exposure
    c.reset();c.imageSmoothingQuality='high'
    outroScene(F+aperture*((i+.5)/steps-.5))
    target.globalAlpha=1/(i+1)
    target.drawImage(c.canvas,0,0)
   }
  }finally{c=target}
 })
}
function outroScene(f){
 const camera=cameraAt(f)
 const {pull,lock}=camera,shut=ez(f,1384,1414),logo=ez(f,1400,1428)
 const dark=ez(f,1374,1419)
 if(dark<1)studio(2+pull*.38+lock*.3)
 alpha(dark,()=>box(0,0,W,H,grad(c.createRadialGradient(960,490,0,960,490,1140),['#28282a','#1e1e20','#141416'])))
 // Two perforated film gates. The gap is left clear for the central row of stills.
 if(f<1430){
  for(const j of [-1,1]){
   alpha(win(f,1381,1396,1411,1429),()=>{
    const y=j<0?mix(-208,540,shut):mix(1288,540,shut)
    c.translate(960+j*286*(1-shut),y);c.transform(1,0,-.262,1,0,0)
    const edgeY=j<0?-644:0
    box(-1600,edgeY,3200,644,linear(0,0,0,j*600,'#35363a','#1f1f20','#111214'))
    for(let q=-10;q<11;q++)box(q*166-52,j*96-23,91,46,'#0d0e11',7)
    line(-1400,0,1400,0,'#ddecff70',2);glow(-j*153,0,1218,9,'#f3f4ffa6')
   })
  }
 }
 const frames=['night','vinyl','road','prompt','高清','light','angle','race']
 const size=mix(3.36,826/600*72/164,logo),mx=960,my=mix(540,433-826*(193/2-36)/600,logo)
 // Interleave the two rows, leaving room for the offset of the final perforated mark.
 if(f<1414){
  for(const i of [0,7,1,6,2,5,3,4]){
   const j=i%2,col=Math.floor(i/2),dir=j?1:-1,hero=i===4
   const {leftCenter:xx,topCenter:yy,width,height,closed,rotation,opacity:a}=cardAt(camera,i)
   // Separate the two rows vertically first, then gather them horizontally.
   // The two neighbours of the cat stay clear of its white glass edge.
   const gather=closed*(.09+.91*ez(closed,.21,.93))
   const x=mix(xx,mx+size*((col-1.5)*58+(j?10:-10)),gather)
   const y=mix(yy,my+size*dir*66.5,closed)
   const w=mix(width,size*58,closed)
   const h=mix(height,size*31,closed)
   alpha(a*(1-ez(f,1400,1413)),()=>{
    c.translate(x,y);c.rotate((1-closed)*rotation)
    const skew=mix((hero?.112:.148)*ez(f,1297,1320),.262,closed)
    c.transform(1,0,-skew,1,0,0)
    const r=(hero?pull:1)*10*(1-closed)
    if(r>0.5)plate(-w/2,-h/2,w,h,r,r/12)
    clip(-w/2,-h/2,w,h,r,()=>{
     // Shear the frame, keeping the footage inside it optically straight.
     c.transform(1,0,skew,1,0,0)
     const scale=1+skew*h/w+(hero?.055*ez(f,1330,1363):0)
     const k=frames[i]+'Hero',bw=w*scale,bh=h*scale
     pic(k,-bw/2,-bh/2,bw,bh)
     if(hero)alpha(catSample(F)%1,()=>pic('catNext',-bw/2,-bh/2,bw,bh))
    })
   })
  }
 }
 alpha(ez(f,1397,1413),()=>{
  c.translate(mx,my);c.scale(size,size);c.translate(-172.5,-82)
  for(let j=0;j<2;j++){
   save(()=>{
    const p=new Path2D(MARK[j])
    c.fillStyle=j?'#E0FC1A':'#F8F6F1';c.fill(p,'evenodd')
    c.clip(p,'evenodd')
    alpha(1-ez(f,1404,1414),()=>{
     for(let row=-1;row<=5;row++)for(let u=-1;u<6;u++){
      const slot=((u*2+j+row*3-(j?12:0))%8+8)%8
      const x=(j?67:47)+u*58,y=(j?-1:0)+row*33
      pic(frames[slot]+'Hero',x,y,58.2,33.1)
     }
    })
    sweep(0,0,345,164,lin(f,1411,1435),.83)
   })
  }
 })
 flare(960,540,win(f,1402,1411,1412,1421),1.52)
 // Use the exact crop from the Chinese HTML. Only the glyphs and copy are revealed here.
 if(f>=1410){
  save(()=>{
   c.translate(960-413,433-826*193/1200);c.scale(826/600,826/600)
   const split=[0,141,300,458,600]
   for(let j=0;j<4;j++){
    const k=out(f,1416+j*2,1434+j*2),x=split[j],w=split[j+1]-x
    clip(x,91,w,104,0,()=>pic('type',x,0,w,101,x,92+Math.round(109*(1-k)),w,101))
   }
   alpha(ez(f,1423,1440),()=>text('只改你想改的那一段',300,269,28,500,'#ececee','center',font,4))
  })
  alpha(ez(f,1427,1442),()=>text('RunningHub',960,930,32,630,'#e4e4e6','center',font,.8))
 }
}
