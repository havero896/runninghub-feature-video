/** 1920 x 1080 design coordinates, origin at upper left */
export function pane(f,old) {
 const ease=(a,b)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t)}
 const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
 const full=[0,0,1920],shrink=ease(0,15),arrive=ease(5,15),leave=ease(32,37),expand=ease(37,51)
 const [x,y,w]=old?mix(full,mix([58,609,480],[59,626,469],leave),shrink):mix(mix([644,169,1208],[562,144,1310],arrive),full,expand)
 const p=old?shrink:1-expand, s=.73+.27*Math.min(1,Math.max(0,(w-480)/830))
 const r=(old?17:19)*p, b=20*s*p
 return {
 group:{position:'absolute',left:x,top:y,width:w,height:w*9/16,opacity:old?1-leave:arrive,zIndex:old?2:1},
 plate:{position:'absolute',left:-11*s*p,right:-11*s*p,top:-4*s*p,bottom:-b,borderRadius:r+7*p,overflow:'hidden',opacity:p,
 background:'linear-gradient(white 0%,rgba(231,236,240,.52) 100%) bottom/100% '+(62+b)+'px no-repeat, rgba(252,253,254,.92)',
 boxShadow:'0 '+6.5*s+'px '+16*s+'px rgba(71,79,89,.17),inset 0 0 0 .9px rgba(181,191,204,.36),inset 0 0 0 2.4px rgba(255,255,255,.87)'},
 lip:{position:'absolute',left:2,right:2,bottom:1.1,height:b*.44,background:'linear-gradient(rgba(255,255,255,.22),rgba(255,255,255,.86))'},
 clip:{position:'absolute',inset:0,overflow:'hidden',borderRadius:r},
 rim:{position:'absolute',inset:0,borderRadius:r,pointerEvents:'none',boxShadow:'inset 0 0 0 1.1px rgba(255,255,255,'+.45*p+')'}
 }
}
