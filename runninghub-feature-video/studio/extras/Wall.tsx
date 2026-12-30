import React from 'react';
import {AbsoluteFill,OffthreadVideo,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {cameraAt,cardAt,pullStart} from '../parallel/v28/outro.js';

const local = (s:string) => {
  if (!s || /(^\/|:|(^|\/)\.\.(?:\/|$)|\\)/.test(s)) throw Error('请使用 public 内的相对路径');
  return staticFile(s);
};
export const Wall=({files,background}:{files:string[];background:string})=>{
  const frame=useCurrentFrame(), {fps,width}=useVideoConfig();
  if(files.length!==8)throw Error('请提供八条视频。第五条是主角。');
  // 先让主体播 0.4 秒，V28 镜头曲线按 60fps 取样，八条内容的时间始终向前。
  const camera=cameraAt(pullStart+Math.max(0,frame/fps-.4)*60);
  return <AbsoluteFill style={{overflow:'hidden',background}}>
    <div style={{position:'absolute',width:1920,height:1080,transformOrigin:'top left',transform:'scale('+width/1920+')'}}>
      {files.map((file,i)=>{
        const c=cardAt(camera,i);
        return <div key={i} style={{position:'absolute',overflow:'hidden',background:'#111',opacity:c.opacity,zIndex:i===4?4:2,
          left:c.leftCenter-c.width/2,top:c.topCenter-c.height/2,width:c.width,height:c.height,
          transform:'rotate('+c.rotation+'rad)',borderRadius:9*camera.pull}}>
          <OffthreadVideo src={local(file)} muted style={{display:'block',width:'100%',height:'100%',objectFit:'cover'}}/>
        </div>
      })}
    </div>
  </AbsoluteFill>
};
