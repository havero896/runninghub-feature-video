import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {pane} from './glass.js';
export const GlassPair=({previous,next}:{previous:React.ReactNode;next:React.ReactNode})=>{
 const frame=useCurrentFrame();
 const {width,fps}=useVideoConfig();
 const renderPane=(old:boolean,child:React.ReactNode)=>{
   const v=pane(frame*24/fps,old);
   return <div style={v.group}>
     <div style={v.plate}><div style={v.lip}/></div>
     <div style={v.clip}>{child}</div>
     <div style={v.rim}/>
   </div>;
 };
 return <AbsoluteFill style={{background:'#111214',overflow:'hidden'}}>
   <div style={{width:1920,height:1080,position:'absolute',transformOrigin:'top left',transform:'scale('+width/1920+')'}}>
     {renderPane(false,next)}
     {renderPane(true,previous)}
   </div>
 </AbsoluteFill>
};
