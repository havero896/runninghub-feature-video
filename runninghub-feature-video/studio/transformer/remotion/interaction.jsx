import {fit,glass} from './material.js'
import React from 'react'
import {FittingT,ArtT} from './little-t.jsx'
const ink='#e3ff1b';
const sat=x=>Math.max(0,Math.min(1,x)),ramp=(f,a,b)=>sat((f-a)/(b-a)),ease=(f,a,b)=>{let k=ramp(f,a,b);return k*k*(3-2*k)},out=(f,a,b)=>1-(1-ramp(f,a,b))**3;
const at=(x,y,w,h)=>({position:'absolute',left:x,top:y,width:w,height:h});
const center={display:'flex',alignItems:'center',justifyContent:'center'};
export function MiniT({k,hit,f,boss}){
 const hop=Math.sin(Math.PI*ease(f,hit-6,hit+2));
 const blink=(k>=15&&k<17||f>=hit-1&&f<hit+.5);
 const duck=boss?ease(f,hit+1,hit+5):0;
 const jiggle=hop*(boss?1.7:1)
 return <svg width="88" height="94" viewBox="0 0 88 94" style={{position:'absolute',bottom:-3,left:-44,filter:'drop-shadow(0 2px 7px #10111254)',transformOrigin:'50% 100%',transform:'translateY('+(-16*jiggle+duck*6)+'px) rotate('+(-5*jiggle+duck*10)+'deg) scaleY('+(1+.04*hop-.12*Math.sin(Math.PI*ease(f,hit,hit+5))-.28*duck)+')'}}>
 <g shapeRendering="crispEdges" fill={ink}>
 {boss&&<path d="M8 20V2H16V9H24V16H30V20H58V16H64V9H72V2H80V20Z"/>}
 <path d="M8 20H80V44H60V76H52V84H36V76H28V44H8Z"/>
 {!boss&&<><rect x="52" y="8" width="8" height="8"/><rect x="64" y="0" width="8" height="8"/></>}
 <path d="M27 76H38V84H23V80H27ZM54 76H62V80H66V84H54Z" transform={'translate(0 '+(k<12&&k%6<3?-2:0)+')'}/>
 <path d="M28 44H60V50H28Z" fill="#b9d509"/>
 <g fill="#171819" transform={'translate('+(boss?5:f<hit-6?-2:4)+' '+(blink?5:boss?-3:0)+')'}><rect x="28" y="26" width="7" height={blink?3:13}/><rect x="50" y="26" width="7" height={blink?3:13}/></g>
 </g></svg>
}
const mix=(a,b,t)=>a+(b-a)*t
const PI=Math.PI
function path(t,a,b,p,q,r,s){
 const u=ease(t,a,b),v=1-u
 return p.map((n,i)=>v*v*v*n+3*v*v*u*q[i]+3*v*u*u*r[i]+u*u*u*s[i])
}
// Each tap is timed in the 48 fps film. The actions share local key poses.
// The short hallway gesture starts with the portrait already attached.
const beats={
 outfit:[[387,387],[462,462],[492,492],[518,518]],
 boy:[[650,387],[656,403],[677,430],[690,445],[703,462],[708,474],[726,492],[770,507],[802,518]],
 cat:[[1380,387],[1397,404],[1421,430],[1436,445],[1452,462],[1468,492],[1495,505],[1509,518]]
}
function pose(frame,keys){
 let i=keys.findIndex(p=>p[0]>=frame)
 if(i<=0)return i===0?keys[0][1]:keys.at(-1)[1]
 const [a,u]=keys[i-1],[b,v]=keys[i]
 return mix(u,v,(frame-a)/(b-a))
}
function photo(t,kind){
 const m=ease(t,445,462),pickup=ease(t,404,409),drop=ease(t,409,425)
 const fly=Math.sin(PI*drop),click=Math.sin(PI*ease(t,402,409))
 const runner=kind==='boy',boss=kind==='cat'
 const [x,y]=runner
  ?path(t,406,430,[422,536],[109,484],[13,750],[190,902])
  :boss?path(t,409,430,[304,557],[190,503],[77,751],[190,902])
  :path(t,409,430,[487,533],[242,455],[77,765],[190,902])
 const w=(mix(runner?156:boss?195:184,88,drop))*(1-.07*click+.045*pickup*(1-drop))-8*m
 const arc=(runner?32:boss?69:86)*ease(t,412,421)*(1-ease(t,424,430))
 const ratio=boss?1:mix(runner ? .76 : .74,1,drop)
 return {x:x-arc-28.5*m,y:y+31*m,w,ratio,angle:-4*(1-drop)+10*fly-4*click}
}
function pointer(t,kind,extra){
 const {x,y,w}=photo(t,kind),corner=[x+.17*w,y+.24*w]
 if(t<404){
  if(kind==='boy')return corner
  if(kind==='cat')return path(t,391,404,[648,311],[590,323],[418,428],[337,604])
  return path(t,389,404,[854,702],[753,664],[643,565],[518.28,577.16])
 }
 if(t<=430)return corner
 if(t<446)return path(t,430,446,[204.96,923.12],[369,973],[529,847],[780+extra,920])
 const m=ease(t,445,462)
 const p=path(t,451,465,[0,0],[15,9],[70,50],[101,118])
 return [780+extra-69*m+p[0],920+38*m+p[1]]
}
function Cursor({t,kind,extra}){
 const [x,y]=pointer(t,kind,extra),fade=out(t,kind==='cat'?390:389,395)*(1-ease(t,456,465))
 const click=Math.sin(PI*ease(t,402,409))+.9*Math.sin(PI*ease(t,446,453))
 const hold=ease(t,406,416)*(1-ease(t,424,430))
 if(!fade)return null
 return <>
 {Array.from({length:7},(_,i)=>{
  let [a,b]=pointer(t-1.2*(i+1),kind,extra)
  const run=sat((Math.hypot(x-a,y-b)-16)/57)
  let size=i>4?8:11
  return <div key={i} style={{...at(Math.round((a+23)/10)*10,Math.round((b+28)/10)*10+(i%3===1?10:0),size,size),opacity:fade*run*(.99-i*.11),background:ink}}/>
 })}
 <svg style={{...at(x-4,y-4,69,85),opacity:fade,filter:'drop-shadow(0 3px 5px #0006)',transformOrigin:'4px 4px',transform:'scale('+(1-.19*click-.21*hold)+')'}} viewBox="0 0 69 85">
  <path d="M4 4L15 65L29 48L43 76L56 69L41 43L64 42Z" fill="#fff" stroke="#171719" strokeWidth="3.6" strokeLinejoin="round"/>
 </svg>
 </>
}
function Plus({style,color='#fafaf9'}){
 return <svg style={style} viewBox="0 0 40 40"><path d="M20 5V35M5 20H35" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round"/></svg>
}
export function Insert({copy,afterCopy,showT,material,frame,f,cn,kind,source}){
 const t=pose(frame,beats[kind])
 const quick=kind==='boy',boss=kind==='cat',extra=boss?104:0
 const enter=out(t,387,398),end=quick?ease(frame,789,802):ease(t,505,518),m=ease(t,445,462)
 const life=enter*(1-end)
 const next=quick&&frame>=726
 const swap=quick?ease(frame,718,734):0
 const faceTurn=quick?Math.sin(PI*swap):0
 const label=next?'drawing':kind
 const text=(next?afterCopy:copy)||{
   outfit:cn?'给人物换件衣服吧':'Dress her in olive green.',
   boy:cn?'换成这位男生':'Switch to him.',
   drawing:cn?'让画面换个风格吧':'Try a different style.',
   cat:cn?'该让最终boss出场了。':'Time for the final boss.'
 }[label]
 const hit=quick?(next?340:309):boss?749:192
 const liftT=quick?(next?1-ease(frame,777,789):1):1-ease(t,500,509)
 const bot=988+29*(1-enter)+9*end
 const x=106.5,W=mix(738,638,m)+extra,H=mix(262,110,m),y=bot-H
 const cy=bot-mix(86,55,m),cx=x+W-mix(86,55,m)
 const highlight=ease(t,412,424)*(1-ease(t,430,437)),plus=ease(t,427,433)*(1-ease(t,442,453))
 const process=next?ramp(frame,726,742):Math.min(1,(t-388)/15)
 const inked=next?1-ease(frame,737,743):1-ease(t,401,406)
 const send=Math.sin(PI*ease(t,445,453))
 const confirmed=quick?ease(frame,702,709)*(1-ease(frame,716,725))+ease(frame,762,770):ease(t,486,492)
 const face=photo(t,kind),appear=quick?out(t,387,402):out(t,393,401),grab=Math.sin(PI*ease(t,427,435))
 const imgSize=face.w*(.79+.21*appear+.085*grab)
 const arrow=mix(86,78,m)*(1-.13*send)
 const ready=out(t,454,463)
 const small=ease(t,451,462)
 const fitting=kind==='outfit'
 const emerge=fitting?out(frame,397,406):small
 const observe=fitting?72*(1-ease(frame,429,445)):0
 const white=ease(t,451,461)*(1-confirmed)
 return <div style={{...at(quick?1007:0,quick?6:0,1920,1080),opacity:life,pointerEvents:'none'}}>
 {/* One piece of frosted glass, with its lower left corner pinned throughout. */}
 <div style={{...at(x,y,W,H),borderRadius:mix(42,55,m),...glass('card',material),boxShadow:'inset 0 0 0 1.8px #ffffff42,inset 0 2px 2px #ffffff19,0 12px 42px #0002'}}/>
 <div style={{...at(x+mix(41,118,ease(t,444,453)),y+mix(34,0,m)-10*Math.sin(PI*m),690,mix(65,110,m)),display:'flex',alignItems:'center',opacity:quick&&!next?1-ease(frame,718,726):1,fontFamily:'DM, PingFang SC, sans-serif',fontWeight:500,fontSize:mix(fit(text,W-84,49),fit(text,W-279,39),m),letterSpacing:cn?'-.028em':'-.049em',color:'#f9f9f6',whiteSpace:'nowrap'}}>
  <span style={{position:'relative'}}>
   <span style={{display:'block',maskImage:'linear-gradient(to right,black '+(-12+126*process)+'%,transparent '+(4+126*process)+'%)'}}>{text}</span>
   <span style={{...at((Math.max(0,process)*100)+'%', '9%',3,'82%'),marginLeft:6,background:ink,opacity:inked}}/>
  </span>
 </div>
 <div style={{...at(x+39,cy-45,90,90),...center,opacity:1-ease(t,423,430),borderRadius:22,border:'2.5px dashed '+(highlight>.3?ink:'#ffffff8a'),background:'rgba(227,255,27,'+highlight*.09+')',boxShadow:'0 0 '+(highlight*26)+'px #e3ff1b21'}}>
  <Plus style={{width:37,height:37,opacity:1-highlight}}/>
 </div>
 <div style={{...at(x+151,cy-44,88,88),...center,opacity:plus,border:'2.3px dashed #ffffff63',borderRadius:21,transform:'scale('+(.9+.1*plus)+')'}}>
  <Plus style={{width:35,height:35}}/>
 </div>
 <div style={{...at(x+W-154,cy-15,30,30),opacity:.78*small}}>
  <svg viewBox="0 0 32 32"><path d="M8 8L24 24M24 8L8 24" stroke="white" fill="none" strokeWidth="2.3" strokeLinecap="round"/></svg>
 </div>
 <div style={{...at(cx-arrow/2,cy-arrow/2,arrow,arrow),...center,borderRadius:'50%',background:'rgb('+Math.round(227+20*white)+','+Math.round(255-8*white)+','+Math.round(27+217*white)+')',boxShadow:'0 0 '+(21+22*send)+'px #e3ff1b1b'}}>
  <svg viewBox="0 0 44 44" width="57%" fill="none" stroke="#171819" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.4"><path opacity={1-confirmed} d="M22 37V7M9 20L22 7L35 20"/><path opacity={confirmed} d="M8 23L18 32L37 12"/></svg>
 </div>
 <div style={{...at(x+W+18-26*(1-ready),cy-46,92,92),...center,opacity:ready,transform:'scale('+(.8+.2*ready)+')',background:'#f5f5f2ef',borderRadius:'50%',boxShadow:'0 6px 32px #0002'}}>
   <Plus style={{width:40,height:40}} color="#141517"/>
 </div>
 <div style={{...at(face.x-imgSize*face.ratio/2,face.y-imgSize/2-11*(1-appear),imgSize*face.ratio,imgSize),opacity:appear,transform:'rotate('+face.angle+'deg) scaleX('+(1-faceTurn)+')',borderRadius:(22+28*m)+'%',background:'url("'+source[label]+'") center / cover',boxShadow:'inset 0 0 0 '+(2.2+1.5*grab)+'px '+(grab>.26?ink:'#ffffff86')+',0 8px '+(32-m*26)+'px #0003'}}/>
 {Array.from({length:8},(_,i)=>{const a=i*.785+PI*.12,burst=ease(t,428,440);if(!burst||burst>=1)return null
  return <div key={i} style={{...at(186+Math.cos(a)*(46+36*burst),898+Math.sin(a)*(43+32*burst),i%2?7:10,i%2?7:10),background:ink,opacity:1-burst}}/>})}
 <div style={{position:'absolute',display:showT?undefined:"none",left:cx-observe,bottom:1080-y-7,opacity:emerge*liftT,transform:'scale('+(.67+.33*emerge)+')',transformOrigin:'bottom'}}>
  {fitting?<FittingT t={frame}/>:next?<ArtT t={frame}/>:<MiniT k={Math.max(0,t-455)/2} hit={hit} f={f} boss={boss}/>}
 </div>
 {showT&&boss&&f>hit-6&&f<hit+6&&<svg style={{...at(cx+48,y-131,44,58),transform:'rotate(13deg)',opacity:ease(f,hit-6,hit-3)*(1-ease(f,hit+2,hit+6))}} viewBox="0 0 44 58"><path fill={ink} d="M4 0H18V31H4ZM4 38H18V52H4ZM28 7H38V28H28ZM28 33H38V43H28Z"/></svg>}
 <Cursor t={t} kind={kind} extra={extra}/>
 </div>
}
