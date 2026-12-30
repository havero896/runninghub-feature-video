# Remotion 动效复用手册｜《平行片场》

**下次先说哪个东西在动、从哪儿到哪儿、抵达时发生什么、哪些东西保持不动。** 把这四项写清楚，就能把大部分修改落到一个组件、几个坐标或一组时间点上。

这份手册专门讲动效实现。第 1 节可以直接发给 Codex，第 2–4 节给出设计和调参规则，第 5–6 节用于搭工程和检查改稿。最后附一套可取出的 TSX 拖放组件。即使换电脑、没有《平行片场》素材，正文和示例也能独立使用。

## 1　下次怎么说最省事

### 一句话开工

> 读取《Remotion 动效复用手册》，用我给的 [产品界面] 和 [输入、结果素材] 做一段 [时长和比例] 的功能动效。沿用白箭头、拖入确认、按钮按压和结果接续的交互规则，视觉以新产品为准。把素材、落点和时间做成参数，先给我看 [指定动作] 的局部预览。

### 直接复用本文件里的组件

> 从本手册附录提取第一个 tsx 代码块作为 DragToGenerate.tsx，第二个作为接入参考。先检查当前 Remotion 工程和依赖。在新镜头里把 [参考图] 从 [起点] 拖到 [目标槽]，松开出现对勾，再点 [按钮]，接 [真实结果]。按截图标注换算坐标。拖动用 [0.66] 秒，其他事件跟随。保留背景视频播放速度和原有 UI。只在界面缺少的地方叠加控件，避免重复绘制。

### 给一段参考视频时

> 看 [参考片时间段]。拆出起始、拿起、最快、落位、稳定五个时刻，记下主体位置、宽度、遮挡关系和用时。把这种运动用在 [我的产品 / 素材] 上，换成我的品牌与布局。先验证接缝和手感，再加反光、拖影和音效。保留 [已认可内容]。

### 日常改稿可以说得更短

| 想改的感觉 | 可以直接发的指令 | 应该改哪里 |
| --- | --- | --- |
| 拖得太机械 | 「起步轻，途中快，落点前减速。轨迹稍微带弧，箭头尖和卡片全程贴住。」 | 位移曲线和弧高，保留物体的相对位置 |
| 看不清操作 | 「镜头先到位再点。拖入后给我看清对勾，删掉后面鼠标空走。」 | 相机停稳帧、确认停留、空走路径 |
| 点击没感觉 | 「白箭头按下缩一点，按钮跟着压下再恢复，颜色别变，点击声对准压到底那帧。」 | 同一个按压进度和点击事件 |
| 切换太生硬 | 「A 还在动的时候让 B 进来，B 承接 A 的方向。窗口可以停，窗里的视频接着播。」 | 两窗轨迹、源片取帧、前后余量 |
| 同屏太乱 | 「左边先发生变化，右上晚约 0.2 秒再动，右下维持低强度播放。」 | 主动作的起点差，保留原有布局 |
| Logo 不抓人 | 「提取标志里最有辨识度的结构，让它完成入场和下一镜转场，字标稳定后再推进。」 | 标志路径、遮罩、光效峰值、读字停留 |
| 只动一处 | 「只改 [秒点] 的 [控件]。固定 [动作落点、其他窗口、音轨]，带前后各 1 秒给我看接缝。」 | 限定时间段、图层与不能变化的事件 |

## 2　先把动作做成可替换的零件

《平行片场》里，开场、时间线、人物卡、海面参考、重打光都用到了鼠标。V24 到 V26 连续换了三次样式。最后一次直接改共用的 `mouse()`，所有拖动镜头一起更新。**同一个控件出现第二次时，就值得把画法和状态抽出来。**

| 可复用零件 | 跟着组件一起带走的规则 | 每个新项目再填的参数 |
| --- | --- | --- |
| 鼠标 | 白色箭头、细黑边，按压和拖动改变大小，尖端是固定锚点 | 尺寸、点击位置、出现与退出时刻 |
| 拖入与确认 | 取起、跟随、吸附、撤掉虚线、对勾、允许提交 | 缩略图、起点、目标槽、拖动用时 |
| 按钮和输入框 | 悬停提亮、按下回缩、松开恢复。逐字出现时基线固定 | 真实图标、文案、控件范围、状态色 |
| 双窗与多窗 | 玻璃在视频下，细边在上，遮罩与窗口共用圆角。按主次错开动作 | 窗口矩形、间距、层级、每段素材的起点 |
| 前后对比 | 两侧取同一时刻或对应姿态，裁切统一，对比线只控制可见面积 | 输入、输出、对齐点、分界轨迹 |
| 结果变卡片 | 全屏结果直接缩成中心卡，侧卡分批进入，窗口里的内容继续播放 | 卡片数量、次序、画面来源、终点布局 |
| 品牌动效 | 入场、识别、转出分开设计。让标志的一部分承担场景切换 | 正式矢量路径、字标、颜色和品牌独有动作 |

