# 功能片动效工程

这套工程用于后期，按 [真实产品 UI](../references/11-ui.md) 和 [镜头动作](../references/12-motion.md) 选择组件。需要原始故事、人物或场景时先回 [模型生成](../references/14-generation.md)。练习片演示技术，只在用户要复现时原样运行。

先看要演示的创作结果。新旧主体动作或动图回放用 [同步和循环](promo/GUIDE.md)，真实界面用 [取样入口](feature/GUIDE.md)，其他镜头用本次素材单独设计。有相同动作问题再选择下列组件。下面的三个片段来自本工程实际渲染，均为静音预览。看完把喜欢的动作、新片底片、参考图和真实界面文案一起交给 Codex。

| 想表达什么 | 打开看 | 可直接复用 |
| --- | --- | --- |
| 拖入参考图后，框收成窄条给演员让位 | [换装卡片](preview/GlassDemo.mp4) | [离线试样](transformer/对话框试样.html)、[图层与逐帧参数](transformer/Transformer_UI动效制作手册.md)、[七个动作](transformer/remotion/Stage.jsx) |
| 让人看懂来自哪里的图片被放到了哪里 | [拖图、落位、提交、出结果](preview/DragDemo.mp4) | [拖放组件](parallel/DragToGenerate.tsx)、[接入示例](parallel/Demo.tsx)、[时间与镜头规则](parallel/Remotion动效复用手册_平行片场.md) |
| 两个视频先后占满画面，中间短暂并排播放 | [双窗接力](preview/PairDemo.mp4) | [双窗组件](parallel/v28/GlassPair.tsx)、[运动轨迹](parallel/v28/glass.js) |

试样里的服装、舞蹈、场景和界面是历史镜头的教学素材。预览没有调用任何生成模型。要拿新片说明产品效果，请换入同一次真实任务的输入、录屏和结果。先核对真实选项及可改范围，再看是否需要精简操作过程。

## 一句话交给 Codex

> 请先把整个 studio 复制到我的新项目，保留原模板。根据我给的真实操作录屏和底片，在这三种组件里选一种。把参考图、底片和结果分别放到副本的 public/new 目录。参照 examples 写一份新的 JSON，先出一张能看到关键动作的静帧，再渲染一镜给我。保留原画面速度。标明哪一帧落槽、哪一帧点击、哪一帧看到结果。不要运行付费生成或改动原片。

只有截图时，先用桌面浏览器打开离线试样。选预设，点「换底图」，再替换参考图和框内文字。拖动时间条看手、脸和文字是否打架。点「复制 Remotion 参数」或展开 JSON 手动复制。试样仅在本地读取图片，导出参数不包含图片文件，刷新前保存设置。剪映、AE 或 Figma 用户可直接取用 [透明 PNG](transformer/glass/png-2x/)、[分层 SVG](transformer/glass/svg/)、[遮罩](transformer/glass/masks-2x/) 和 [小 T 图形](transformer/little-t/)。

## 首次运行

将本目录完整复制到可写的新工程，以下命令都在副本中执行。不要在已安装的 Skill 目录里安装依赖或输出视频。保留 [入口](index.tsx)、[依赖文件](package.json)、[锁文件](package-lock.json) 与所有子目录。使用 Node.js 22 或 24、npm 10 或更新版本，准备可显示中文的系统字体。复验环境为 Node.js 24、npm 10、React 19.3.1、Remotion 4.0.549。首次安装要能访问 npm 公共仓库或公司镜像。第一次渲染可能下载浏览器，也可用已有 Chrome。这里不分发运行时、浏览器、外部账户或许可证。

~~~sh
node --version
npm --version
npm ci --no-audit --no-fund
npm run still:glass
npm run still:drag
npm run still:pair
~~~

静帧写到 out 文件夹。要在时间线上拖动预览，运行 `npm run studio`。渲染视频可选择其中一行执行，默认 1920 × 1080，两个渲染进程。每个命令会复用自己的默认输出文件名，保留旧版时先在项目副本里另存。

~~~sh
npm run render:glass
npm run render:drag
npm run render:pair
~~~

每条命令对应 out/GlassDemo.mp4、out/DragDemo.mp4、out/PairDemo.mp4。一次渲染三条可用 `npm run render`。下载浏览器受限时，将本机 Chrome **可执行文件**的真实路径传给单条命令。下面的占位符需要替换。加入 `--scale=0.5` 会得到和 preview 相同的 960 × 540 预览尺寸。

~~~sh
npm run render:drag -- --browser-executable="替换成浏览器可执行文件路径" --scale=0.5
~~~

## 换成新项目

把新文件复制到 public/new 下，JSON 里的路径从 public 内部开始写，如 `new/stage.jpg`。文件名分大小写。图片建议用 JPG 或 PNG，视频优先用 H.264 MP4。视频示例只取画面，保留音轨原件供后续合成。底片或结果段要覆盖计划使用的时长。预览对横版采用居中铺满，改竖版时先按实际主体重新安排裁切和操作位置。

