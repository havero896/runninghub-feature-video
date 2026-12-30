# 在新电脑上开始制作

V2 可用 [分工短样](footage/bango.mp4) 复查抖字与错亮。在 Skill 根目录执行 `python3 scripts/motion_check.py lab/footage/bango.mp4 lab/bango-motion.json`。需要 NumPy、FFmpeg 和 ffprobe，输入格式与限制见[动效检查](../references/24-motion-check.md)。原先的四例剪辑练习保持原样。

写底图提示词时调用 MJ Skill，看参考后用 [英文纯文字](../references/21-mj.md)。在 Skill 根目录运行 [离线核对](../scripts/mj_check.py)，只给英文文件时只检查正文，附上脱敏的节点快照与建图请求可核对零输入、主要字段和请求批量。不会联网或提交。输出仍需人工复核语义。

~~~sh
python3 scripts/mj_check.py "../新片/prompts/S01-I01_MJ_EN.txt" --node "../新片/records/S01-I01-readback.json" --command "../新片/records/S01-I01-cmd.json"
~~~

正式制作先按 [开工说明](../references/16-rhtv.md) 连接本机 rhTV Remote MCP。需要从终端验证时，运行技能目录下的 [只读目录检查](../scripts/rhtv_preflight.py)。这只核实指定预设能否选择，不提交生成。

所有路径相对本 Skill 的根目录。可以让 Codex 代为操作。命令里的 python3 在 Windows 上可换成 py -3。脚本用 Python 3.9 或更高版本。工作目录请另选可写位置，用引号包住含空格的路径，命令中的 ../练习一 等仅是举例。系统应用与模型账号需由实际环境提供。

## 有委托生成或素材回传时

新项目 init 会把记录模板放在 notes 下。既有项目缺哪份补哪份，不覆盖旧记录。依照 [画布、核算与归档](../references/20-canvas.md) 使用 [production.py](../scripts/production.py) 的 layout、forecast 或 ingest。三项输入分别来自镜头计划、当前整批报价、已下载原件。前两项只读，最后一项向项目写入本地副本与媒体记录。脚本不连接服务器、不提交或扣费。由 Codex 另行操作已授权的 rhTV。

[选片与返修](../assets/review.md) 留原序号、位置与证据。[连续性记录](../assets/continuity.md) 只写需要跨镜继承的内容。上轮查过版本或确认过的原件直接沿用。

## 先看这次创新应用的结果

用户只给一句需求也可以按 [产品判断](../references/00-product.md) 开始。成对的原件和结果先试下面的动作或选区对照。动图先看循环。需要拍应用自己的操作时看 [界面取样](../studio/feature/GUIDE.md)。只有委托生成才按 [执行通道](../references/09-connect.md) 操作。真实产品试用、宣传片预演、复现旧工程各有不同的验收目标。

## 先做哪一个检查

1. 只有 Codex 就可以按 SKILL.md 和本地文档讨论、写完整稿、比较用户发来的可见图片。不必先安装依赖。内置专项模块按需直接阅读。
2. 希望使用本地工具时，先运行 `python3 scripts/workflow.py doctor`。它核验随包文件并列出工具可用性。缺工具时只暂停相关步骤。需要看片、剪接和合成时用 PATH 里的 FFmpeg 与 ffprobe，FFmpeg 构建需能读取所用媒体，并带 libx264 和 AAC 支持。
3. 要自己渲染动效，复制工程后按 [studio](../studio/STUDIO.md) 安装锁定版本。需要 Node.js、npm、可显示中文的字体及兼容浏览器。第一次需能访问依赖源或已有可用缓存。无需作者的 node_modules 或 Chrome 用户配置。没有这些工具照样能看 studio/preview 下的预渲染示例。
4. 重做历史混音练习才需要额外安装 NumPy。可在独立的虚拟环境里运行 `python3 -m pip install numpy`。只把现成 WAV 合进视频用不到 NumPy。

## 先检查一个动作、编辑边界或循环

[镜头检查](../scripts/shot_check.py) 依赖 Python、FFmpeg 与 ffprobe。由 Codex 看过原件后选模式、原文件和时间，使用新的输出目录。结果保存在 compare.png、frames.json 及原始取样条中。动作对照的第一行是输入，第二行是结果。时间从各文件首个画面算起，单位为秒，帧号从 0 开始。示例文件名和秒数按实际资料改。

~~~sh
python3 scripts/shot_check.py pair "原片.mp4" "结果.mp4" --times 0.45 1.25 1.8 --offset 0 --out "../对照01"
python3 scripts/shot_check.py section "完整原片.mp4" "完整结果.mp4" --range 2.5 8 --out "../范围01"
python3 scripts/shot_check.py loop "结果.gif" --out "../循环01"
~~~

