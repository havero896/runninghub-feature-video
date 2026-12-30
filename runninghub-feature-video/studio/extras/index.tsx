import {Wall} from './Wall';
import wall from './wall.json';
import React from 'react';
import {AbsoluteFill, Composition, Img, Still, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Film} from './motion08/Film';
import {Hair} from './motion08/hair';
import {HairOverlay} from './motion08/HairOverlay';
import {PromptOpening} from './vibex/PromptOpening';
import {PromptPalette} from './vibex/PromptPalette';
import {GlassPair} from './vibex/GlassPair';

const Overlay = ({color, glass, transparency, chroma, pointer}) => {
  const frame=useCurrentFrame(), {fps}=useVideoConfig();
  return <AbsoluteFill><HairOverlay f={frame*24/fps} settings={{color,glass,transparency,chroma}} pointer={pointer}/></AbsoluteFill>;
};
const picture=(src:string)=><Img src={staticFile(src)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>;
const Switch = ({previous,next}:{previous:string;next:string})=><GlassPair previous={picture(previous)} next={picture(next)}/>;
const hd={width:1920,height:1080};
const Root=()=> <>
 <Composition id="EightCards" component={Wall} {...hd} fps={30} durationInFrames={64} defaultProps={wall}/>
 <Composition id="Motion08" component={Film} {...hd} fps={48} durationInFrames={1968}/>
 <Composition id="HairScene" component={Hair} {...hd} fps={48} durationInFrames={242}/>
 <Composition id="HairUI" component={Overlay} {...hd} fps={48} durationInFrames={156}
 defaultProps={{color:'#303030',glass:18.6,transparency:43.92,chroma:100,pointer:true}}/>
 <Composition id="VibeXPrompt" component={PromptOpening} {...hd} fps={24} durationInFrames={54}
 defaultProps={{prompt:'帮我搭建一个穿越短剧的工作台',model:'',accent:'#eb4e94',typingStartSeconds:.25,typingEndSeconds:1,sendSeconds:1.8333,pushPercent:6,slidePixels:18}}/>
 <Still id="VibeXPalette" component={PromptPalette} width={1600} height={710}/>
 <Composition id="VibeXPair" component={Switch} {...hd} fps={24} durationInFrames={56}
 defaultProps={{previous:'extras/brand/before.jpg',next:'extras/brand/after.jpg'}}/>
</>;
registerRoot(Root);