### 一次拖放的动作表

下面是附录组件的**建议起点**，可按素材更改。举例用 60 fps，从镜头局部第 0 帧开始。每秒帧数改变时由程序换算。

| 事件 | 默认帧 | 屏幕状态 |
| --- | ---: | --- |
| 拿起 `grab` | 7 | 光标尖端停在素材上，开始轻压 |
| 拖动 `move` | 14 | 鼠标和素材共用轨迹，先加速再减速 |
| 落位 `drop` | 54 | 素材准确到槽位，虚线消失，对勾出现，按钮可用 |
| 移开 `leave` | 65 | 素材留在原处，鼠标单独走向按钮 |
| 到达 `aim` | 86 | 尖端落在按钮内部，避开主要文字 |
| 按到底 `click` | 92 | 箭头约 88%，按钮约 95%，可将点击声对齐这里 |
| 松开 `up` | 100 | 按钮恢复，鼠标淡出 |
| 切结果 `result` | 109 | 切入真实结果，可在这里接下一段揭示动效 |

**省工的关键是只记一次落位。** 附录把后续事件写成相对 `drop` 的偏移。把 `travel` 从 0.66 改成 0.85 秒，60 fps 下落位从 F54 变到 F65，结果从 F109 变到 F120。若结果要踩固定鼓点，就把整段操作起点前移 11 帧，检查前一镜是否还有空间。总时长固定时不要挤掉结果镜头。

## 3　把“顺”和“有冲击力”拆成可调参数

### 先调速度，再调特效

| 动作 | 建议从这里试 | 调整判断 |
| --- | --- | --- |
| 按压与回弹 | 压下约 0.08–0.12 秒，恢复约 0.10–0.16 秒 | 按得太深像按钮跳动。先减幅度，保留节奏 |
| 拖入参考 | 首次约 0.5–0.8 秒，曲线两头慢、中间快 | 第二次重复可以加快。必须看清素材从哪到哪 |
| 确认停留 | 约 0.15–0.25 秒 | 若出现需要阅读的文字，按实际字数加时间 |
| 小窗接力 | 下一窗提前约 0.15–0.35 秒进入 | 前一窗的重点动作仍应完整，避免两张脸叠化 |
| 多屏错开 | 先试 0.18–0.30 秒 | 逐个看清主次。例如 V18 汽车起火后 13 帧才转光球 |
| 快速品牌入场 | 先大幅移动，再快速收速，清楚读到字标后转出 | 先看无光效版。若看不清标志，先加稳定时间 |

以上区间是新项目的试调值。《平行片场》的 1080p60、荧光黄绿、胶片和八张卡片都属于该片的具体选择。

### 常用的四种运动怎么做

**① 拖动。** 用一个从 0 到 1 的进度 `t` 同时控制卡片与鼠标。直线插值得到 x、y，再让 y 减去 `4 × 弧高 × t × (1−t)`。这样两端不偏，中段抬起。拖动距离很短时可以去掉弧线。按压只缩放箭头，缩放中心放在箭头尖。

**② 镜头推进。** 先在原始界面上标出目标矩形，再让相机对准它。界面、标注和点击点放在同一个变换容器里。想让鼠标保持屏幕上的大小，就单独变换尖端坐标，或抵消父级缩放。到达操作区后停一下，输入、落位和读结果时让构图稳定。

**③ 多窗接力。** 用同一组 `x、y、宽、高、圆角` 驱动托板、裁切和描边。两窗排齐时统一底边，容器缩小后仍保留完整主体。做斜卡片时可以倾斜遮罩，再对内容反向校正并略留裁切余量，避免把人物也拉斜。

**④ 强转场。** 先找到两段素材之间的共同动作。《平行片场》女团用同一舞步接前后素材，中心色块从大到小扩散，格子用固定种子产生顺序，取原画面颜色。片头从胶片齿孔拉出光迹，再从标志镂空处推入工作台。换产品时保留动作关系，重新找新品牌的形状。快速运动需要拖影时，只在那几帧做多次子帧采样，读字和点击段保持清晰。

## 4　最容易省掉返工的三个约定

### A. 把截图变成坐标，不靠肉眼反复挪

