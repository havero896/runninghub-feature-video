import React from 'react';
import {AbsoluteFill,Sequence,Img,OffthreadVideo,Composition,staticFile,useCurrentFrame,registerRoot} from 'remotion';
function Selector({x,y,alpha,hit}){
 return <svg width="46" height="54" viewBox="0 0 46 54" style={{position:'absolute',left:x-4,top:y-4,opacity:alpha,transformOrigin:'4px 4px',transform:'scale('+(1-.15*hit)+')'}}><path d="M4 4L40 28L25 30L35 46L25 51L15 34L4 44Z" fill="white" stroke="#131417" strokeWidth="3" strokeLinejoin="round"/></svg>
}
import data from './scene.json';
import timings from './timing.cjs';

const {fps,screens,clip,end,accent,logo}=data;
const F=s=>Math.round(s*fps);
const clamp=x=>Math.max(0,Math.min(x,1));
const ease=x=>1-(1-clamp(x))**4;
const lerp=(a,b,k)=>a+(b-a)*k;
const media=f=>staticFile(f);
const abs=(left,top,width,height)=>({position:'absolute',left,top,width,height});
const mid={display:'flex',alignItems:'center',justifyContent:'center'};
const pointer=(x,y,dt,alpha=1)=>{
 const r=clamp(dt/.27), hit=dt<0?0:1-clamp(dt/.096);
 return <><div style={{...abs(x-44,y-44,88,88),borderRadius:'50%',border:'5px solid '+accent,opacity:dt<0?0:(1-r)*alpha,transform:'scale('+(.38+1.1*ease(r))+')'}}/><Selector x={x} y={y} hit={hit} alpha={alpha}/></>;
};
function Web({item}){
 const frame=useCurrentFrame(), t=frame/fps;
 const {start,arrive,down,feedback,leave}=timings(item,fps);
 const [w,h]=item.viewport,[x,y]=item.target;
 const k=ease(t/item.seconds),j=(frame-down)/fps, afterTime=(frame-feedback)/fps;
 const s=lerp(item.zoom[0],item.zoom[1],k)*Math.max(1920/w,1080/h);
 const follow=item.result?ease((afterTime-.22)/Math.max(.28,(item.seconds-feedback/fps-.24)*.82)):0;
 const focus=item.focus.map((v,i)=>lerp(v,(item.result||item.focus)[i],follow));
 const left=Math.min(0,Math.max(1920-w*s,960-focus[0]*s));
 const top=Math.min(0,Math.max(1080-h*s,540-focus[1]*s));
 const u=clamp((frame-start)/(arrive-start));
 const glide=1-u*u*(3-2*u);
 const tx=left+x*s,ty=top+y*s;
 return <AbsoluteFill style={{overflow:'hidden'}}>
 <Img src={media(item.after&&frame>=feedback?item.after:item.file)} style={abs(left,top,w*s,h*s)}/>
 {pointer(tx+glide*(tx>1550?-325:325),ty+glide*(ty>868?-125:125),j,clamp((frame-start)*10/fps)*clamp((leave-frame)*7/fps))}
 </AbsoluteFill>
}
function Panel({p,t}){
 const u=t-p.in, dt=t-p.tap;
 if (u<0||t>=p.out) return null;
 const out=1-ease((p.out-t)/.38);
 const enter=ease(u/.32),alpha=clamp(u/.14)*clamp((p.out-t)/.18);
 const x=p.x+128*(1-enter)+84*out,y=p.y+35*(1-enter);
 const [a,b]=p.rows;
 const squish=Math.max(0,1-Math.abs(dt)/.09);
 const glide=1-ease((u-.16)/Math.max(.08,p.tap-p.in-.18));
 const geometry=abs(x,y,676,428);
 return <>
 <div style={{...geometry,color:'white',opacity:alpha,borderRadius:40,overflow:'hidden',background:'rgba(18,19,21,.83)',backdropFilter:'blur(32px)',transformOrigin:'92% 82%',transform:'scale('+(1-.06*(1-enter)-out*.32)+')'}}>
 <div style={{...abs(40,34,596,58),display:'flex',gap:18,alignItems:'center',fontSize:36,fontWeight:650}}>
 {p.icon&&<Img src={media(p.icon)} style={{width:52,height:48,objectFit:'contain'}}/>}{p.title}</div>
 <div style={{...abs(40,113,596,1),background:'#ffffff40'}}/>
 {[a,b].map(([label,value],i)=><div key={label} style={{...abs(40,132+86*i,596,70),display:'flex',alignItems:'center',justifyContent:'space-between',fontSize:31}}>
 <span style={{color:'#e3e3e4'}}>{label}</span><div style={{...mid,width:365,borderRadius:36,height:67,background:i?accent:'white',color:'#08090a',fontWeight:650}}>{value}</div></div>)}
 <div style={{...abs(40,308,596,1),background:'#ffffff40'}}/>
 <div style={{...abs(40,334,260,65),display:'flex',alignItems:'center',fontSize:29}}>{p.note}</div>
 <div style={{...abs(317,330,319,72),...mid,paddingRight:47,borderRadius:38,color:'#050609',background:dt>0?accent:'white',fontSize:31,fontWeight:650,transform:'scale('+(1-.064*squish)+')'}}>{p.action}
 <div style={{...abs(255,7,58,58),...mid,color:'white',background:'#0d0e10',borderRadius:'50%'}}><svg width="32" height="32" viewBox="0 0 32 32"><path d="M6 26L25 7M6 7H25V26" stroke="white" strokeWidth="3" fill="none"/></svg></div></div></div>
 {pointer(x+601-190*glide,y+365-183*glide,dt,alpha*clamp(u*6)*clamp((.25-dt)*9))}
 </>;
}
function Take(){
 const t=useCurrentFrame()/fps;
 const p=clip.panel;
 const pan=p?ease((t-p.in)/.39)*ease((p.out+.16-t)/.36):0;
 const dx=pan*(p?.x>900?-1:1)*(p?.shift??52);
 return <AbsoluteFill style={{overflow:'hidden'}}>
 <AbsoluteFill style={{transform:'translateX('+dx+'px) scale('+(1+Math.abs(dx)/942)+')',transformOrigin:'50% 35%'}}><OffthreadVideo src={media(clip.file)} muted style={{width:1920,height:1080,objectFit:'contain'}}/></AbsoluteFill>
 {p&&<Panel p={p} t={t}/>}
 {clip.tag&&<div style={{position:'absolute',left:62,bottom:52,padding:'10px 21px',fontSize:26,color:'white',fontWeight:520,borderRadius:30,background:'rgba(12,12,13,0.6)'}}>{clip.tag}</div>}
 </AbsoluteFill>
}
function End(){
 const t=useCurrentFrame()/fps;
 const brand=ease((t-end.transition)/.46);
 return <AbsoluteFill style={{background:'#050607',overflow:'hidden'}}>
 {end.cards.map((file,i)=>{
 const k=ease((t-.064*i)/.42),away=ease((t-end.transition+.13+.07*i)/.43);
 const n=end.cards.length,w=(1920-104-22*(n-1))/n;
 return <div key={i} style={{...abs(52+i*(w+22),70+(1-k)*225-away*1080,w,940),overflow:'hidden',borderRadius:43,opacity:k*(1-away)}}>
 <Img src={media(file)} style={{width:'100%',height:'100%',objectFit:'cover',transform:'scale('+(1.12-.105*k+.025*t)+')'}}/></div>})}
 <AbsoluteFill style={{...mid,opacity:brand,transform:'translateY('+(68*(1-brand))+'px) scale('+(.90+.10*brand)+')'}}>
 {logo&&<Img src={media(logo)} style={{width:870,height:230,objectFit:'contain'}}/>}
 {end.text&&<div style={{fontSize:48,fontWeight:530,color:'#f6f6f6',letterSpacing:2,marginTop:30}}>{end.text}</div>}
 </AbsoluteFill></AbsoluteFill>
}
const times=[...screens,clip,end].filter(Boolean);
const starts=times.map((_,i)=>times.slice(0,i).reduce((n,s)=>n+F(s.seconds),0));
function Film(){
 return <AbsoluteFill style={{background:'#050607',fontFamily:'"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif'}}>
 {times.map((s,i)=><Sequence key={i} from={starts[i]} durationInFrames={F(s.seconds)}>{s===clip?<Take/>:s===end?<End/>:<Web item={s}/>}</Sequence>)}</AbsoluteFill>
}
const Root=()=> <Composition id="Feature" component={Film} durationInFrames={times.reduce((n,s)=>n+F(s.seconds),0)} fps={fps} width={1920} height={1080}/>;
registerRoot(Root);
