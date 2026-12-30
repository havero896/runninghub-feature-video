# 百变达人与 VibeX · 从实际工程换到新产品

先对照 [百变达人后续圆角修订图](../../references/visual/radius.png) 和 [中英文状态图](../../references/visual/states.png)。历史工程的 relay.jsx 已采用外 36、内距 12、内半径 24。中英文全套状态独立见对照图。新片用当前产品来源，按 [改稿过程](../../references/13-revisions.md) 选方法。

以下命令都在新项目的 studio 副本中执行。先按 [基础工程](../STUDIO.md) 执行一次 npm ci。全部入口已注册在 [extras/index.tsx](index.tsx)，不会要求另装技能。npm run studio:extras 可拖动时间线。遇到浏览器下载问题可按基础工程指定现有 Chrome。每次试验先另存项目或输出，避免覆盖同名文件。

| 要研究的动作 | 命令 | 输出 |
| --- | --- | --- |
| 看角色面板，单独演示透明底 UI | `npm run still:ui` | out/HairUI.png |
| 看眼神与头发触发时机 | `npm run still:hair`，再 `npm run render:hair` | out/HairScene.png 和 .mp4 |
| 从举牌到合照、片场揭晓的完整工程 | `npm run render:motion08 -- --scale=0.5` | out/Motion08.mp4，41 秒，48 fps，960 × 540 练习预览 |
| 文字逐字输入、按钮提交 | `npm run render:prompt` | out/VibeXPrompt.mp4 |
| 用另一条新文案验证换参 | `npm run render:prompt -- --props=extras/prompt.json` | 同名输出，先保留旧版 |
| 双窗退入，前后景互换 | `npm run render:windows -- --props=extras/pair.json` | out/VibeXPair.mp4 |
| 挑选按钮颜色 | `npm run still:palette` | out/VibeXPalette.png |

## 百变达人 · 实际 Motion08 结构

[Film](motion08/Film.jsx) 保留 1,968 帧时间线。横版设计坐标 1920 × 1080。原始人物底片按 24 fps 行动，UI 每秒 48 帧。在各段 Sequence 内帧号从 0 再计。[design](motion08/design.jsx) 的 useT 把当前帧除以 2。不要把整条时间线改成 30 fps 就假定动作还对。

| 查哪里 | 复用时做什么 |
| --- | --- |
| [抓拍](motion08/Opening.tsx) 与 [片名字标](motion08/Identity.jsx) | 先找闪光峰值和每次抓拍的动作帧。08 的两个阶段名称之间无箭头，按钮所属箭头单独保留。 |
| [正常照进入](motion08/hair.jsx) 与 [发量控件](motion08/HairOverlay.jsx) | 文件从主片第 346 帧起，86 帧后启用面板。发量选择、提交和收条动画使用局部坐标。新素材先在四帧上标眼神、发际线和控件退场，再改开关时间和轨迹。 |
| [玻璃材质](motion08/Surface.jsx) 和 [角色 UI](motion08/CharacterUI.jsx) | 调玻璃透明度、模糊量、圆角，替换真实选项，检查长词宽度。用透明底导出时不会带走背景被模糊后的像素，要看最终玻璃效果请连底片渲染。 |
| [接力交互](motion08/relay.jsx) 和 [文字描述](motion08/Description.jsx) | 耳朵弹开和拳头顶起都按实片轮廓定位置。新项目保留控件触发和响应关系，文字输入不能演成已有预设。 |
| [多屏与作品主页](motion08/posts.jsx) | 替换三条竖片和封面，校准起播点、持帧图和缩回卡片时的播放时间。检查缩小途中人物仍然在动。 |

媒体在 [public/extras/motion08](../public/extras/motion08/)。本包使用已提供的原工程画面，视频缩为原宽高的一半并保留帧率、帧数和所用声音，静图按原尺寸转成 WebP，矢量及快门音等保留。字体使用系统后备，字宽可能不同。原始素材可在副本中同名替换，保留横竖方向、帧数和裁切依据。需要重新配乐的正式分辨率成片请用高质量源片重渲染。这个工程能复现剪辑、动作和界面，工程内声音为原片声音和拟音。要用最后的重鼓混音，请按 [声音练习](../../lab/RUNBOOK.md) 合成。

## VibeX · 输入与双窗

[PromptOpening](vibex/PromptOpening.tsx) 管逐字输入、轻推和点击，[PromptCard](vibex/PromptCard.tsx) 管文案、标志和按钮，[样式](vibex/prompt.css) 管留白。修改 [prompt.json](prompt.json) 即可试另一组参数。先留出打字时间，提交晚于最后一个字。当前 54 帧、24 fps。文字太长先断句或调整卡片，不要让最后几个字在按下后才出现。色板里的「模型示例」只作排版样例。

[GlassPair](vibex/GlassPair.tsx) 负责承载内容，[glass.js](vibex/glass.js) 处理几何和前后层。样例用两张项目静帧演示托板本身的运动。按 [pair.json](pair.json) 把图片换为 public 内部的相对路径。需要真的播放两段视频时用 [基础工程](../STUDIO.md) 的 PairDemo。平台演示只展示操作逻辑，实际产品选项和处理能力请另核。

## 平行片场 · 八卡拉远

使用 `npm run render:wall -- --scale=0.5` 输出 out/EightCards.mp4。通过 [wall.json](wall.json) 传入 8 个视频，均需超过 2.14 秒，第五条是中心主体。动作来自 V28 的 [cameraAt 与 cardAt](../parallel/v28/outro.js)，用 [Wall](Wall.tsx) 把相机和八条播放时间分开。练习采用已有的八段素材作示意，展示从一屏拉到八卡，停在折叠前。如果使用竖屏素材，画面会居中裁切成横卡，新片应优先挑选适配卡片的画幅。检查拉远途中每张卡内的人物仍在动，尤其是中心主角。单独替换镜头请在工程副本里改 wall.json，避免将新产品的上下文混入共享模板。
