import React from 'react'
import {Img,staticFile,useCurrentFrame,useVideoConfig,interpolate} from 'remotion'
import {Stage,presets,durationOf} from './Stage.jsx'
export {presets,durationOf}

// Use within a Sequence. All times are local to that Sequence.
export function Prompt({preset='drag',image,nextImage,frames,...props}){
 const t=useCurrentFrame()
 const {fps,width,height}=useVideoConfig()
 const p=presets[preset], total=frames??durationOf(preset,fps)
 if(t<0 || t>=total) return null
 const frame=interpolate(t,[0,Math.max(total-1,1)],[0,p.end-p.start-1])
 const images={[p.image]:image||staticFile(p.image+'.jpg')}
 if(preset==='relay') images.drawing=nextImage||staticFile('drawing.jpg')
 return <>
  {Object.entries(images).map(([id,src])=><Img key={id} src={src}
      style={{position:'absolute',width:1,height:1,opacity:0,pointerEvents:'none'}}/>)}
  <Stage {...props} preset={preset} frame={frame} images={images} width={width} height={height}/>
 </>
}
