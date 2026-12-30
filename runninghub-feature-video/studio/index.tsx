// 只注册培训用镜头。当前项目采用的产品录屏、功能事实和界面文案需另行核实。
import React from 'react'
import {AbsoluteFill, Composition, Img, OffthreadVideo, Sequence, registerRoot, staticFile, useVideoConfig} from 'remotion'
import {Prompt, durationOf} from './transformer/remotion/Prompt.jsx'
import {names} from './transformer/remotion/Stage.jsx'
import {DragToGenerate, dragCues} from './parallel/DragToGenerate'
import {GlassPair} from './parallel/v28/GlassPair'

const fill = {width: '100%', height: '100%', objectFit: 'cover' as const}
const Media = ({file}: {file: string}) => {
  if (!file || /(^\/|:|(^|\/)\.\.(?:\/|$)|\\)/.test(file)) throw Error('请使用 public 以内的相对路径')
  if (/\.(mp4|mov|webm|m4v)$/i.test(file)) return <OffthreadVideo src={staticFile(file)} muted style={fill}/>
  return <Img src={staticFile(file)} style={fill}/>
}

type GlassProps = {
  background?: string; image?: string; nextImage?: string; preset?: string; text?: string
  nextText?: string; x?: number; bottom?: number; scale?: number; showT?: boolean
  blur?: number; density?: number; saturation?: number; frames?: number
}
function GlassDemo({background='demo.jpg', image, nextImage, ...settings}:GlassProps){
  return <AbsoluteFill style={{overflow:'hidden'}}>
    {background && <Media file={background}/>}
    <Prompt {...settings} image={image ? staticFile(image) : undefined}
      nextImage={nextImage ? staticFile(nextImage) : undefined} />
  </AbsoluteFill>
}
type DragProps = React.ComponentProps<typeof DragToGenerate> & {
  result: string; background?: string; resultSeconds: number
}
function DragDemo({result, background, resultSeconds, ...controls}:DragProps){
  const {fps}=useVideoConfig()
  const cues=dragCues(fps,controls.travel)
  return <AbsoluteFill style={{background:'#16171a', fontFamily:'"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'}}>
    <Sequence name="参考图拖入与生成" durationInFrames={cues.result}>
      {background && <Media file={background}/>}
      <DragToGenerate {...controls}/>
    </Sequence>
    <Sequence name="结果" from={cues.result}>
      <Media file={result}/>
    </Sequence>
  </AbsoluteFill>
}
function PairDemo({previous, next}:{previous:string; next:string}){
  return <GlassPair previous={<Media file={previous}/>} next={<Media file={next}/>}/>
}
const Root = () => <>
  <Composition id="GlassDemo" component={GlassDemo} width={1920} height={1080} fps={48}
    defaultProps={{preset:'drag', background:'demo.jpg'} as GlassProps}
    durationInFrames={131} calculateMetadata={({props}) => {
      const id=props.preset ?? 'drag'
      if(!names.includes(id)) throw Error('预设名应为 '+names.join(', '))
      const frames=props.frames ?? durationOf(id,48)
      if(!Number.isInteger(frames)||frames<2) throw Error('frames 至少为 2，填写整数')
      return {durationInFrames:frames}
    }}/>
  <Composition id="DragDemo" component={DragDemo} width={1920} height={1080} fps={30}
    defaultProps={{file:'demo/ref.jpg',result:'demo/vinyl.mp4',travel:0.66,resultSeconds:1.4} as DragProps}
    durationInFrames={97} calculateMetadata={({props}) => {
      if (!Number.isFinite(props.resultSeconds) || props.resultSeconds<=0) throw Error('请为结果预留正数秒')
      return {durationInFrames:dragCues(30,props.travel).result+Math.max(1,Math.round(30*props.resultSeconds))}
    }}/>
  <Composition id="PairDemo" component={PairDemo} width={1920} height={1080} fps={30}
    defaultProps={{previous:'demo/night.mp4',next:'demo/vinyl.mp4'}} durationInFrames={75}/>
</>
registerRoot(Root)
