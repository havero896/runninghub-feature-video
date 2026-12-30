import React from 'react'
import presets from './presets.json'
import {timeline} from './timing.js'
import {Insert} from './interaction.jsx'
import {Ribbon} from './ribbon.jsx'
export {presets}
export const names=['skate','drag','ribbon','relay','dance','float','boss']
export const durationOf=(id, fps=48)=>Math.round((presets[id].end-presets[id].start)*fps/48)

// Coordinates specify the settled lower-left corner of the glass body.
// Keep the film and this stage in the same backdrop root.
export function Stage({preset='drag',frame,width=1920,height=1080,images,text,nextText,
  x,bottom,scale=1,showT=true,blur,density=0,saturation}) {
 const p=presets[preset]
 if (!names.includes(preset)) throw Error('Unknown preset. Use '+names.join(', '))
 if (frame<0 || frame>=p.end-p.start) return null
 const F=p.start+frame, lo=Math.floor(F), frac=F-lo
 const f=((1-frac)*timeline[lo]+frac*timeline[lo+1])/2
 const props={frame:F,f,cn:true,copy:text||p.text,afterCopy:nextText||presets.style.text,
  material:{blur,density,saturation},showT}
 const left=x??p.x, base=bottom??p.bottom
 const unit=Math.min(width/1920,height/1080)
 const index={skate:0,ribbon:1,dance:2,float:3}[preset]
 return <div style={{position:'absolute',left:(width-unit*1920)/2+(left-p.x*scale)*unit,
   top:(height-unit*1080)/2+(base-p.bottom*scale)*unit,width:1920,height:1080,
   transformOrigin:'0 0',transform:'scale('+(unit*scale)+')',pointerEvents:'none'}}>
   {index===undefined
     ? <Insert {...props} kind={p.image} source={images}/>
     : <Ribbon {...props} index={index} start={[6,219,459,591][index]}
         hit={[33,265,511,627][index]} end={[51,280,526,646][index]} refimg={images[p.image]}/>}
 </div>
}
