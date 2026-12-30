---
name: remotion-create
description: Create a new Remotion video
version: 4.0.538
---

These are instructions for making a new Remotion project and composition.  
If this is not the next task, see [Remotion Best Practices](../MODULE.md)

## 从内置工程开始

有工程时直接沿用原结构。新建时按 [模块目录](../../CATALOG.md) 找到主技能下的 studio，先复制其可运行示例到独立工作目录，再按说明安装锁定的依赖版本。不要清空当前目录、覆盖工程或全局升级依赖。

## Preview

When requested, preview the target composition in [Studio](../remotion-studio/REFERENCE.md) or render a still with the project CLI.

## Designing a video

Keep the scaffold and add React Markup.
Follow [Remotion React Markup Best Practices](../remotion-markup/REFERENCE.md) and [Video Layout Rules](video-layout.md) for video-first layout and text sizing guidance.

Before writing the root that registers `<Composition>` or `<Still>` elements,
follow [Compositions and stills](../remotion-markup/compositions.md).

## Is this a timeline of clips?

If the video arranges multiple video or audio clips on a timeline, follow
[Video editing](../remotion-markup/video-editing.md) before writing the
timeline. Give every clip that should be edited independently its own authored
JSX node.

## Is this a multi-scene video?

If this is a video with multiple subsequent scenes, follow guidance at [Multi-scene videos](../remotion-markup/multi-scene-video.md).

## Interactivity Best Practices

By structuring the React Markup following [Remotion Interactivity Best Practices](../remotion-interactivity/REFERENCE.md), you allow the user to make edits in the Studio which write back to code.

## TailwindCSS

If Tailwind is requested, see [tailwind.md](tailwind.md) for using TailwindCSS in Remotion.

## Follow-up

The video creation process has finished.
For follow-up prompts, use [Remotion Best Practices](../MODULE.md)
