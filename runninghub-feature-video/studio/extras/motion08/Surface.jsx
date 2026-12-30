import React from 'react';
import {Img,staticFile} from 'remotion';
// Figma 16:96, lower board. Keep original vector dimensions and animate their holders.
export const brand='#00EEFF',subdued='rgba(255,255,255,.8)';
export const chipFill='#444444',idleFill='#5C5C5C',activeInk='#191919';
export const chipShadow='0 4px 11.76px #00000017';
export const defaults={color:'#303030', glass:18.6, transparency:43.92, chroma:100};
export const limits={glass:48,transparency:100,chroma:200};
export function normalize(input={}){
 const color=/^#[0-9a-f]{6}$/i.test(input.color)?input.color:defaults.color;
 return {color,...Object.fromEntries(Object.keys(limits).map(key=>{
  const n=Number(input[key]??defaults[key]);
  return [key,Number.isFinite(n)?Math.max(0,Math.min(limits[key],n)):defaults[key]];
 }))};
}
export const pos=(left,top,width,height)=>({position:'absolute',left,top,width,height});
export const mid={display:'flex',alignItems:'center',justifyContent:'center'};


export const fonts={fontFamily:'"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif',fontWeight:500,letterSpacing:'0',fontSynthesis:'none',lineHeight:1,WebkitFontSmoothing:'antialiased',whiteSpace:'nowrap'};
export function Artwork({name}){
 const key='figma/'+name+'.svg';
 const source=typeof window!=='undefined'&&window.bbFiles?.[key]||staticFile('extras/motion08/'+key);
 const Asset=typeof window!=='undefined'&&window.bbFiles?.[key]?'img':Img;
 return <Asset alt="" data-art={name} src={source} style={{display:'block',flexShrink:0}}/>;
}
export function Smile({size=56,launch=false}){
 const full=size===60;
 const asset=full?'panel-mark':launch?'recast-mark':'result-mark';
 const scale=full?1:size/56;
 return <span style={{...mid,transform:'scale('+scale+')'}}><Artwork name={asset}/></span>
}
export function Surface({settings=defaults,r=48,children,style,fold=0}){
 const {color,glass,transparency,chroma}=normalize(settings);
 const rgb=color.slice(1).match(/../g).map(p=>parseInt(p,16));
 const alpha=1-transparency/100;
 // Readability on the cream studio wall, independent of control states.
 const luma=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
 const dark=luma*alpha+200*(1-alpha)>128;
 const filter=glass||chroma!==100?'blur('+glass+'px) saturate('+chroma+'%)':'none';
 const chip=fold>=1;
 return <div data-kind={chip?'bar':'glass'} style={{...fonts,position:'relative',color:chip?'white':dark?'#181818':'white',
  borderRadius:r,backgroundColor:chip?chipFill:'rgba('+rgb.join(',')+','+alpha+')',
  backdropFilter:chip?'none':filter,WebkitBackdropFilter:chip?'none':filter,
  boxShadow:chip?chipShadow:'0 12px 37.65px #00000017',...style}}>
 {fold>0&&!chip&&<div aria-hidden="true" style={{...pos(0,0,'100%','100%'),borderRadius:'inherit',background:chipFill,opacity:fold}}/>}
 {children}
 </div>
}
