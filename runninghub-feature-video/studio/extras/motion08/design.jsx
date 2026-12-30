import React from 'react';
import {AbsoluteFill,staticFile,interpolate,Easing,useCurrentFrame,Img,Sequence} from 'remotion';
import {Audio} from '@remotion/media';

import {chipFill,chipShadow,subdued,activeInk} from './Surface';
export const F=n=>typeof window!=='undefined'&&window.bbFiles?.[n]||staticFile('extras/motion08/'+n);
export const cyan='#00EEFF',ink='#131619',milk='#fafaf8',font='"Helvetica Neue","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
export const eq={display:'flex',alignItems:'center',justifyContent:'center'};
export const box=(left,top,width,height)=>({position:'absolute',left,top,width,height});
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'};
export const tween=(t,a,b,c=0,d=1)=>interpolate(t,[a,b],[c,d],{...clamp,easing:Easing.bezier(.32,.02,.18,1)});
export const k=(t,x,y)=>interpolate(t,x,y,clamp);
export const mix=(a,b,s)=>a+(b-a)*s;
export const useT=()=>useCurrentFrame()/2;
export const Body=({children,style})=><AbsoluteFill style={{overflow:'hidden',background:'#e4dfd6',color:milk,fontFamily:font,fontWeight:500,fontSynthesis:'none',letterSpacing:'-.018em',lineHeight:1.15,WebkitFontSmoothing:'antialiased',...style}}>{children}</AbsoluteFill>;
export const Pic=({src,style})=><Img src={F(src)} style={{display:'block',width:'100%',height:'100%',objectFit:'cover',...style}}/>;
export const Brand=({x,y,size=66,a=1,r=0})=><Img src={F('smile.svg')} style={{...box(x-size/2,y-size*.365,size,size*.73),opacity:a,rotate:r+'deg'}}/>;
export function Focus({x,y,w,h,a=1,length=48,stroke=6}){
 return <div style={{...box(x,y,w,h),opacity:a}}>
 {[0,1,2,3].map(i=><svg key={i} viewBox="0 0 54 54" width={length} height={length} style={{position:'absolute',[i%2?'right':'left']:0,[i<2?'top':'bottom']:0,transform:'scale('+(i%2?-1:1)+','+(i<2?1:-1)+')'}}><path d="M4 50V21 Q4 4 21 4H50" fill="none" stroke={cyan} strokeWidth={stroke} strokeLinecap="round"/></svg>)}
 </div>
}
export const Flash=({a})=>a>0?<AbsoluteFill style={{background:'radial-gradient(ellipse at 45% 43%,white,#fffdf5 51%,#fff9e7b0)',opacity:a,zIndex:20}}/>:null;
export const Shutter=({at,vol=.32,n=1})=><Sequence from={Math.round(at*2)} durationInFrames={26} name="定妆快门"><Audio src={F('shutter'+n+'.wav')} volume={vol}/></Sequence>;
export const handles=['@earshot.04','@onekg.05','@curlclub.07'];
export const photos=[['a1.webp','earStill.webp','a2.webp'],['b1.webp','liftStill.webp','b2.webp'],['c1.webp','combEnd.webp','c2.webp']];
export const Avatar=({i,w=70})=><div style={{width:w,height:w,borderRadius:'50%',overflow:'hidden',background:'#edebe7'}}>
 <Pic src={['a2.webp','b2.webp','c1.webp'][i]} style={{objectPosition:['50% 24%','40% 8%','50% 35%'][i],scale:[1.2,2.12,1.36][i],transformOrigin:['50% 44%','35% 22%','50% 56%'][i]}}/></div>;
export function Badge({x,y,i,a=1,hot=false}){
 return <div style={{...box(x-184,y,368,96),background:hot?'white':chipFill,boxShadow:chipShadow,borderRadius:48,...eq,justifyContent:'flex-start',gap:16,paddingLeft:12,fontSize:36,letterSpacing:'-.03em',opacity:a,color:hot?activeInk:subdued}}>
 {hot?<div style={{width:72,height:72,borderRadius:36,background:chipFill}}><Brand x={48} y={48} size={56}/></div>:<Avatar i={i} w={72}/>}{handles[i]}</div>
}
export function Sig(){
 const f=useT()+65,p=tween(f,82,92);
 return <AbsoluteFill style={{scale:1+.075*p,transformOrigin:'73% 38%'}}>
 <Pic src="newsprint.webp"/><Img src={F('guilty.webp')} style={{...box(585,574,726,250),rotate:'-10.5deg'}}/>
 {[0,1,2].map(i=>{const a=tween(f,65+i*2,72+i*2);return <Badge key={i} i={i} x={390+i*570} y={913+50*(1-a)+70*p} a={a*(1-p)} hot={i===2&&f>=78}/>})}
 <Focus x={k(f,[72,78,84],[178,771,1227])} y={k(f,[72,78,84],[230,165,259])} w={k(f,[72,78,84],[483,385,335])} h={k(f,[72,78,84],[336,357,300])} a={tween(f,70,75)}/>
 </AbsoluteFill>
}
