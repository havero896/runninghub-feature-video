import React from 'react'
import {CanvasImage, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion'

type Point = readonly [number, number]
type Props = {
  file: string
  from?: Point
  slot?: Point
  button?: Point
  travel?: number
  accent?: string
  label?: string
}

// 所有时间都相对当前镜头。更改拖动时长，后面的事件一起移动。
export function dragCues(fps: number, travel = 0.66) {
  if (!Number.isFinite(travel) || travel <= 0) throw Error('travel 必须为正数')
  const at = (seconds: number) => Math.round(seconds * fps)
  const move = at(0.24)
  const drop = move + Math.max(1, at(travel))
  return {grab: at(0.12), move, drop, leave: drop + at(0.18),
    aim: drop + at(0.54), click: drop + at(0.64),
    up: drop + at(0.76), result: drop + at(0.92)}
}

export function dragPose(f: number, fps: number, from: Point, slot: Point,
  hit: Point, travel = 0.66) {
  const c = dragCues(fps, travel)
  const ease = (a: number, b: number) => interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    easing: Easing.bezier(0.42, 0, 0.24, 1),
  })
  const mix = (a: number, b: number, t: number) => a + (b - a) * t
  const t = ease(c.move, c.drop)
  const arc = Math.min(0.05, Math.min(from[1], slot[1]) * 0.25)
  const x = mix(from[0], slot[0], t)
  const y = mix(from[1], slot[1], t) - arc * 4 * t * (1 - t)
  const go = ease(c.leave, c.aim)
  const press = ease(c.aim, c.click) * (1 - ease(c.click, c.up))
  const grip = ease(c.grab, c.move) * (1 - ease(c.drop, c.leave))
  return {x, y, tipX: mix(x, hit[0], go), tipY: mix(y, hit[1], go),
    landed: f >= c.drop, press, cursorScale: 1 - 0.08 * grip - 0.12 * press,
    cursorOpacity: 1 - ease(c.up, c.result)}
}

export function DragToGenerate({file, from = [0.25, 0.42], slot = [0.7, 0.42],
  button = [0.7, 0.67], travel, accent = '#e5fc52', label = '生成'}: Props) {
  const f = useCurrentFrame()
  const {width, height, fps} = useVideoConfig()
  const k = Math.min(width, height) / 1080
  const w = Math.round(288 * k), h = Math.round(162 * k)
  // 点击按钮右半边，给中间的文字留空间。
  const hit: Point = [button[0] + 0.31*w/width, button[1] + 8*k/height]
  const p = dragPose(f, fps, from, slot, hit, travel)
  const rect = (x: number, y: number, rw: number, rh: number): React.CSSProperties => ({
    position: 'absolute', left: x * width - rw / 2, top: y * height - rh / 2,
    width: rw, height: rh, boxSizing: 'border-box', borderRadius: 18 * k,
  })
  return <>
    {!p.landed && <div style={{...rect(slot[0], slot[1], w, h),
      border: `${2 * k}px dashed #ffffff80`, backgroundColor: '#ffffff0b'}}/>}
    <div style={{...rect(p.x, p.y, w, h), overflow: 'hidden',
      boxShadow: `0 ${8*k}px ${24*k}px #0005`}}>
      <CanvasImage src={staticFile(file)} width={w} height={h} fit="cover"/>
      {p.landed && <svg viewBox="0 0 32 32" width={32*k} height={32*k}
        style={{position: 'absolute', right: 9*k, top: 9*k}}>
        <circle cx="16" cy="16" r="16" fill={accent}/>
        <path d="M8 16l5 5 11-11" stroke="#151515" strokeWidth="3" fill="none"/>
      </svg>}
    </div>
    <div style={{...rect(button[0], button[1], w, 74*k), display: 'grid',
      placeItems: 'center', fontSize: 30*k, fontWeight: 600, whiteSpace: 'nowrap',
      backgroundColor: p.landed ? accent : '#3b3c40', color: p.landed ? '#171717' : '#aaa',
      scale: String(1 - 0.05 * p.press)}}>{label}</div>
    <svg width={38*k} height={50*k} viewBox="0 0 38 50" style={{position: 'absolute',
      left: p.tipX * width, top: p.tipY * height, overflow: 'visible',
      transformOrigin: '0 0', scale: String(p.cursorScale), opacity: p.cursorOpacity}}>
      <path d="M0 0L2 41L12 31L21 49L28 45L19 27L36 27Z"
        fill="white" stroke="black" strokeWidth="2.6" strokeLinejoin="round"/>
    </svg>
  </>
}
