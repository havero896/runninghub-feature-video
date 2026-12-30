# 从作品出发试一镜

以下只适合对已有作品、实录或回片做比较与预演。缺少人物、环境或新表演时按 [生成单](../../references/14-generation.md) 补足。不要用标题板、截图轮播或示例素材补广告时长。

适合需要解释「同一次动作怎样换了主体」或「静态形象怎样变成循环回应」的镜头。已经有时间线或网页操作时，按 [界面取样](../feature/GUIDE.md) 与 [现有组件](../STUDIO.md) 处理。剪一条长片时把试镜当其中一段。题材、时长、画面风格和镜头结构都可以改，别让每个应用共用一种开头。

## 先看原件

先读 [制作工具说明](../../lab/RUNBOOK.md)，用 workflow.py init 加 --studio 建副本，在副本 studio 安装依赖。用 shot_check.py 找真正能接上的动作。示例均为占位路径，脚本不带任何默认用户项目。素材放副本 public 的子目录。本页 JSON 保存在项目副本中，例如 studio 同级的 take01.json。输入来源与授权、独立生成和同任务结果分别记录。画面右上角 tag 写真实身份，如「概念预演」「历史素材演示」「操作示意」。即使写实测也要有相应原件支持。

## 动作接力与同拍对照

用于两条 16:9 视频和一张替换参考。开头只接一次动作，随后观众看到原片与参考并列，参考的位置让给结果，两条片同步播放，再让结果扩大。参考只是一张图片，用近景或完整角色图均可。只有两个成片没有真实参考时去掉参考段或只用 [镜头检查](../../scripts/shot_check.py)，不要伪造输入。

~~~json
{
  "mode":"match","fps":24,"app":"应用名","accent":"#CCFF00","tag":"效果预演",
  "heading":"同一个动作，换位主角","sourceLabel":"参考视频","referenceLabel":"替换素材","resultLabel":"替换效果",
  "a":"input/a.mp4","b":"input/b.mp4","reference":"input/ref.jpg",
  "intro":32,"cut":14,"action":36,"from":0,"lead":36,"duet":40,"finish":23,"offset":0
}
~~~

- 时序都是**按输出帧率换算的帧数**。intro 是开头截取点，cut 是开场内的切换位置，action 是整个开场时长。原片从 intro 播到 intro + cut 前一帧，结果从 intro + cut + offset 接棒。切点在同一动作的相同位置，尽量不要两次回放碰撞声。
- 回看原片从 from 开始，lead 帧留给参考图，duet 帧对照动作，finish 帧欣赏全屏结果。offset 是结果相对原片的时间偏移帧，正数表示从结果片中稍后的位置取画面，静态参考不变。接触点附近两片漂移不同，先重剪对齐再试。
- 适配自己的素材时检查真实控件名字和身份来源。标签是画面说明。若需要实页点击，另取本次操作。横竖比不同时先重新构图，别直接截掉参考主体。

## 单张图片和一条完整循环

用于 3:4 竖屏预演。先给一个情境，观众看清输入图、动作描述和配文，再把方形作品放大播放。配文出现时按指定动作加强一次。输入图片与动图要能对照。只有独立素材时，注明创意预演。作品自带配文时，在工程里撤掉重复文字。

~~~json
{
  "mode":"loop","fps":24,"app":"应用名","accent":"#FFDC57","tag":"创意预演",
  "heading":"收到消息了吗？","motion":"小狗叼着信封靠近，再退回原位","caption":"收到！",
  "photo":"input/photo.jpg","movie":"input/cycle.mp4",
  "lead":54,"cycle":36,"cycles":2,"peak":11
}
~~~

movie 使用一轮正方形视频。原始 GIF 先用 shot_check.py 核对一轮时长和接缝，再按原速将一轮转成视频。透明画面按投放背景合成，在副本中改，保留原文件。lead 是输入停留帧，cycle 为一轮帧数，cycles 为轮数，peak 是相对于一轮的动作重音帧。总长为 lead 加 cycle 乘 cycles。默认 1080 × 1440。动图本身与竖屏广告分开交付。用旧视频预演的动作不能当成新应用的实测输出。

## 在 studio 副本执行

~~~sh
npm run prepare:promo -- ../take01.json
npm run still:promo -- out/key01.png --frame=12
npm run render:promo -- out/preview01.mp4 --scale=0.5
npm run render:promo -- out/promo01.mp4
~~~

本机已有 Chrome 时可以在 still 或 render 命令末尾追加 --browser-executable="实际可执行文件路径"。先看预检给出的帧、对照原件并回看常速。需要调整先将生成的 promo/shot.json 另存成版本文件，然后传新版配置重跑。源文件见 [预检](prepare.cjs) 和 [动效](index.jsx)。默认静音，锁画后再 [对画混音](../../references/04-finish.md)。
