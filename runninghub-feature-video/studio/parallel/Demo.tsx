import React from 'react'
import {AbsoluteFill, Sequence, useVideoConfig} from 'remotion'
import {DragToGenerate, dragCues} from './DragToGenerate'

export function Demo({result}: {result: React.ReactNode}) {
  const {fps} = useVideoConfig()
  const travel = 0.66
  const c = dragCues(fps, travel)
  return <AbsoluteFill style={{backgroundColor: '#16171a'}}>
    <Sequence name="参考图拖入与生成" durationInFrames={c.result}>
      <DragToGenerate file="demo/ref.jpg" travel={travel}
        from={[0.25, 0.42]} slot={[0.70, 0.42]} button={[0.70, 0.67]}/>
    </Sequence>
    <Sequence name="展示真实结果" from={c.result}>{result}</Sequence>
  </AbsoluteFill>
}
