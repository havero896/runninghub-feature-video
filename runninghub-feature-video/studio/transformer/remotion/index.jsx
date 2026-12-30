import React from 'react'
import {AbsoluteFill,Composition,Img,staticFile,registerRoot} from 'remotion'
import {Prompt,durationOf} from './Prompt.jsx'

function Sample(){
 return <AbsoluteFill style={{overflow:'hidden',backgroundColor:'#141417'}}>
   <Img src={staticFile('demo.jpg')} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
   <Prompt preset="drag" text="给人物换件衣服吧" image={staticFile('outfit.jpg')}/>
 </AbsoluteFill>
}
function Root(){
 return <Composition id="GlassDemo" component={Sample} durationInFrames={durationOf('drag',48)}
   fps={48} width={1920} height={1080}/>
}
registerRoot(Root)