统一用矩形中心点，左上角是 `[0, 0]`，右下角是 `[1, 1]`。在 1920 × 1080 截图上，槽位中心是 (1344, 432)，传给组件的 `slot` 就是 `[1344/1920, 432/1080]`，即 `[0.70, 0.40]`。

若截图只显示在画面的一部分，先算 **实际显示坐标 = 显示区域左上角 + 截图内坐标 × 缩放倍数**，再除以合成宽高。裁切时把裁掉的距离也算进偏移。也可以让控件和截图共用一个等尺寸父容器，整体做相机变换。换竖版先重排控件，再调轨迹。

### B. 分开控制三种时间

| 时间 | 管什么 | 修改原则 |
| --- | --- | --- |
| 成片时间 | 总时长、音乐重音、镜头接点 | 用成片帧号标记，跨场景对齐靠它 |
| 镜头局部时间 | 鼠标、弹窗、文字、运动曲线 | 在普通 `Sequence` 内从 0 开始。移动整段时，内部动作一起移动 |
| 素材时间 | 视频播放到哪个姿态、从哪里接上 | 保留原速度和入点。调窗口轨迹时，单独检查内容是否仍在播放 |

例如，60 fps 成片第 300 帧开始拖放段，局部第 54 帧落位，成片落位就在 F354。若一条 24 fps 素材从源帧 120 同时起播，正常速度下此时取 `120 + floor(54 × 24 / 60) = 141`。这个公式针对恒定帧率、无变速的逐帧素材。素材若为可变帧率，应按时间戳取图或先统一帧率。

**排查卡顿时，分别盯住窗框和内容。** V27 的猫卡已经在缩小，卡内仍出现同一姿态。V28 在 21.40 秒提前拉远，到 21.917 秒猫叫时，猫卡还约 625 像素宽，旁边七个窗口也在播放。新项目先给主素材多留 1–2 秒连续动作，尤其要检查最后一个可用镜头何时切机位。低帧率素材放进高帧率合成时，相邻输出帧偶有相同画面是正常现象。

### C. 只让一个变量负责一件事

- 需要改换装速度，就改遮罩进度。人物与参考结果继续取同一姿态。
- 需要把卡片缩小，就改窗口矩形。视频在窗口里按自己的时间播放。
- 要挪动按钮，就改一个矩形。鼠标落点从矩形计算，光效、按压、声音绑定同一个事件。
- 要换品牌，就替换一份字标、图形、颜色和字体配置。保留已调好的交互组件，重新设计专属的片标动作。

## 5　交给 Codex 的工程约定

新项目可以按下面的结构组织。已有工程先沿用现有入口，按需抽取组件。

```text
public/brand/               正式字标、矢量图形、图标
public/cases/A01/           同一组输入、参考、结果和原声
src/motion/                 时间换算、事件、轨迹和缓动
src/components/             鼠标、按钮、卡片、对比线
src/scenes/                 按镜头组合组件，填写位置和素材
src/Root.tsx                合成尺寸、帧率、时长和镜头顺序
checks/                     关键帧、短试看和验证记录
```

1. **按改稿单位拆组件。** 同时移动的内容放在同一段里，能独立换时间的内容分开。卡片内部管裁切和材质，外层决定素材、声音与在场时间。
2. **按帧求值。** 用 `useCurrentFrame()` 驱动，秒数用 `useVideoConfig().fps` 换算。插值两端限制范围，随机效果固定种子。禁止依赖上一次渲染的位置、系统时钟、CSS 自动播放动画或定时器来推进动效。随意跳帧和顺播到同一帧，状态应一致。
3. **按复杂度选择绘制方式。** 常规 UI、文字、按钮优先用 React 与 SVG。大量像素格子、复杂路径裁切和多次曝光再考虑 Canvas。已有 Canvas 工程可以保留 `plan(frame)` 收集资源、`draw(frame)` 统一绘制的结构。等该帧资源齐全后再绘制，旧帧迟到的异步结果要丢弃。
4. **先做便宜的检查。** 调轨迹时用占位内容或小尺寸预览。锁定时序后，按输出尺寸检查细边、文字、蒙版接缝和鼠标。缓存重复素材，按改动范围刷新。换源文件、相机或公共组件时，所有引用镜头都要更新。
5. **保留一份版本说明。** 写清入口、依赖、必需素材、预览声音和导出声音来自哪里。需要局部替换时同时检查渲染区间、编码区间和音轨起点。只改混音时可直接复用已确认的视频流。

## 6　每次改稿的最小检查

