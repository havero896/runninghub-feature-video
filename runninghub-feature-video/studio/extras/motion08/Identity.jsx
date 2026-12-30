import React from 'react'
import {AbsoluteFill} from 'remotion'
import {cyan,Flash,Pic,box,tween,k,mix,eq,useT} from './design'
import paths from './brand-paths.json'

// Separate paths from the live mark. The dots race ahead of the crescent,
// settle in their actual SVG positions and wink as the lettering releases.
const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
const eye=(x,y,r,t,start,wink)=> {
 const u=tween(t,start,start+7)
 const b=k(t,[start,start+4,start+5,start+7],[.12,1.28,.88,1]);
 return <circle key={x} cx={x} cy={y} r={r} fill="white" opacity={u}
   style={{transformOrigin:x+'px '+y+'px',transform:'translate('+(1-u)*-39+'px,'+(1-u)*(-65)+'px) scale('+b+','+b*(1-.88*wink)+')'}}/>
}
const Word=({t})=>{
 const exit=ease(t,36,42)
 return <svg width="1231.07" height="245.6" viewBox="0 0 401 80" style={{overflow:'visible',...box(345+232*(1-ease(t,9,14)),338,1231.07,245.6)}}>
 {[0,1,2,3].map(i=>{
   const f=t-8.8-1.04*i, intro=tween(f,0,6.8),out=ease(t,35.5+i*.65,40+i*.65)
   const y=k(f,[0,2,4,5,7],[29,6,-3.7,1.7,0]);
   return <g key={i} transform={'translate('+((1-intro)*28+48*out)+','+(y-44*out)+') skewX('+(-9*(1-intro)+16*exit)+')'} opacity={intro*(1-out)}>
    {paths.slice(1+2*i,3+2*i).map((d,j)=><path key={j} d={d} fillRule={j?'nonzero':'evenodd'} fill="white"/>)}
   </g>})}
 </svg>
}
export function Identity(){
 const f=useT(),o=ease(f,38,48),land=ease(f,5,14),tail=ease(f,45,47.5);
 const x=mix(mix(960,495.4,land),1128,o),y=mix(mix(651,450,land),323,o)-138*Math.sin(o*Math.PI);
 const w=k(f,[0,3,5,7,11,14,16,35,38,42,46,49],[148,444,606,559,374,295,307,307,340,226,87,64]);
 const turn=k(f,[0,4,7,13,16,36,40,47,49],[-25,-10,6,-1,0,0,26,-8,0]);
 const wink=k(f,[28,29,30.3,32],[0,.4,1,0]);
 const iris=k(f,[0,1.5,4,7],[0,96,683,1460]);
 const ink=1-ease(f,39,46.5);
 return <AbsoluteFill style={{pointerEvents:'none',zIndex:22}}>
 <AbsoluteFill style={{clipPath:'circle('+iris+'px at 50% 60%)',backgroundColor:'#0a0b0d',opacity:1-tail}}>
   <Pic src="newsprint.webp" style={{filter:'contrast(1.5)',opacity:.11*(1-ease(f,6,16))+.038,scale:1.05+.11*land}}/>
   <AbsoluteFill style={{background:'radial-gradient(ellipse at '+(x/19.2)+'% 51%,rgba(0,238,255,.11),transparent 46%)',opacity:ink}}/>
 </AbsoluteFill>
 <svg viewBox="0 0 1920 1080" style={{...box(0,0,1920,1080),overflow:'visible'}}>
   {[0,1,2].map(i=>{
    const s=ease(f-i*.94,0,11),r=96+s*1250;
    return <circle key={i} cx={960} cy={651} r={r} stroke={i===1?'white':cyan} opacity={f<=i*.94?0:(1-s)*.84} strokeWidth={i===0?66:9} fill="none"/>
   })}
 </svg>
 <Word t={f}/>
 <div style={{...box(x-w/2,y-w*.365,w,w*.73),opacity:tween(f,0,2.5)*(1-ease(f,48,51)),rotate:turn+'deg'}}>
   <svg viewBox="0 0 100 73" width="100%" height="100%" style={{overflow:'visible'}}>
   <defs><clipPath id="reveal-smirk"><rect x="-1" y="-2" width={103*tween(f,.2,5.7)} height="80"/></clipPath></defs>
   <path d={paths[0]} fill={cyan} clipPath="url(#reveal-smirk)" />
   {eye(36.0438,15.4659,11.3417,f,1,0)}
   {eye(60.7877,9.96691,9.96691,f,2.4,wink)}
   </svg>
 </div>
 <div style={{...eq,...box(410,638,1100,78),fontSize:45,letterSpacing:'.115em',fontWeight:500,gap:72,opacity:tween(f,12,17)*(1-ease(f,34,39)),translate:'0 '+(24*(1-tween(f,12,17)))+'px'}}>
  <span>设计角色</span><span>复刻视频</span>
 </div>
 <Flash a={k(f,[0,1.5,4,42,45.5,49],[0,.15,0,0,.98,0])}/>
 </AbsoluteFill>
}
