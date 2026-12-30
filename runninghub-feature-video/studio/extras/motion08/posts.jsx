import React from 'react';
import {AbsoluteFill,Sequence} from 'remotion';
import {Video} from '@remotion/media';
import {Pic,Brand,Avatar,cyan,Flash,F,k,box,eq,ink,milk,handles,photos,tween,mix,useT,Shutter} from './design';
const channel=['反向街拍','一公斤俱乐部','卷发测评室'];
const clips=['ear','lift','comb'],starts=[381,360,409],ends=[486,460,520],trim=[12,14,0];
const cx=[354,960,1566],frameY=[565,500,565];
// Same centre for the video corner and both edges of the focus stroke.
function PhotoCorners({x,y,w,h,r=14,gap=7,sw=5,length=63,a=1}){
 const d=gap+sw/2,R=r+d,W=w+2*d,H=h+2*d;
 if(a<=0)return null;
 return <svg width={W} height={H} style={{...box(x-d,y-d,W,H),overflow:'visible',opacity:a}}>
 {[0,1,2,3].map(i=><path key={i}
 transform={'translate('+(i%2?W:0)+' '+(i>=2?H:0)+') scale('+(i%2?-1:1)+' '+(i>=2?-1:1)+')'}
 d={'M0 '+length+' V'+R+' A'+R+' '+R+' 0 0 1 '+R+' 0 H'+length}
 stroke={cyan} strokeWidth={sw} fill="none" strokeLinecap="round"/>)}
 </svg>
}
function Profile({i,assemble,enter,opacity,sides}){
 const a=assemble;
 return <div style={{...box(0,0,568,578),background:'#fffdfb',color:'#14161a',boxShadow:'inset 0 0 0 1.5px #ffffffcf,0 25px 80px -25px #3d201c57',borderRadius:42,opacity:opacity,overflow:'hidden',scale:.91+.09*a,translate:'0 '+(16*(1-a))+'px'}}>
 <div style={{...box(32,34,502,108),display:'flex',alignItems:'center',gap:20,opacity:enter,translate:'0 '+(24*(1-enter))+'px'}}>
 <Avatar i={i} w={102}/><div style={{display:'flex',flexDirection:'column',gap:10}}>
 <span style={{fontSize:32,letterSpacing:'-.032em',fontWeight:650}}>{handles[i]}</span>
 <span style={{fontSize:25,fontWeight:500,color:'#686868'}}>{channel[i]}</span></div>
 <div style={{marginLeft:'auto',...eq,width:112,height:60,background:'#191919',fontSize:26,color:'white',borderRadius:30}}>关注</div>
 </div>
 <div style={{opacity:enter}}>
 <div style={{...box(23,168,522,2),background:'#e9e7e4'}}/>
 <div style={{...box(16,182,536,78),display:'flex',justifyContent:'space-around',alignItems:'center'}}>
 {[0,1,2].map(j=><svg key={j} width={38} height={38} viewBox="0 0 36 36" fill="none" stroke="#969696" strokeWidth={2.4} strokeLinejoin="round">
 {j===0?Array.from({length:9}).map((_,m)=><rect key={m} x={2+m%3*11} y={2+Math.floor(m/3)*11} width={8} height={8} rx={1.5} stroke="none" fill="#171719"/>):j===1?<><rect x={3} y={3} width={30} height={30} rx={7}/><path d="M15 11l10 7-10 7Z"/></>:<path d="M6 3H30V33L18 25L6 33Z"/>}</svg>)}
 </div>
 <div style={{...box(38,261,135,4),background:ink,borderRadius:2}}/>
 </div>
 {/* Keep the two neighbours behind the main image, including during the reveal. */}
 {[0,2].map(j=><div key={j} style={{...box(16+j*180,276,176,235),borderRadius:5,overflow:'hidden',
   translate:(1-j)*62*(1-sides)+'px 0',opacity:sides}}>
  <Pic src={photos[i][j]}/>
 </div>)}
 <div style={{...box(229,516,110,53),...eq,gap:9,opacity:sides}}>{[0,1].map(n=><div key={n} style={{width:10,height:10,borderRadius:10,background:n?'#d9d7d5':ink}}/>)}</div>
 </div>
}
const sound=(i,s)=>{
 const en=tween(s,starts[i],starts[i]+4)*(1-tween(s,ends[i]-6,ends[i]));
 const v=i===1?k(s,[440,449],[.94,.09]):i===0?k(s,[438,449,473,477],[.14,1,1,.09]):k(s,[471,478],[.10,.95]);
 return en*v
};
function Work({i,s}){
 const arrive=[362,360,364][i];
 // The incoming frame is the final middle tile. One speed peak, zero velocity
 // at both ends. Card furniture settles a few frames ahead of the focus ring.
 const u=Math.min(1,Math.max(0,(s-504)/22));
 const g=1-(1-u)**3*(1+3*u);
 const p=smooth(s,507,521),r=smooth(s,511,524),sides=smooth(s,513,526);
 const active=i===1?1-tween(s,440,448):i===0?tween(s,440,448)*(1-tween(s,472,479)):tween(s,472,479);
 const tag=tween(s,arrive+6,arrive+13)*(1-tween(s,501,510));
 const paneX=mix(960+612*(i-1),cx[i],g),paneY=mix(540,frameY[i],g);
 const pivot=(i-1)*2.7*g;
 const x=176*g+576*(1-g),y=235*g+1024*(1-g),ty=mix(0,104.5,g);
 const gather=tween(s,555,566);
 // Use comb.mp4 frame 110 (the last pose in the edit), with the same 9:16 crop.
 // The stylist's hand stays empty as the artwork settles into the grid.
 const liveEnd=i===2;
 const cover=liveEnd?Number(s>=ends[i]-1):tween(s,ends[i]-7,ends[i]-1);
 const stillW=liveEnd?576:768;
 const stillScale=liveEnd?x/576:y/1024;
 const home=tween(s,501,514);
 const alpha=smooth(s,507,519);
 if(s>=568)return null;
 const radius=14-9*g;
 return <div style={{...box(paneX-284,paneY-289,568,578),opacity:1-tween(s,562,567),translate:(1-i)*gather*54+'px '+(i===1?42:-23)*gather+'px',rotate:pivot*(1-gather)+'deg',scale:1-.06*gather}}>
 <Profile i={i} enter={r} assemble={p} opacity={alpha} sides={sides}/>
 <div style={{...box(284-x/2,289-y/2+ty,x,y),background:'#08090a',borderRadius:radius,overflow:'hidden'}}>
  <div style={{...box(0,0,x,y),opacity:1-.23*(1-active)*(1-home)}}>
   <div style={{...box((x-576)/2,(y-1024)/2,576,1024),transform:'scale('+(x/576)+')'}}>
    {s<starts[i]&&i!==1&&<Pic src={clips[i]+'Hold.webp'}/>}
    <Sequence name={channel[i]} from={(starts[i]-360)*2} durationInFrames={(ends[i]-starts[i])*2} premountFor={40}>
     <Video src={F(clips[i]+'.mp4')} trimBefore={trim[i]*2} volume={n=>sound(i,starts[i]+n/2)} objectFit="cover" style={{width:576,height:1024}}/>
    </Sequence>
   </div>
   <Pic src={photos[i][1]} style={{...box((x-stillW)/2,(y-1024)/2,stillW,1024),transform:'scale('+stillScale+')',opacity:cover}}/>
  </div>
  {tag>0&&<>
   <div style={{...box(0,y-205,x,205),background:'linear-gradient(0deg,#050505a6,transparent)',opacity:tag}}/>
   <div style={{...box(27,y-102,418,65),display:'flex',alignItems:'center',gap:16,opacity:tag,fontSize:36,letterSpacing:'-.03em',textShadow:'0 2px 5px #0004'}}><Avatar i={i} w={64}/>{handles[i]}</div>
  </>}
  <svg style={{...box(x-46,10,36,36),opacity:smooth(s,520,526)}} viewBox="0 0 36 36">
   <circle cx={18} cy={18} r={17} fill="#10121599"/><path d="M14 10l12 8-12 8Z" fill="white"/>
  </svg>
 </div>
 {g<1&&<PhotoCorners x={284-x/2} y={289-y/2+ty} w={x} h={y} r={radius} a={active*(1-tween(s,499,507))}/>}
 {i===1&&s>=522&&s<552&&<PhotoCorners x={284-x/2} y={289-y/2+ty} w={x} h={y} r={radius} gap={3} sw={4} length={28} a={smooth(s,522,528)}/>}
 </div>
}
const smooth=(t,a,b)=>{const n=Math.min(1,Math.max(0,(t-a)/(b-a)));return n*n*(3-2*n)};
// Keep one photo on screen from the profile through the change of focus.
export function Print(){
 const s=useT()+552;
 const widen=tween(s,554,565),lift=tween(s,562,571),fill=tween(s,571,583);
 const w=176+1586*widen+158*fill,h=235+487*widen+269*lift+89*fill;
 const mid=604.5-64.5*widen;
 const a=tween(s,564,568);
 const x=960-w/2,y=mid-h/2;
 const f=s-594,p=smooth(f,0,15),q=smooth(f,12,28);
 const motion='perspective(2300px) translate3d('+(-50*p+190*q)+'px,'+(-66*p+1270*q)+'px,0) rotateZ('+(-4*p+13*q)+'deg) rotateX('+(-8*p+23*q)+'deg) scale('+(1-.35*p-.17*q)+')';
 return <>
  {s>=564&&<AbsoluteFill style={{opacity:a}}>
   {s<594&&<AbsoluteFill style={{background:'linear-gradient(150deg,#faf9f6,#e6e1d9)'}}/>}
   <div style={{...box(x,y,w,h),transform:motion,overflow:'hidden',borderRadius:24*(1-fill),background:'#fffdf5',boxShadow:'0 0 0 '+(17*p)+'px #fffdf5,0 22px 72px '+(16*p-6)+'px #19110458'}}>
    <Pic src="cover.webp" style={{scale:1+.033*(1-fill)}}/>
    {p>0&&q<1&&<div style={{...box(0,0,w,h),background:'linear-gradient(115deg,transparent 18%,#fff9ed42 44%,#ffffff0c 58%,transparent 75%)',translate:(-100+220*smooth(f,0,21))+'% 0'}}/>}
   </div>
  </AbsoluteFill>}
  <PhotoCorners x={x} y={y} w={w} h={h} r={5+19*widen} gap={3+10*widen} length={28+64*widen} sw={4} a={1-tween(s,570,579)}/>
  <Flash a={k(s,[562,564,565,566,567,571],[0,.14,.98,.91,.35,0])}/>
 </>
}
export function Gallery(){
 const f=useT(),take=tween(f,0,7),rise=tween(f,3,9),out=tween(f,16,22);
 return <AbsoluteFill style={{background:'#0d0f11',clipPath:'circle('+(take*1900)+'px at 15.1% 70%)'}}>
   <Video src={F('gallery.mp4')} muted style={{width:'100%',height:'100%'}}/>
   <div style={{...box(0,877,1920,104),...eq,fontSize:80,letterSpacing:'-.02em',fontWeight:600,opacity:rise*(1-out),translate:'0 '+(34*(1-rise)+48*out)+'px'}}>
    <div style={{position:'relative',width:112,height:74}}><Brand x={45} y={37} size={94}/></div>达人作品
   </div>
   <PhotoCorners x={672} y={28} w={576} h={1024} a={tween(f,86,88)}/>
 </AbsoluteFill>
}
export function Works(){
 // Preserve V1 work beats in source coordinates, now reached at 25.5s.
 const s=useT()+360,wall=tween(s,501,518);
 return <AbsoluteFill style={{overflow:'hidden',background:'#0d0f11'}}>
 <AbsoluteFill style={{opacity:wall,background:'linear-gradient(149deg,#f9f7f0,#c7beb1 94%)'}}>
 {Array.from({length:7}).map((_,j)=><span key={j} style={{...box(0,j*155+78,1920,3.5),background:'#201e1c6b'}}/>)}</AbsoluteFill>
 {[0,1,2].map(i=><Work i={i} s={s} key={i}/>)}
 <Shutter at={204} n={3} vol={.65}/>
 </AbsoluteFill>
}
export function Backstage(){
 const local=useT(),f=local-18,v=tween(f,102,108);
 return <AbsoluteFill>
 <AbsoluteFill style={{scale:1+.12*(1-smooth(local,0,30))}}>
 <Sequence from={36} durationInFrames={240} premountFor={36}>
 <Video src={F('cut.mp4')} style={{width:'100%',height:'100%'}} volume={1.15}/>
 </Sequence>
 {local<26&&<Pic src="stage-soft.webp" style={{...box(0,0,1920,1080),opacity:1-smooth(local,18,26)}}/>}
 <AbsoluteFill style={{background:'#17140e',opacity:.27*(1-smooth(local,11,25))}}/>
 </AbsoluteFill>
 <AbsoluteFill style={{opacity:v,background:'linear-gradient(0deg,#0007,transparent 35%)'}}/>
 <Pic src="brand.svg" style={{...box(727,885,466,93),objectFit:'contain',opacity:v,scale:k(f,[102,107,109,112],[.84,1.035,.994,1])}}/>
 </AbsoluteFill>
}
