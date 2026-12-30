import React from 'react';
import {Sequence} from 'remotion';
import {Opening} from './Opening';
import {Audio} from '@remotion/media';
import {Body,Sig,F} from './design';
import {Identity} from './Identity';
import {Files,Hair} from './hair';
import {Relay,Recast} from './relay';
import {Gallery,Works,Backstage,Print} from './posts';
// Keep the 48 fps master and the original ThreeShutters composition ID.
// The film plates remain at 24 fps, with camera moves and UI evaluated at 48.
export const Film=()=> <Body>
 <Sequence name="01 · 高清三拍" durationInFrames={192}><Opening/></Sequence>
 <Sequence name="02 · 联名署名" from={130} durationInFrames={62}><Sig/></Sequence>
 <Sequence name="03a · 举牌档案" from={264} durationInFrames={82} premountFor={24}><Files/></Sequence>
 <Sequence name="03b · 0007 举牌入画与角色设计" from={346} durationInFrames={242} premountFor={52}><Hair/></Sequence>
 <Sequence name="04 · 笑脸字标" from={172} durationInFrames={102}><Identity/></Sequence>
 <Sequence name="05 · 招风耳、粗上臂与双人瞬变" from={588} durationInFrames={392} premountFor={60}><Relay/></Sequence>
 <Sequence name="06 · 视频复刻入口" from={980} durationInFrames={84}><Recast/></Sequence>
 <Sequence name="07 · 达人作品空间" from={1048} durationInFrames={176} premountFor={58}><Gallery/></Sequence>
 <Sequence name="08 · 三屏与联名合照" from={1224} durationInFrames={504} premountFor={64}><Works/></Sequence>
 <Sequence name="09 · 拍摄现场" from={1692} durationInFrames={276} premountFor={48}><Backstage/></Sequence>
 <Sequence name="合照显影与退场" from={1608} durationInFrames={144}><Print/></Sequence>
 <Sequence name="拟音 · 相纸和片场底噪" from={1692} durationInFrames={62} premountFor={36}>
   <Audio src={F('print.wav')}/>
 </Sequence>
 <Sequence name="拟音 · 弹动和空间" from={144} durationInFrames={1152} premountFor={48}>
   <Audio src={F('foley.m4a')} volume={.88}/>
 </Sequence>
</Body>
