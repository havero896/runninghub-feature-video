import {fit,glass} from './material.js'
import React from 'react'
import {DanceT,OrbitT,SkateT,skatePosition} from './little-t.jsx'
import {MiniT} from './interaction.jsx'
const ink='#e3ff1b';
const sat=x=>Math.max(0,Math.min(1,x)),ramp=(f,a,b)=>sat((f-a)/(b-a)),ease=(f,a,b)=>{let k=ramp(f,a,b);return k*k*(3-2*k)},out=(f,a,b)=>1-(1-ramp(f,a,b))**3;
const at=(x,y,w,h)=>({position:'absolute',left:x,top:y,width:w,height:h});
const center={display:'flex',alignItems:'center',justifyContent:'center'};
// Timings refer to the original 24 fps edit. Half frames sample the RIFE master.
export const cues=[
 [6,33,51,'换个地方玩滑板','Let’s skate somewhere new.','plaza',420,800],
 [219,265,280,'让女主穿越时空','Take her through time.','sky',420,472],
 [459,511,526,'把舞池搬到圣诞夜','Make it Christmas night.','xmas',1464,197],
 [591,627,646,'让她游进星空','Let her swim into space.','star',1480,878]
]
export function Ribbon({copy,showT,material,frame,f,hit,start,end,index,refimg,cn}){
 const [,,,zh,en,ref,cx,top]=cues[index];
 const k=f-start,u=out(k,0,6),exit=ease(f,end-7,end);
 const confirm=ease(f,hit-4,hit),active=ease(k,6,12);
 const word=copy||zh,stamp=ref==='plaza'?9:11;
 const W=cn?(ref==='xmas'?749:681):920,bar=W-111;
 const tap=1-.085*Math.sin(ease(f,hit-2,hit+2)*Math.PI);
 // Keep the glass locked once its single entrance finishes.
 const track=k;
 const tx=out(track,0,14),tX=ref==="plaza"?skatePosition(frame,bar):bar-56-(1-tx)*(bar-159);
 const settle=out(track,0,6),land=ease(track,6,10);
 const lift=26*(1-settle)-8*(settle-land);
 const life=u*(1-exit);
 const shrink=.962+.046*settle-.008*land-.018*exit;
 const mid=Math.max(W/2+65,Math.min(1920-W/2-65,cx));
 const posY=top+lift+8*exit;
 return <>
 <div style={{...at(mid-W/2,posY,W,110),transformOrigin:'50% 55%',opacity:life,transform:'scale('+shrink+')'}}>
 <div style={{...at(0,0,bar,110),borderRadius:100,...glass('ribbon',material),boxShadow:'inset 0 0 0 1.6px #ffffff40,inset 0 2px 2px #ffffff20,0 11px 40px #0003,0 0 38px #ffffff1a'}}>
 <div style={{...at(15,15,80,80),borderRadius:40,boxShadow:'inset 0 0 0 2px #ffffff60',background:'url("'+refimg+'") center / cover',scale:.8+.2*u}}/>
 <div style={{...at(118,0,bar-260,110),display:'flex',alignItems:'center',color:'#fafaf8',fontWeight:500,fontSize:fit(word,bar-279,39),letterSpacing:cn?'-.018em':'-.035em',whiteSpace:'nowrap',fontFamily:'DM, PingFang SC,sans-serif'}}>
 <span style={{position:'relative',display:'inline-block',whiteSpace:'pre'}}>
 <span aria-hidden="true" style={{opacity:0}}>{word}</span>
 <span style={{position:'absolute',inset:0,maskImage:'linear-gradient(to right,black '+(-16+134*ramp(k,0,stamp))+'%,transparent '+(5+134*ramp(k,0,stamp))+'%)'}}>{word}</span>
 <span aria-hidden="true" style={{position:'absolute',inset:0,filter:'blur(6px)',opacity:1-ease(k,stamp-4,stamp+1),maskImage:'linear-gradient(to right, transparent '+(-21+130*ramp(k,0,stamp))+'%,white '+(-7+130*ramp(k,0,stamp))+'%,transparent '+(11+130*ramp(k,0,stamp))+'%)'}}>{word}</span>
 <span style={{...at((Math.min(1,(k+.5)/stamp)*100)+'%',6,3,39),background:ink,marginLeft:7,opacity:k<stamp+3?1:0}}/>
 </span></div>
 <svg style={{...at(bar-154,39,30,30),opacity:.76}} viewBox="0 0 32 32"><path fill="none" stroke="white" d="M8 8L24 24M8 24L24 8" strokeWidth="2.3" strokeLinecap="round"/></svg>
 <div style={{...at(bar-94,16,78,78),...center,borderRadius:50,background:confirm>.45?ink:'#f7f7f4',transform:'scale('+tap+')',opacity:.7+.30*active,boxShadow:'0 0 '+(35*confirm)+'px #e3ff1b3a'}}>
 <svg viewBox="0 0 44 44" width="46" height="46" fill="none" stroke="#171819" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.4"><path opacity={1-confirm} d="M22 37V7M9 20L22 7L35 20"/><path opacity={confirm} d="M8 23L18 32L37 12"/></svg>
 </div>
 </div>
 <div style={{...at(bar+18,9,92,92),...center,background:'#f5f5f2ee',borderRadius:'50%',boxShadow:'0 6px 32px #0002,0 0 36px #ffffff1a'}}>
 <svg viewBox="0 0 44 44" width="40" fill="none" stroke="#141517" strokeLinecap="round" strokeWidth="3"><path d="M22 7V37M7 22H37"/></svg></div>
 <div style={{position:'absolute',display:showT?undefined:"none",left:tX,bottom:103,opacity:ref==="star"?1-ease(frame,1265,1276):1-ease(f,hit+4,hit+9)}}>
 {ref==='plaza'?<SkateT t={frame}/>:
  ref==='xmas'?<DanceT t={frame}/>:
  ref==='star'?<OrbitT t={frame}/>:
  <MiniT k={track} hit={hit} f={f} boss={false}/>}
 </div>
 {ref!=='plaza'&&Array.from({length:8},(_,i)=>{let d=track-i; if(d<0||d>14)return null;
 let x=bar-56-(1-out(d,0,16))*(bar-159)
 return <div key={i} style={{...at(Math.round(x/10)*10-40,-21-((i+Math.floor(d/2))%3)*9,10,10),background:ink,opacity:(1-i/9)*.8}}/>})}
 </div>
 </>
}
