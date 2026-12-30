# 给操作和结果安排音效

本模块用随项目提供且已确认使用范围的本地声音。缺音源时先出对画表，确认落点后再按本次选择的工具制作。

- 拖拽开始时让轻移动声出现。靠近目标槽尽量变轻，落槽给一个短吸附声。
- 按钮接触瞬间小幅按下，短点击跟接触帧。切换至结果时再给更有分量的重音。二者足够近时合并，避免听成两次点击。
- 让音效和控件从同一事件表读帧数。全局时间需减去当前嵌套序列的起点。把声音的准备段、起音和尾部静音都算进去。
- 手机小音量回听，确认重音未盖过人声。先调整层次和峰值位置，再考虑整体增益。

以下例子假设当前工程已安装版本兼容的 `@remotion/media`，并将自己的吸附声放在 `public/sfx/drop.wav`。示例不含音源。

```tsx
import React from "react";
import { Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";

export function DropSound({ contactSeconds, leadSeconds = 0 }: {
  contactSeconds: number;
  leadSeconds?: number;
}) {
  const { fps } = useVideoConfig();
  const startAt = Math.round((contactSeconds - leadSeconds) * fps);
  return (
    <Sequence from={startAt} layout="none">
      <Audio src={staticFile("sfx/drop.wav")} volume={0.6} />
    </Sequence>
  );
}
```

`contactSeconds` 表示本段落槽的时刻，`leadSeconds` 表示音效从起点到实际接触声的时间。素材未起音前有较长静音时先裁掉静音。更多见 [音频时间与音量](audio.md)。