- [ ] **看事件前后各一帧。** 落位前有虚线，落位后只剩一张图和确认反馈。鼠标没有跳点，按钮没有提前触发。
- [ ] **对比五个时刻。** 起始、拿起、途中、落位、点击。相机缩放后箭头仍点在控件内，按压时尖端不漂。
- [ ] **连看接缝前后各一秒。** 先静音看运动，再带声检查落点。注意相机停稳的那几帧和窗口里的视频是否连续。
- [ ] **检查所有共用位置。** 全局改鼠标要覆盖开场、拖动、滑块和按钮。只改一个按钮时，其他场景的生成图标应保持原样。
- [ ] **改后跳帧复查。** 先看末帧，再回到中段，和正常播放到中段的状态对照。只有局部变更时，核对相邻镜头与未改音轨。

### 原工程速查

本包把关键代码与对照图放在 v28 文件夹。下面的主绘制逻辑保留原片素材编号，供查阅和摘取。原片逐帧图库与片尾视频源不在本包内。下方附录和本包的三种示例镜头都可以独立使用。

| 要找的动作 | 包内入口 | 看哪部分 |
| --- | --- | --- |
| 共用鼠标、落位、三屏、像素替换 | [V28 主绘制逻辑](v28/spot.js) · 下方鼠标示例 | `mouse`、`popup`、`generate`、`sendButton`、`gallery`、`prism` |
| 改节奏、取素材 | [本包入口](../index.tsx) · [时间映射](v28/timing.json) | `plan` 与 `draw` 的协作，`cue` 只对指定动作重新映射时间 |
| 双窗接力 | [GlassPair 组件](v28/GlassPair.tsx) · [窗口轨迹](v28/glass.js) | `previous` 与 `next` 两层。原例使用 1920 × 1080 坐标，24 fps 动作单位 |
| 品牌片头 | [片头代码](v28/launch.js) · [片头采样](v28/intro.jpg) | `tracks` 光迹、`film` 胶片、`lettering` 字标 |
| 动态卡片片尾 | [片尾代码](v28/outro.js) · [片尾采样](v28/outro.jpg) | `cameraAt` 管镜头，`cardAt` 管窗口，`liveFrames` 管视频 |
| 导出依赖、完整制作流程 | [工程说明](../STUDIO.md) · [上一份功能视频制作手册](../../library/02-parallel.md) | V28 的局部组装依赖多个旧版本。抽取所需动效后，在新工程单独接入 |

---

## 附录　能直接取出的拖放组件

**用途**　适用于一张参考图拖入一个空槽，确认后点击生成。第一段是组件，第二段是接入示例。默认画面为深底、16∶9 缩略图、白箭头和浅色强调按钮。保持按钮文案简短，深色主题可直接换强调色。已有真实界面时，先处理截图上会重复出现的按钮、槽位或鼠标。

**包内代码**　[拖放组件](DragToGenerate.tsx)、[原始接入示例](Demo.tsx)、[参数化入口](../index.tsx)。图片和结果段来自本片素材，属于视觉教学示意，不据此认定同一任务的输入输出。

**怎么套用**　把两段分别存为同目录的 `DragToGenerate.tsx` 和 `Demo.tsx`，将参考图放进 `public/demo/ref.jpg`。在现有 Remotion 镜头里引入 `Demo`，传入 `result` 作为实际结果画面，例如 `<Demo result={<ResultShot />} />`，其中 `ResultShot` 由新项目提供。场景长度至少覆盖 `c.result` 加上结果展示时长。组件本身不发送生成请求，也不包含音乐、音效和产品素材。

| 要改什么 | 参数 | 说明 |
| --- | --- | --- |
| 参考图 | `file` | 相对 `public/` 的路径 |
| 拖动起点、落点、按钮中心 | `from`、`slot`、`button` | 都是 0–1 的中心点坐标。按钮点击位置自动偏右，给文字留空间 |
| 拖动时长 | `travel` | 在 `Demo` 里只改一次，单位为秒 |
| 强调色与文案 | `accent`、`label` | 只改变该组件的确认色、按钮色和文字，鼠标保持白色 |
| 结果或声音位置 | `dragCues(fps, travel)` | 引用 `drop`、`click`、`result`，避免在别处再抄一遍帧号 |

### DragToGenerate.tsx

```tsx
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
```

### Demo.tsx

```tsx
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
```

**示例验证范围**　使用本项目的 React 19.3.1、Remotion 4.0.549 和 esbuild 打包两段代码。对 24、30、60 fps，0.40、0.66、0.85 秒拖动，以及 1920 × 1080、1280 × 720、1080 × 1920 三种尺寸做了逐帧状态测试。测试覆盖落位、鼠标跟随、按压与反向跳帧。示例为新写的通用组件，接入具体产品后仍要用实际素材检查视觉和构图。
