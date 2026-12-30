import React from 'react';
import {AbsoluteFill,Composition,Sequence,staticFile,useCurrentFrame,registerRoot} from 'remotion';
import {Audio} from '@remotion/media';
import data from './listen.json';
const {clips,title,sub,accent,total,fps}=data;
const max=Math.max(...clips.map(c=>c.seconds));
function Playback(){
 const f=useCurrentFrame();
 return <AbsoluteFill style={{background:'#111313',fontFamily:'"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif',color:'#fafaf5',padding:'80px 144px'}}>
 <div style={{fontSize:80,lineHeight:1.15,fontWeight:650,letterSpacing:'-0.026em'}}>{title}</div>
 <div style={{fontSize:34,color:'#a7aeaa',marginTop:15}}>{sub}</div>
 <div style={{marginTop:58}}>
 {clips.map((c,i)=>{
 const tick=(f-c.start)/fps, active=tick>=0&&tick<c.seconds, done=tick>=c.seconds;
 const p=Math.min(1,Math.max(0,tick/c.seconds));
 return <div key={i} style={{height:331,borderTop:'2px solid #383b39',paddingTop:35}}>
 <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:40}}>
 <div style={{display:'flex',alignItems:'center',gap:25,fontWeight:580}}><div style={{width:19,height:19,background:active?accent:'#656b67',borderRadius:30}}/>{c.name}</div>
 <div style={{fontVariantNumeric:'tabular-nums',fontWeight:500,color:active?accent:'white'}}>{c.seconds.toFixed(2)} 秒</div></div>
 <div style={{position:'relative',width:(100*c.seconds/max)+'%',height:181,marginTop:8,display:'flex',alignItems:'center'}}>
 <div style={{position:'absolute',width:'100%',height:2,background:'#363b38'}}/>
 {c.peaks.map((v,j)=><div key={j} style={{height:Math.max(4,Math.pow(v,.58)*134),borderRadius:4,width:(100/c.peaks.length)+'%',boxSizing:'border-box',borderLeft:'2px solid #111313',borderRight:'2px solid #111313',background:j/c.peaks.length<p?accent:'#6b736f',opacity:active?1:done?.7:.8,zIndex:1}}/>)}
 {active&&<div style={{position:'absolute',zIndex:3,height:171,width:4,background:'#fafaf5',left:(p*100)+'%'}}/>}
 </div>
 <Sequence from={c.start} durationInFrames={c.n} layout="none"><Audio src={staticFile(c.file)}/></Sequence>
 </div>})}</div>
 <div style={{position:'absolute',bottom:55,left:144,right:144,borderTop:'2px solid #383b39',fontVariantNumeric:'tabular-nums',fontSize:25,color:'#abb2af',display:'flex',justifyContent:'space-between',paddingTop:17}}>{[0,1,2,3,4,5].map(i=><span key={i}>{(i*max/5).toFixed(2)} s</span>)}</div>
 </AbsoluteFill>;
}
registerRoot(()=> <Composition id="Listen" component={Playback} fps={fps} durationInFrames={total} width={1920} height={1080}/>);
