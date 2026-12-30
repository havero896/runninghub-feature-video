import React from 'react'
import {interpolate, Easing} from 'remotion'

// Poses use the same 88 × 94 grid and the same foot anchor as the V6 MiniT.
// Timing here is in the 48 fps output, independent of the camera speed ramp.
const acid='#e3ff1b', eye='#171819', shade='#b9d509'
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'}
const ramp=(t,a,b)=>interpolate(t,[a,b],[0,1],clamp)
const smooth=(t,a,b)=>interpolate(t,[a,b],[0,1],{...clamp,easing:Easing.bezier(.4,0,.55,1)})
const pop=(t,a,b)=>1-(1-ramp(t,a,b))**3
const bump=(t,a,b,c)=>smooth(t,a,b)*(1-smooth(t,b,c))
const hold=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d))
const arc=(t,a,b)=>{const p=ramp(t,a,b);return 4*p*(1-p)}
const scaleAt=(s,x,y)=>'translate('+x+' '+y+') scale('+s+') translate('+(-x)+' '+(-y)+')'
const sparkle='M-2 -12H2V-6H5V-2H12V2H5V6H2V12H-2V6H-5V2H-12V-2H-5V-6H-2Z'
const mark='M4 0H24V4H28V16H24V20H20V24H16V29H8V21H12V17H16V13H20V8H8V13H0V4H4ZM8 33H16V41H8Z'
const note='M-6 -1H0V-23H7V-21H15V-17H20V-9H13V-13H7V6H3V11H-9V8H-13V2H-9V-1Z'
const spin=(a,x,y)=>'rotate('+a+' '+x+' '+y+')'
const shadeFx='drop-shadow(0px 1.2px 1.5px rgba(18,20,5,.52)) drop-shadow(0px 3px 6px rgba(12,14,8,.26))'
const Stage=({children})=><svg width="88" height="94" viewBox="0 0 88 94" style={{position:'absolute',bottom:-3,left:-44,overflow:'visible',filter:shadeFx,pointerEvents:'none'}} fill={acid}>{children}</svg>
const Pip=({x,y,size=8,alpha=1})=><rect x={x-size/2} y={y-size/2} width={size} height={size} opacity={alpha}/>
const Spark=({x,y,size=1,alpha=1,color=acid})=>size<=.005?null:<path d={sparkle} transform={'translate('+x+' '+y+') scale('+size+')'} fill={color} opacity={alpha}/>
const Bits=({x=0,y=0})=><g transform={'translate('+x+' '+y+')'}><rect x={52} y={8} width={8} height={8}/><rect x={64} y={0} width={8} height={8}/></g>
function Body({x=0,y=0,tilt=0,sx=1,sy=1,look=0,gaze=0,blink=0,left=0,right=0,stars=0,antenna,children}){
  const eyeH=13-10*blink
  return <g transform={'translate('+(44+x)+' '+(84+y)+') rotate('+tilt+') scale('+sx+' '+sy+') translate(-44 -84)'}>
   <path d="M8 20H80V44H60V76H52V84H36V76H28V44H8Z"/>
   <path d="M28 44H60V50H28Z" fill={shade}/>
   <path d="M27 76H38V84H23V80H27Z" transform={'translate('+(-left*.58)+' '+(-left)+')'}/>
   <path d="M54 76H62V80H66V84H54Z" transform={'translate('+(right*.6)+' '+(-right)+')'}/>
   {antenna===undefined?<Bits/>:antenna}
   <g transform={'translate('+look+' '+gaze+')'}>
    {[31.5,53.5].map((a,i)=><g key={a}>
      <rect x={a-3.5} y={32.5-eyeH/2} width="7" height={eyeH} fill={eye} opacity={1-stars}/>
      {stars>0&&<g transform={'translate('+(a+(i?1:-1))+' 32.2) scale('+stars+')'}>
       <path d="M-2 -9H2V-5H5V-2H9V2H5V5H2V9H-2V5H-5V2H-9V-2H-5V-5H-2Z" fill={eye}/>
       <rect x="-1.6" y="-1.6" width="3.2" height="3.2"/>
      </g>}
    </g>)}
   </g>{children}
  </g>
}
// B10. Keep the deck on the rail until a short brake, then jump onto the button.
export function skatePosition(t,bar){
 const a=ramp(t,132,186)
 return 103+(bar-159)*(1-(1-a)**1.68)
}
export function SkateT({t}){
 const brake=bump(t,155,161,167),air=arc(t,164,186),land=bump(t,186,189,195)
 const board=1-smooth(t,167,178),tip=bump(t,159,166,176),kick=ramp(t,164,178)
 const travel=1-smooth(t,158,174)
 const bend=3.8*travel-7*tip+4.3*air-1.6*land
 const jump=-29*(1-ramp(t,164,186))-48*air
 const flash=arc(t,161,178)
 return <Stage>
  {[[0,5,28],[6,13,15],[-4,21,11]].map(([x,y,w],i)=>{
   const a=hold(t,134+i*2,140+i*2,151+i*2,164+i*2)
   return <rect key={i} x={-20+x-w*a} y={y+27} width={w*a} height={4} opacity={a*.93}/>
  })}
  {board>0&&<g opacity={board} transform={'translate('+(-48*kick)+' '+(-29-11*tip-kick*4)+') '+spin(-14*tip,13,96)}>
    <path d="M-13 82H-4V87H90V82H100V90H92V96H-5V90H-13Z"/>
    {[12,78].map((x,i)=><g key={i}>
     <rect x={x-6} y="96" width="12" height="5" fill={shade}/>
     <rect x={x-7} y="101" width="14" height="12"/>
     <rect x={x-3} y="104" width="6" height="6" fill={eye} transform={spin((t-132)*20,x,107)}/>
    </g>)}
  </g>}
  <Body tilt={bend} y={jump} sx={1+.09*brake+.1*land} sy={1-.09*travel-.11*brake+.045*air-.15*land} look={4-3*smooth(t,182,189)} gaze={2*brake}
    left={travel*5+air*10} right={air*4} blink={Math.max(bump(t,157,161,163),hold(t,184,186,188,190))}/>
  {[[0,-17,8],[1,-31,10],[2,-8,6],[3,-22,7],[4,-5,7]].map(([i,y,w])=>{
   let u=ramp(t,159+i*1.5,173+i*1.5)
   return <Pip key={i} x={-2-18*i-44*u} y={77+flash*y} size={w} alpha={Math.sin(Math.PI*u)*.98}/>
  })}
 </Stage>
}
// B03. Follow the thumbnail with the eyes. The question fades at the drop.
export function FittingT({t}){
 const ask=hold(t,399,405,426,433),think=hold(t,396,408,424,439)
 const follow=smooth(t,409,427),nod=bump(t,428,432,438),hop=arc(t,478,494),rest=bump(t,494,497,502)
 const blink=Math.max(hold(t,429,431,433,436),hold(t,489,491,493,495))
 const q=ask+.12*bump(t,403,406,411)
 return <Stage>
  <Body tilt={-11*think+3*nod-5*hop} sx={1+.05*nod+.06*rest} sy={1-.08*nod+.045*hop-.105*rest} y={-16*hop} look={-4+8*smooth(t,440,470)} gaze={(-3+6*follow)*think} blink={blink} left={hop*4}/>
  {ask>0&&<g transform={'translate(86 '+(-10+6*(1-ask))+') rotate(12 12 20) '+scaleAt(1.18*q,10,41)} opacity={ask}>
   <path d={mark}/>
  </g>}
 </Stage>
}
// B07. Flash only after the reference has turned to the artwork.
export function ArtT({t}){
 const glow=hold(t,749,754,775,781),up=arc(t,756,773),press=bump(t,773,776,782)
 const see=smooth(t,735,752)
 return <Stage>
  <Body y={-20*up} tilt={-4*see-4*up+4*smooth(t,773,781)} look={-2+2*see} sy={1+.06*up-.13*press} sx={1+.08*press} stars={glow} left={up*4} right={up*8}/>
  {[[749,-14,16,1.2],[754,95,34,.85],[762,87,2,.55]].map(([a,x,y,s],i)=>{
   const u=ramp(t,a,a+19),burst=pop(t,a,a+5)*(1-smooth(t,a+10,a+19))
   return <Spark key={i} x={x+(i?7:-7)*u} y={y-16*u} size={s*burst}/>
  })}
 </Stage>
}
// B09. Each heel lands at a percussion accent in mix A. The UI stays fixed.
export function DanceT({t,f}){
 const l=bump(t,995,1002,1007)+bump(t,1020,1028,1036)
 const r=bump(t,1007,1014,1020)+bump(t,1036,1044,1051)
 const step=l-r,air=l+r
 const land=bump(t,1005,1008,1012)+bump(t,1018,1021,1025)+bump(t,1034,1037,1041)+bump(t,1049,1052,1057)
 const blink=hold(t,1000,1003,1006,1009)+hold(t,1040,1043,1049,1051)
 return <Stage>
  <Body y={-8*air} x={6*step} tilt={9*step} sy={1+.025*air-.08*land} sx={1+.065*land} left={11*l} right={11*r} blink={blink} look={-2+4*smooth(t,999,1008)-3*smooth(t,1023,1036)}/>
  {[[995,-13,43,-1],[1008,101,35,1],[1023,-19,44,-1],[1037,97,35,1]].map(([a,x,y,side],i)=>{
    let d=ramp(t,a,a+21),u=pop(t,a,a+6)*(1-smooth(t,a+12,a+21))
    if(!u)return null
    return <g key={i} opacity={u} transform={'translate('+(x+12*side*d)+' '+(y-43*d)+') rotate('+(side*(11-10*d))+') scale('+(u*(i%2?.81:.95))+')'}><path d={note}/></g>
  })}
 </Stage>
}
// Float the two small pixels up from the head, then open them into stars.
export function OrbitT({t}){
 const float=smooth(t,1206,1244),bob=Math.sin(Math.PI*ramp(t,1208,1268))
 const tilt=-7*bob+6*smooth(t,1242,1268)
 const eyes=hold(t,1226,1228,1230,1232)
 const y=-34*float+7*smooth(t,1244,1264)
 return <Stage>
   <Body tilt={tilt} x={-5*bob} y={y} sy={1+.034*bob} look={-2+6*float} gaze={-3*float} blink={eyes} left={5*bob} right={11*bob} antenna={null}>
     {[0,1].map(i=>{
       let u=smooth(t,1214-i*4,1255-i*4),phase=smooth(t,1249-i*6,1256-i*6)
       let x=56+12*i+u*(20+13*i)+Math.sin(u*Math.PI*2+i)*5*u,y=12-8*i-u*(21+16*i)
       return <g key={i}>
        <Pip x={x} y={y} size={8+2*u} alpha={1-phase}/>
        <Spark x={x} y={y} size={phase*(i?1.18:.81)*(1+.25*bump(t,1253-i*5,1258-i*5,1265-i*5))}/>
       </g>
     })}
   </Body>
 </Stage>
}
