import React from 'react';
import {AbsoluteFill, Composition, Img, OffthreadVideo, Sequence, staticFile,
  interpolate, registerRoot, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import shot from './shot.json';

const font='"Helvetica Neue","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
const abs=(left,top,width,height)=>({position:'absolute',left,top,width,height});
const move=(t,a,b)=>interpolate(t,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.64,.03,.16,1)});
const mix=(a,b,k)=>a+(b-a)*k;
const fit={width:'100%',height:'100%',display:'block',objectFit:'contain'};
const Film=({file,at})=><OffthreadVideo muted src={staticFile(file)} trimBefore={at} style={fit}/>;
const accent=shot.accent;

function Stamp({compact=false}){
  return <div style={{position:'absolute',top:compact?50:44,left:compact?54:66,right:compact?54:66,
    display:'flex',alignItems:'center',justifyContent:'space-between',color:'white',
    textShadow:'0 1px 10px #0009',fontSize:compact?30:32,fontWeight:600}}>
    <div style={{display:'flex',gap:16,alignItems:'center'}}><span style={{height:15,width:15,background:accent,borderRadius:30}}/>{shot.app}</div>
    <div style={{fontSize:compact?26:27,fontWeight:500,letterSpacing:1}}>{shot.tag}</div>
  </div>;
}
function Reference({width,height}){
  return <div style={{...abs(0,0,width,height),background:'#e6e3dc'}}>
    <Img style={fit} src={staticFile(shot.reference)}/>
  </div>;
}
function Pair(){
  const f=useCurrentFrame(),{fps}=useVideoConfig();
  const {from,lead,duet,finish,a,b,offset}=shot;
  const t=f;
  const grow=move(t,lead+duet-Math.min(.27*fps,duet*.23),lead+duet+Math.min(.32*fps,finish*.63));
  const intro=move(t,0,Math.min(.38*fps,lead*.35));
  const slot=move(t,lead-Math.min(lead*.3,.32*fps),lead);
  const labels=1-move(grow,0,.36);
  const w=880,h=495,y=304;
  const enter=68*(1-intro);
  const text={fontSize:34,fontWeight:500,display:'flex',alignItems:'center',gap:17};
  return <AbsoluteFill style={{background:'#101211',overflow:'hidden'}}>
    <div style={{...abs(65,115,1790,112),fontSize:82,fontWeight:650,letterSpacing:-2,
      opacity:labels,translate:'0 '+enter+'px',display:'flex',alignItems:'center'}}>{shot.heading}</div>
    <div style={{...abs(65-w*grow,y+enter,w,h),overflow:'hidden',borderRadius:22}}>
      <Film file={a} at={from}/>
    </div>
    <div style={{...abs(975+enter,y,w,h),overflow:'hidden',borderRadius:22,opacity:1-slot,scale:1-slot*.10}}>
      <Reference width={w} height={h}/>
    </div>
    <div style={{...abs(973,y-2,w+4,h+4),pointerEvents:'none',border:'4px solid '+accent,
        borderRadius:24,opacity:4*slot*(1-slot)}}/>
    {t>=lead && <div style={{...abs(mix(975,0,grow),mix(y,0,grow),mix(w,1920,grow),mix(h,1080,grow)),
        overflow:'hidden',borderRadius:22*(1-grow),background:'black'}}>
      <Sequence from={lead} name="结果与动作同步"><Film file={b} at={from+lead+offset}/></Sequence>
    </div>}
    <div style={{...abs(66,834,1788,70),opacity:labels}}>
      <div style={{...abs(0,0,w,58),...text}}><span style={{color:'#9a9e9a',fontVariantNumeric:'tabular-nums'}}>01</span>{shot.sourceLabel}</div>
      <div style={{...abs(909,0,w,58),...text}}><span style={{color:accent}}>02</span>{t>=lead?shot.resultLabel:shot.referenceLabel}</div>
    </div>
    <div style={{...abs(66,966,1788,3),background:'#ffffff32',opacity:labels}}>
      <div style={{height:'100%',width:(Math.max(0,t)/(lead+duet)*100)+'%',background:accent}}/>
    </div>
    <div style={{...abs(0,0,1920,150),background:'linear-gradient(#0006,transparent)',opacity:grow}}/>
  </AbsoluteFill>;
}
function Match(){
  const {intro,cut,action,offset}=shot;
  const frame=useCurrentFrame();
  return <AbsoluteFill>
    <Sequence durationInFrames={cut} name="开头原动作"><Film file={shot.a} at={intro}/></Sequence>
    <Sequence from={cut} durationInFrames={action-cut} name="动作接力"><Film file={shot.b} at={intro+cut+offset}/></Sequence>
    <Sequence from={action} name="参考与结果"><Pair/></Sequence>
    {frame<action&&<div style={{...abs(0,0,1920,150),background:'linear-gradient(#0006,transparent)'}}/>}
    <Stamp/>
  </AbsoluteFill>;
}
function Loop(){
  const frame=useCurrentFrame(),{fps}=useVideoConfig();
  const {lead,cycle,cycles,peak}=shot;
  const u=(frame-lead)%cycle;
  const hit=frame<lead?0:Math.max(0,1-Math.abs(u-peak)/Math.max(2,.16*fps));
  const land=move(frame,lead-Math.min(lead*.36,.46*fps),lead);
  const show=move(frame,.09*fps,.43*fps);
  const pop=move(frame,lead,lead+Math.min(.24*fps,cycle*.35));
  const width=mix(735,918,land);
  const picture={...abs((1080-width)/2,mix(290,264,land),width,width),overflow:'hidden',borderRadius:42,
    rotate:mix(-3,0,land)+'deg',background:'#201f22'};
  return <AbsoluteFill style={{background:'#121215',overflow:'hidden'}}>
    <Stamp compact/>
    <div style={{...abs(0,123,1080,108),textAlign:'center',fontSize:80,fontWeight:700,letterSpacing:-2}}>{shot.heading}</div>
    <div style={picture}>
      {frame<lead&&<Img src={staticFile(shot.photo)} style={fit}/>}
      {Array.from({length:cycles},(_,i)=><Sequence key={i} name={'回放 '+(i+1)} from={lead+i*cycle} durationInFrames={cycle}>
        <Film file={shot.movie} at={0}/>
      </Sequence>)}
    </div>
    {frame<lead?<div style={{...abs(55,1120,970,264),opacity:show*(1-land),translate:'0 '+(45*(1-show))+'px'}}>
      <div style={{fontSize:30,color:accent,marginBottom:16,fontWeight:600}}>创作描述</div>
      <div style={{fontSize:42,lineHeight:1.4,fontWeight:600}}>{shot.motion}</div>
      <div style={{fontSize:33,marginTop:23,color:'#c5c4c7'}}>配文　{shot.caption}</div>
    </div>:<div style={{...abs(0,1186,1080,182),opacity:pop,display:'flex',alignItems:'center',justifyContent:'center',
      color:accent,fontSize:98,fontWeight:800,scale:.7+.3*pop+.09*hit,rotate:(-2-2*hit)+'deg'}}>{shot.caption}</div>}
  </AbsoluteFill>;
}
function Promo(){
  return <AbsoluteFill style={{fontFamily:font,color:'#fafaf8',background:'#101211'}}>
    {shot.mode==='match'?<Match/>:<Loop/>}
  </AbsoluteFill>;
}
const Root=()=> <Composition id="Promo" component={Promo} width={shot.mode==='match'?1920:1080}
  height={shot.mode==='match'?1080:1440} durationInFrames={shot.frames} fps={shot.fps}/>;
registerRoot(Root);
