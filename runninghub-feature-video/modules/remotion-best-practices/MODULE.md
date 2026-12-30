---
name: remotion-best-practices
description: Router for all Remotion skills
version: 4.0.538
---

> RunningHub 适配说明　本模块采用原技能 4.0.538 制作方法。优先复制包内的样例工程到项目工作目录。安装与渲染遵循该工程的锁文件、项目说明与本次授权。例子里展示的 CLI 和组件依赖不随此文本自动安装。

## Preserve user changes

Users may make edits in the code outside of the conversation.

If you detect a surprising change made in the meanwhile, don't overwrite it, assume it was intentional or ask for confirmation.

## Creating a video

If the user asks to make, create, or build a new video or composition, load [Create a new Remotion video](./remotion-create/REFERENCE.md), whether or not a Remotion project already exists.

## New project setup

If no Remotion project currently exists, load [Create a new Remotion project](./remotion-create/REFERENCE.md)

## React Markup Best Practices

If you are writing Remotion React Markup, load [Remotion Markup Best Practices](./remotion-markup/REFERENCE.md)

## Multimedia

For achieving multimedia tasks in the browser, such as trimming, cropping videos, or getting metadata from them, load [Remotion Multimedia](./remotion-multimedia/REFERENCE.md)

## Improving Interactivity

By structuring the Remotion markup well, we can allow users to interactively change things in the Studio and write back to code. If relevant: [Interactivity Best Practices](./remotion-interactivity/REFERENCE.md)

## Open the preview

先按所选工程说明在本地预览。若交付明确要求成片，直接完成导出和复核。用户只要求讨论、给词或审查代码时不要启动预览。需要预览命令时看 [Studio](remotion-studio/REFERENCE.md)。

## Render the video

Only render if the user is very explicit in asking for it.  
E.g. "Render the video", "Export", "Give me the MP4".

The preview also has a more intuitive rendering interface, so consider using it instead of the command line for rendering.

```
npx remotion render
```

For more options, see [Rendering](./remotion-render/REFERENCE.md).

For advanced rendering beyond simple `npx remotion render`, see: [Rendering Best Practices](./remotion-render/REFERENCE.md)

## Captions

When working with Captions, load [Remotion Captions](./remotion-captions/REFERENCE.md).

## 离线查找

查阅[本地主题索引](remotion-markup/REFERENCE.md)与当前工程的类型定义。遇到版本差异看项目锁文件和编译结果，不擅自升级。
