import React from 'react';
import {Easing,interpolate} from 'remotion';
import {Face,ButtonFace} from './CharacterUI';
import {brand,Surface,Smile,pos,mid} from './Surface';

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'};
const tween=(t,a,b)=>interpolate(t,[a,b],[0,1],{...clamp,easing:Easing.bezier(.32,.02,.18,1)});
const k=(t,x,y)=>interpolate(t,x,y,clamp);
export function Selector({x,y,alpha,hit=0}){
 return <div style={{...pos(x-4,y-4,42,52),opacity:alpha,transformOrigin:'4px 4px',transform:'scale('+(1-.15*hit)+')',filter:'drop-shadow(0 2px 4px #0003)'}}>
 <svg width="42" height="52" viewBox="0 0 48 58" aria-hidden="true"><path d="M4 3L44 31L27 33L37 49L26 55L17 37L5 49Z" fill="white" stroke="#181818" strokeWidth="3.3" strokeLinejoin="round"/></svg></div>
}
// Time is in the original 24fps plate coordinates. One UI tick per half frame.
export function HairOverlay({f,settings,pointer=true}){
 const enter=tween(f,0,8),step=tween(f,12,15),strong=tween(f,24,27),tap=k(f,[34,37,39],[0,1,0]);
 // Compression at the curls, stretch on release, rebound from the right
 // of the frame. The dot carries the second push into the next plate.
 const fold=tween(f,39,44),close=tween(f,60,66);
 const w=780-380*fold-292*close,h=544-436*fold;
 const left=1050+76*(1-enter)+10*fold+k(f,[47,48,50,51,54,55,57,60,62,65,68,70,72,74,76,78],
   [0,9,134,180,292,385,491,421,347,263,244,258,316,471,660,918]);
 const top=248+32*(1-enter)+160*fold+k(f,[47,50,54,57,61,65,68,71,75,78],
   [0,-5,-111,-155,-183,-134,-62,-11,26,27]);
 const angle=k(f,[47,50,53,56,59,63,67,69,72,75,78],[0,8,-8,-6,11,19,6,-11,-6,17,30]);
 const sx=k(f,[47,50,53,55,57,60,63,67,69,71,74,78],[1,.67,1.15,1.02,.67,.95,1.08,.96,.73,1.12,1.24,1]);
 const sy=k(f,[47,50,53,55,57,60,63,67,69,71,74,78],[1,1.33,.79,.91,1.34,1.06,.97,1.08,1.3,.9,.83,1]);

 const head=1-tween(f,37.5,39), chip=tween(f,41,44)*(1-tween(f,58,60));
 // Bounce the legible capsule as a rigid unit. Only squash the unlabelled smile.
 const bounce=k(f,[47,50,52,54,55,57,59,60],[1,.84,1.055,1.04,.943,.713,.8,.86]);
 const free=tween(f,60,64);
 const scX=bounce+(sx-bounce)*free,scY=bounce+(sy-bounce)*free;
 const enterX=tween(f,3,11), level=tween(f,15,24), shot=tween(f,28,34);
 // Keep pointer tips clear of the type and approach the last action on its disc.
 const x0=1472+284*level-10*shot+148*(1-enterX);
 const y0=476+100*level+140*shot+106*(1-enterX);
 const contraction=Math.min(1,1.1*Math.max(0,1-sx)*free),coil=1-.15*contraction;
 const logoX=78-22*fold-2*close,logoY=68-14*fold;
 const logoSize=60-4*fold+4*close;
 const ang=angle*.65;
 return <>
 <Surface settings={settings} r={48+6*fold} fold={tween(f,39,41)}
 style={{...pos(left,top,w,h),overflow:'hidden',opacity:enter,transformOrigin:'0% 50%',rotate:angle+'deg',transform:'scale('+scX*(1-.036*(1-enter))+','+scY+')'}}>
 {head>0&&<div style={{...pos(0,0,780,544),opacity:head}}><Face part={f>=13} level={f>=25} logo={false} pick={Math.sin(step*Math.PI)} set={Math.sin(strong*Math.PI)} tap={tap}/></div>}
 {chip>0&&<div style={{...pos((w-400)/2,(h-108)/2,400,108),opacity:chip}}><ButtonFace logo={false}/></div>}
 <div style={{...pos(logoX-34,logoY-30,68,60),...mid,opacity:tween(f,2,5),transform:'scale('+coil+') rotate('+(-ang)+'deg)'}}><Smile size={logoSize}/></div>
 </Surface>
 {pointer&&<Selector x={x0} y={y0} alpha={tween(f,3,7)*(1-tween(f,37,39))} hit={tap+Math.sin(step*Math.PI)+Math.sin(strong*Math.PI)}/>}
 </>
}
export function Target({f,locked=false}){
 const g=k(f,[44,46,50,53,56],[0,.05,1,.958,.98]),alpha=(locked?1:tween(f,0,5))*(1-tween(f,52,60));
 return <div style={{...pos(436-402*g,204-178*g,520+798*g,600+180*g),opacity:alpha}}>
 {[0,1,2,3].map(i=><svg aria-hidden="true" key={i} viewBox="0 0 54 54" width={54} height={54} style={{position:'absolute',[i%2?'right':'left']:0,[i<2?'top':'bottom']:0,transform:'scale('+(i%2?-1:1)+','+(i<2?1:-1)+')'}}><path d="M4 50V21 Q4 4 21 4H50" fill="none" stroke={brand} strokeWidth="6" strokeLinecap="round"/></svg>)}
 </div>
}