| 示例 | 先改什么 | 同步规则 |
| --- | --- | --- |
| [glass.json](examples/glass.json) | background 是操作发生时的底片或截图，image 是槽位里的小图，text 为框内文字。参考点位可看 [原表](transformer/templates/V7-cues.csv) | 48 fps。frames 设总帧数，底片从第 0 帧开始。空字符串背景适合输出带透明通道的图层。MP4 不保留透明度 |
| [drag.json](examples/drag.json) | file 是被拖的图，result 是提交后的结果。可选 background 作为操作底片。from、slot、button 为 0 到 1 的中心坐标 | 30 fps。travel 控制拖动秒数，resultSeconds 控制结果展示秒数。标志点统一取 dragCues，切换结果时从结果文件第 0 帧开播 |
| [pair.json](examples/pair.json) | previous 和 next 分别放旧片和新片。检查两边衔接前后的运动方向 | 30 fps，共 75 帧。两路从同一帧开始走，各需至少 2.5 秒。窗口运动与视频时间分开。用素材自己的起点对齐相同动作 |

在副本中用新 JSON 名和新输出路径生成另一版。以下命令均使用本机已安装依赖，文件名可替换。

~~~sh
npx --no-install remotion render index.tsx GlassDemo out/glass-v02.mp4 --props=examples/glass.json --concurrency=2
npx --no-install remotion render index.tsx DragDemo out/drag-v02.mp4 --props=examples/drag.json --concurrency=2
npx --no-install remotion render index.tsx PairDemo out/pair-v02.mp4 --props=examples/pair.json --concurrency=2
~~~

**换装框的七个预设**　skate 滑板、drag 换装、ribbon 穿越、relay 换人接画风、dance 舞池、float 水下、boss 猫爪。relay 的第二组图文用 nextImage 和 nextText。预设表里的 style 只供第二句引用。showT 控制角色，x 和 bottom 是 1920 × 1080 设计画幅下玻璃左下角的坐标，纵坐标从画面顶边算起。离线页复制的参数可以直接存为 JSON，并补上 background、image 等相对路径。新成片使用其他帧率时，按 [手册第 7 节](transformer/Transformer_UI动效制作手册.md#remotion) 在原工程中调用 Prompt。重算动作时长后检查确认帧。

**拖图的具体示例**　在 30 fps、travel 为 0.66 秒时，落位在 F27，点击 F46，结果开始 F55，第一帧编号为 0。换成 0.85 秒会把后续事件一起推迟。不要单独提前对勾或复用旧点位的音效。附录原版 Demo 保持可单独复制，实际可改输入和时长的渲染入口在 index.tsx 中复用同一 DragToGenerate 组件。

## 案例练习 · 想让观众看出只改了 2 到 5 秒

DragDemo 从结果视频第 0 秒开始播。默认只留 1.4 秒，[示例配置](examples/drag.json) 只留 1.8 秒，直接塞一条从第 2 秒才变化的完整结果会错过重点。先核对同一任务的完整原片、参考图、选区和提交录屏、完整结果。确认选区前后没变，再选以下做法。

1. 新建一份 JSON，从示例配置改起。把 file 改成实际背景参考图，result 指向至少 6 秒的完整结果，resultSeconds 设成 6。先剪入真实的选区操作，再接拖放和提交。在 30 fps 下，用示例 travel 0.85 秒，局部第 33 帧落槽、52 帧点击、61 帧开始出结果，约第 121 帧才会开始看到改动。观众接下来要能看到选段结束后的画面。
2. 如果时长紧，按 [剪辑表](../lab/RUNBOOK.md) 先从结果取 1.5–5.5 秒，保持原速。将 4 秒片段放进 public/new，再把 resultSeconds 写成 4。对应的同段原片也保留一份作对照。变速时重新核对入出点和触发时间。

这两种用法都要求有真实同任务证据。拖放组件本身只负责把因果讲清楚，无法凭空提供产品结果。

## 更多素材与查错

- [百变达人、VibeX 与八卡拉远](extras/USAGE.md) 提供另一组镜头。在本目录执行 `npx --no-install remotion studio extras/index.tsx`。此入口和主入口共用 public，不要同时注册两个根。
- [V28 导演时间表](parallel/v28/timing.json)、[绘制逻辑](parallel/v28/spot.js)、[片头字标](parallel/v28/launch.js) 和 [片尾卡片](parallel/v28/outro.js) 供进阶提取。旧版片头逻辑读取字标及当前画面，片尾用 cameraAt 和 cardAt 分离机位与卡片。原片的逐帧数据库未附，spot.js 保留当时的素材编号，仅供查阅。本工程独立镜头完全使用随包素材。
- 安装失败先检查网络、代理和可用磁盘空间。运行目录确认有 package.json 和 package-lock.json。CLI 提示素材缺失就检查 public 相对路径、扩展名和大小写。中文方框先检查系统中文字体。只试一帧时，选比总帧数小的帧号。
- 交付前静音常速看一遍，确认缩略图、槽位、按钮和结果依次可辨。逐帧查看进入、接触、动作峰值和退出。双窗缩放时也要看窗内视频在动。把新 JSON、输入输出文件、实际渲染参数和本次观感结论一起留给下一轮。
