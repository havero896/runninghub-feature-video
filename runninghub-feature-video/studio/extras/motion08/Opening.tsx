import React from 'react';
import {AbsoluteFill, Img, Sequence, Track, useCurrentFrame} from 'remotion';
import {F} from './design';
import {Audio} from '@remotion/media';

// A single exposure per pose. The cut and the peak of the shutter occur on the same frame.
const Shot=({file,lead=0}:{file:string,lead?:number})=>{
  const f=Math.floor(useCurrentFrame()/2)-lead;
  const light=[.84,.35,.105,.023][f]??0;
  return <AbsoluteFill>
    <Img src={F(file)} width={1920} height={1080}/>
    {light>0 && <AbsoluteFill style={{opacity:light,background:'radial-gradient(ellipse 73% 79% at 49% 42%, #fff 14%, #fffefa 51%, rgba(250,249,241,.61) 91%, rgba(245,241,234,.49))'}}/>}
  </AbsoluteFill>
};

// The two foreshortened, blurred attack frames end exactly on the paper impact.
const RubberStamp=()=>{
  const f=Math.floor(useCurrentFrame()/2);
  const s=[2.38,1.54,1.012,1,1,1][f]??1;
  const w=726*s,h=w*552/1600;
  const y=[640,676,699][f]??699;
  return <Img src={F(f<2?'strike.webp':'guilty.webp')} style={{
    position:'absolute',width:w,height:h,left:948-w/2,top:y-h/2,
    rotate:(f===0?'-14deg':f===1?'-12deg':'-10.5deg'),
    opacity:f===0?.13:f===1?.49:1
  }}/>;
};

const Impact=()=>{
  const f=Math.floor(useCurrentFrame()/2);
  const y=[0,0,8,-4,2,-1][f]??0;
  const x=[0,0,-3,2,-1,0][f]??0;
  const s=[1,1,1.028,1.006,1.007,1.003][f]??1;
  return <AbsoluteFill style={{backgroundColor:f>=2?'#f3eee3':undefined}}>
    <AbsoluteFill style={{translate:x+'px '+y+'px',scale:s}}>
      {f>=2 && <Img src={F('newsprint.webp')} width={1920} height={1080}/>}
      <RubberStamp/>
    </AbsoluteFill>
  </AbsoluteFill>
};

export const Opening=()=> <AbsoluteFill style={{overflow:'hidden',backgroundColor:'#ede8df'}}>
  <Track name="三张抓拍">
    <Sequence name="01 · 各摆各的" from={0} durationInFrames={36}><Shot file="01.webp" lead={1}/></Sequence>
    <Sequence name="02 · 隔人串供" from={36} durationInFrames={36}><Shot file="02.webp"/></Sequence>
    <Sequence name="03 · 同时指认" from={72} durationInFrames={44}><Shot file="03.webp"/></Sequence>
  </Track>
  <Sequence name="落印 · 黑白网点" from={112} durationInFrames={80}><Impact/></Sequence>
  <Track name="机械快门">
    <Audio name="咔嚓 1" src={F('shutter1.wav')} from={0} durationInFrames={28} volume={0.98}/>
    <Audio name="咔嚓 2" src={F('shutter2.wav')} from={34} durationInFrames={28} volume={0.97}/>
    <Audio name="咔嚓 3" src={F('shutter3.wav')} from={70} durationInFrames={30} volume={0.94}/>
    <Audio name="盖章" src={F('press.wav')} from={114} durationInFrames={44} volume={0.81}/>
  </Track>
</AbsoluteFill>;
