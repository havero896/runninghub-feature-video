import React from 'react';
import {AbsoluteFill,Sequence,useCurrentFrame} from 'remotion';
import {Video} from '@remotion/media';
import {k,Flash,F,useT,Shutter,Focus,Pic,tween} from './design';
import {HairOverlay,Target} from './HairOverlay';

// The small ID portrait is the one constant from 0004 through 0007.
// Coordinates use the 1920x1080 projection of the two uncropped photos.
export function Mugshot({number}){
 const n=useCurrentFrame(),first=number==='0004';
 const [x,y,w,h]=first?[565,580,346,423]:[586,465,328,432];
 const end=first?40:42;
 const push=tween(n,end-10,end+3);
 const mag=1+k(n,[0,3,7,end-10,end],[.049,.009,0,.012,.012])+(first?.085:.135)*push;
 const d=k(n,[3,8,11,14,27,end-4],[42,-5,2,0,0,0]);
 const opacity=tween(n,4,9)*(1-tween(n,end-6,end));
 return <AbsoluteFill style={{overflow:'hidden'}}>
  <AbsoluteFill style={{scale:mag,transformOrigin:'50% '+(first?'75%':'66%')}}>
   <Pic src={number+'.webp'}/>
   <Focus x={x-10-d} y={y-10-d} w={w+20+2*d} h={h+20+2*d} a={opacity} stroke={6} length={46}/>
  </AbsoluteFill>
  <Flash a={k(n,[0,1,3,6],[first?.3:.48,.23,.064,0])}/>
 </AbsoluteFill>
}

export function Files(){
 return <>
  <Sequence name="0004 · 招风耳" durationInFrames={40}><Mugshot number="0004"/></Sequence>
  <Sequence name="0005 · 粗上臂" from={40} durationInFrames={42}><Mugshot number="0005"/></Sequence>
  <Shutter at={0} vol={.46} n={2}/><Shutter at={19} vol={.49} n={3}/>
 </>
}

// Same take from its first frame to the last. Keep the real camera push and
// the real blink. Track the paper, then tighten the same reticle on the hair.
function TrackPaper({n}){
 const i=Math.floor(n/2);
 const path=[23,24,25,26,27,28,29,30,31,32,33,34,35,36,37];
 const at=a=>k(i,path,a)*5;
 const x=at([89,88,87,86,85,82,80,76,73,69,65,59,54,48,41]);
 const y=at([78,71,65,61,58,55,51,46,42,38,32,24,15,4,-14]);
 const w=at([95,97,100,103,107,111,117,123,130,137,147,159,173,192,216]);
 const p=tween(n,60,84),d=k(n,[45,51,56],[36,-4,0]);
 const out=(from,to)=>from+(to-from)*p;
 return <Focus x={out(x-10-d,436)} y={out(y-10-d,204)} w={out(w+20+2*d,520)} h={out(w*1.21+20+2*d,600)}
  a={tween(n,46,52)} stroke={6} length={46+8*p}/>;
}
export function Hair(){
 const n=useCurrentFrame(),f=useT()-43;
 return <AbsoluteFill>
  <Video src={F('0007.mp4')} volume={.83} style={{width:'100%',height:'100%'}}/>
  {n<86?<TrackPaper n={n}/>:<><Target f={f} locked/><HairOverlay f={f}/></>}
  {/* Source frame 3 already contains the exposure from the flash. */}
  <Shutter at={79} vol={.25} n={2}/>
 </AbsoluteFill>
}