- **pair**　按准备、接触、离开选 2–8 个时刻。第二条比原片晚 0.12 秒才触镜，就写 --offset 0.12。每一列取该时间正在显示的真实帧。相隔太近会重复，查 JSON 确认。中段漂移要分段找接点。
- **section**　以实际选区为左闭右开时间段，依次看进入前、选区首帧、中段、选区末帧、离开后。需要两边余量。两片帧率不同时看各自原始帧号和时刻。另查产品操作记录和整个修改范围。只有截取片段就退回 pair。
- **loop**　传 GIF 原件或已确认只有一轮的短片。按末两帧和首两帧排一行，另导出两轮静音预览 twice.mp4。预览只能帮助看衔接，透明、色表、帧延时、文字和文件大小回原始文件核对。
- 如果终端找不到工具，先排查本机已有安装和 PATH，只在当前工作会话使用实际工具路径。只给一个定帧或 UI 的项目不必先跑这些命令。要把关键画面做成片段，看 [同步对照与循环动效](../studio/promo/GUIDE.md)。

## 练习一 · 用真实文件跑通选段、合成与验片

```sh
python3 scripts/workflow.py demo "../练习一"
```

结果目录必须是新目录。脚本会复制内置素材，读取 [取段示例](practice.json)，将《百变达人》、Transformer、VibeX、平行片场的短段按序拼成一条约 9 秒的静音练习，输出 deliverables/review.mp4。另将两个 32 秒片段的前版画面和后版声音合为 deliverables/listen-v2.mp4，并检查视频和时间轴。两项是独立练习。去看原项目的配乐节奏请用同目录 video/a1.mp4 和 video/a2.mp4 比较。影片摘自原制作项目，仅作内部教学。

## 练习二 · 从新需求做第一版

```sh
python3 scripts/workflow.py init "../新功能-01" --studio
```

不需要动效工程时省略 --studio。只在新目录操作，不动原始包。input 放产品事实与原片，references 放标明用途的参考，images 放编号候选，prompts 放每轮整稿，video 放回片，audio 放拟音、人声和混音，notes 放表格，deliverables 放可看版本。先读 notes/brief.md。手动生成时，从 prompts 复制本轮完整提示词，只上传生成单列出的素材。下载原始结果到 images 或 video，保留编号后继续。

把项目的 cut.json 按原文件修改。size 是输出宽高，fps 为正整数，shots 顺序就是剪接顺序，src 是相对这份 JSON 的文件路径。start 与 end 是原文件内的秒数，出点不含在用段中。speed 为 1 时原速。输出只做静音粗剪，画面等比放入，空余区域加黑边，不做裁切决策。每段按目标帧率取整，回看片头和最后一帧。正式成片另做横竖版设计与声音处理，原文件音轨不受影响。

```sh
python3 scripts/workflow.py cut "../新功能-01/cut.json" "../新功能-01/deliverables/粗剪01.mp4"
python3 scripts/media_check.py "../新功能-01/deliverables/粗剪01.mp4" --decode
```

在新项目 studio 中运行 npm ci，再选一镜试做。按 [三种基础动作](../studio/STUDIO.md) 或 [百变达人和 VibeX](../studio/extras/USAGE.md) 换参。重绘界面必须和实际操作证据分开。剪辑完成后再做声音。

## 练习三 · 把配乐断点修复复现出来

```sh
python3 lab/sound/rebuild_mix.py "../混音练习"
```

这个脚本只为 41 秒的 Motion08 准备。它使用包内原项目的 RunningHub 返回音频 seed.wav、原工程的场景声音 foley.m4a 和快门声，输出 mix-v1.wav 和 mix-v2.wav。它把同一条音频里的鼓组放到缺拍处，保留说话与合照落点，只在 31.230–34.038 秒内替换带有渐变边缘的混音。这是脚本的保护边界，和有差异的采样范围稍有不同。逐采样比较本包两版 WAV，第一次差异在 31.247 秒左右，最后一次在 34.038 秒左右。脚本检查保护区间外逐采样一致。该结果可与新项目中 `npm run render:motion08` 的输出合成。

```sh
python3 scripts/workflow.py mux "../新功能-01/studio/out/Motion08.mp4" "../混音练习/mix-v2.wav" "../新功能-01/deliverables/合成02.mp4"
```

mux 只取第一条视频轨，替换全部原有音轨，输入声音必须是包含所需人声与音效的完整混音。从零时刻对齐，长度差超过 60 毫秒会暂停，小差异会在末尾补静音或裁齐。仅用于起点一致、可复制视频流进 MP4 的常规文件。自动核对视频编码数据和时间轴并完整解码。发生比对差异时不要交付，先检查封装、字幕、音轨和同步需求。换新片只能借思路，按新片实际节拍重定时间，不能直接沿用本片音频或秒数。

## 从新产品做真实生成

- 用户自生成最短路径是收齐本轮实际上传的参考，核对入口和槽位，给一份整稿及回传要求。结果命名保留轮次和原编号，收到原图或视频再判断。实际案例见 [四组练习](../library/examples/GUIDE.md)。
- 调用生成服务时，以当前可用工具和本轮授权为准。仅有旧手册、历史地址或示范代码没有付款或上传权限。明确要求用 RunningHub 视频配音时按 [历史实操与检查项](../library/09-sound.md) 核对当前入口、视频字段、台词、计费、次数和回传。用户无需把 API 密钥写进聊天或项目。可以在自己的已授权账号中按生成单操作。暂时没有权限时，保存生成单和测试视频，标记待生成，先完成本地试剪。任务超时先查原任务，别重复付费。
- 以上练习没有替新产品调用模型。功能事实、同一次任务原件、内部使用授权、最终语音和品牌规范须按各自项目核实。
