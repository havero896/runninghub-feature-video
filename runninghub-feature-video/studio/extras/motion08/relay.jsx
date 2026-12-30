import React from 'react';
import {AbsoluteFill,Sequence} from 'remotion';
import {Video,Audio} from '@remotion/media';
import {box,tween,k,eq,Focus,Flash,F,useT,Shutter,Pic} from './design';
import {Surface,Smile,subdued,idleFill,activeInk,chipFill,chipShadow} from './Surface';
import {ButtonFace} from './CharacterUI';
import {Description} from './Description';
import {Selector} from './HairOverlay';
const disk=108;
const flight=(t,pairs)=>k(t,pairs.map(a=>a[0]),pairs.map(a=>a[1]));
// The same disc becomes both parameter labels, then the action button.
// Motion is in local 24 fps source coordinates; the comp samples every half frame.
function Pass({time}){
 // Catch one beat before the ear reaches its extension. The plate repeats
 // in pairs. 82 and 84 are the contact frames, 86 is the release.
 if(time>=107 && time<167)return <Description n={2*(time-107)}/>;
 const f=time<107?time:time-60;
 const ear=tween(f,2,8)*(1-tween(f,34.5,39.5));
 const arm=tween(f,53,59)*(1-tween(f,86,91));
 const entry=tween(f,108,115);
 const expand=ear+arm+entry;
 const w=disk+(364-disk)*(ear+arm)+(520-disk)*entry;
 const x=flight(f,[[0,-60],[2,416],[4,896],[6,1280],[8,1352],[11,1298],[14,1310],[33,1310],[35,1306],[37,1268],[39,1216],[40,1201],[41,1192],[41.5,1196],[42,1286],[42.5,1296],[43,1394],[44,1562],[45,1686],[46,1767],[47,1803],[48,1810],[49,1786],[50,1720],[51,1646],[53,1478],[55,1308],[57,1204],[60,1165],[63,1187],[66,1180],[84,1180],[89,1090],[92,1010],[95,929],[98,891],[100,864],[101,877],[102,955],[103,1046],[104,1112],[105,1158],[107,1201],[111,1145],[114,1114],[117,1126],[119,1122]]);
 const y=flight(f,[[0,441],[4,407],[7,372],[10,383],[14,380],[34,380],[36,356],[38,289],[39,256],[40,219],[41,191],[41.5,187],[42,171],[42.5,165],[43,154],[44,126],[45,107],[46,92],[47,84],[48,82],[49,86],[50,94],[53,116],[56,144],[60,151],[63,139],[66,142],[84,142],[88,156],[91,239],[94,353],[97,518],[99,661],[100,775],[100.5,762],[101,601],[102,431],[103,326],[104,238],[105,162],[107,105],[110,91],[113,118],[116,127],[119,120]]);
 const rot=flight(f,[[0,30],[6,-5],[9,2],[13,0],[34,0],[39,-10],[41,-18],[42,-9],[43,-12],[45,17],[48,75],[51,117],[54,64],[57,-4],[61,1.8],[65,0],[85,0],[90,36],[96,174],[100,272],[104,331],[108,366],[113,358],[118,360]]);
 const stretch=flight(f,[[0,1.31],[5,1],[7,.92],[10,1.03],[14,1],[39,1],[40,1.04],[41,.72],[41.5,.64],[42,.58],[42.5,.70],[43,1.14],[44,1.39],[45,1.34],[47,1.02],[48,.87],[50,1],[60,1.065],[63,.98],[66,1],[98,1],[100,1.34],[102,.84],[105,1],[109,1],[113,1.035],[117,.995],[120,1]]);
 const flex=stretch;
 // Only the unlabelled smile stretches. Keep white arrow discs circular.
 const recover=1-Math.max(ear,arm,entry);
 const click=Math.sin(tween(f,128,132)*Math.PI);
 const xScale=(1+(flex-1)*recover)*(1-.036*click);
 const yScale=(1-(flex-1)*recover)*(1-.036*click);
 const pointer=tween(f,118,129);
 const label=arm>0?'粗上臂':'招风耳';
 const text=tween(f,5,8)*(1-tween(f,33,35))+tween(f,56,60)*(1-tween(f,84,86));
 const launch=tween(f,111,115);
 return <>
 <Surface r={54} fold={1} style={{...box(x-w/2,y-54,w,108),overflow:'hidden',transform:'scale('+xScale+','+yScale+') rotate('+rot+'deg)'}}>
  <div style={{...box(26+2*expand,0,56,108),...eq}}><Smile size={60-4*expand} launch={entry>0}/></div>
  {text>0&&<div style={{...box(0,0,364,108),opacity:text}}><ButtonFace text={label} logo={false}/></div>}
  {launch>0&&<div style={{...box(0,0,520,108),opacity:launch}}><ButtonFace launch logo={false}/></div>}
 </Surface>
 <Selector x={x+208+240*(1-pointer)} y={y+14+46*(1-pointer)+32*Math.sin(pointer*Math.PI)} alpha={tween(f,117,121)*(1-tween(f,132,135))} hit={click}/>
 </>
}
export const Relay=()=>{
 const time=useT(),f=time<107?time:Math.max(107,time-24),g=tween(f,8,15),p=tween(f,67,76);
 const fox=tween(f,114,116)*(1-tween(f,124,130));
 const tiger=tween(f,120,122)*(1-tween(f,133,140));
 const l=k(f,[114,116,119,121,124],[34,-5,3,0,0]);
 const t=k(f,[120,122,125,127,130],[26,-6,3,0,0]);
 return <AbsoluteFill>
 <AbsoluteFill style={{scale:1+.022*Math.sin(Math.PI*Math.min(1,Math.max(0,(time-107)/60)))**2,transformOrigin:'50% 44%'}}>
 <Sequence name="同框" durationInFrames={214}>
  <Video src={F('double.mp4')} muted style={{width:'100%',height:'100%'}}/>
 </Sequence>
 <Sequence name="定妆停拍 · 输入角色描述" from={214} durationInFrames={48}><Pic src="pose.webp"/></Sequence>
 <Sequence name="耳廓狐整头 · 东北虎五官" from={262} durationInFrames={130} premountFor={40}>
  <Video src={F('switch.mp4')} muted style={{width:'100%',height:'100%'}}/>
 </Sequence>
 <Sequence durationInFrames={168} name="大耳原声"><Audio src={F('ears.m4a')} trimBefore={72} volume={n=>.67*(1-tween(n/2,56,82))}/></Sequence>
 <Sequence from={72} durationInFrames={190} name="弯举原声"><Audio src={F('arms.m4a')} trimBefore={52} volume={n=>.82*tween(n/2,7,26)*(1-tween(n/2,90,95))}/></Sequence>
 <Focus x={440-230*g} y={62} w={466+457*g} h={476} a={tween(f,1,4)*(1-tween(f,23,29))}/>
 <Focus x={1210-80*p} y={608-41*p} w={187+137*p} h={362+65*p} a={tween(f,62,68)*(1-tween(f,84,90))} length={44} stroke={5}/>
 {fox>0&&<Focus x={61-l} y={56-l} w={656+2*l} h={547+2*l} length={52} stroke={5.5} a={fox}/>}
 {tiger>0&&<Focus x={1393-t} y={288-t} w={241+2*t} h={253+2*t} length={42} stroke={6} a={tiger}/>}
 </AbsoluteFill>
 <Pass time={time}/><Flash a={tween(f,169,172,0,.93)}/><Shutter at={190} vol={.42}/></AbsoluteFill>
}
// Apply the character design header, row margins and neutral states to source selection.
const videoIcon=<svg width="44" height="40" viewBox="0 0 44 40" aria-hidden="true"><rect x="2" y="4" rx="6" width="40" height="32" fill="none" stroke="currentColor" strokeWidth="2.8"/><path d="M18 12l12 8-12 8z" fill="currentColor"/></svg>;
export function Recast(){
 const f=useT(),i=tween(f,0,6),p=tween(f,2,9),touch=tween(f,10,14),drop=tween(f,12,17),exit=tween(f,34,42),tap=tween(f,27,31);
 const opened=f>=12,selected=f>=29;
 return <AbsoluteFill style={{backgroundColor:'#ccc6b9'}}>
 <Pic src="tiger.webp" style={{...box(0,0,1920,1080),scale:1.21-.065*i,transformOrigin:'100% 91%'}}/>
 <Surface style={{...box(64,264+32*(1-i)+40*exit,780,476),scale:.95+.05*i-.04*exit,opacity:i*(1-exit)}}>
  <div style={{...box(48,46,60,44),...eq}}><Smile size={60}/></div>
  <div style={{...box(132,0,168,136),...eq,fontSize:42,fontWeight:600}}>视频复刻</div>
  <div style={{...box(48,136,684,2),background:'rgba(255,255,255,.24)'}}/>
  {['参考视频','当前主演'].map((t,j)=><div key={t} style={{...box(48+376*j,170,308,36),...eq,justifyContent:'flex-start',fontSize:32}}>{t}</div>)}
  <div style={{...box(48,228,308,200),...eq,flexDirection:'column',gap:16,borderRadius:28,background:opened?'white':idleFill,color:opened?activeInk:subdued,fontSize:32,fontWeight:opened?600:500,scale:1-.04*Math.sin(touch*Math.PI)}}>{videoIcon}选择参考视频</div>
  <span style={{...box(356,228,68,200),...eq,fontSize:48,fontWeight:400}}>+</span>
  <div style={{...box(424,228,308,200),overflow:'hidden',borderRadius:28,opacity:p,scale:.8+.2*p}}>
   <Pic src="tiger.webp" style={{width:576,height:324,marginLeft:-268,marginTop:-50}}/>
  </div>
  <div style={{...box(48,446+28*(1-drop),308,160),borderRadius:36,boxShadow:chipShadow,background:chipFill,opacity:drop,fontSize:30}}>
   <div style={{...box(12,12,284,64),...eq,borderRadius:24,background:selected?'white':idleFill,color:selected?activeInk:subdued,fontWeight:selected?600:500,scale:1-.04*Math.sin(tap*Math.PI)}}>视频库</div>
   <div style={{...box(12,84,284,64),...eq,color:subdued}}>我的视频</div>
  </div>
 </Surface>
 <Selector x={k(f,[2,10,13,21,30],[460,372,372,364,364])} y={k(f,[2,10,13,21,30],[700,636,636,762,762])} alpha={tween(f,2,6)*(1-tween(f,30,34))} hit={Math.sin(touch*Math.PI)+Math.sin(tap*Math.PI)}/>
 <Flash a={tween(f,0,6,.9,0)}/>
 </AbsoluteFill>
}
