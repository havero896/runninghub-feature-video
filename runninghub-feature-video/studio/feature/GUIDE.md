# 取样 RunningHub 的真实界面和操作

在 [工具说明](../../lab/RUNBOOK.md) 建的副本中工作，以下命令均在副本 studio 下运行。先执行 `npm ci --no-audit --no-fund`。已有工程和录屏可直接沿用。只需剪接时跳过此处。所有文件在本地处理，页面采样会访问本次指定的站点，首次安装要取依赖。不要在原包运行安装和渲染。

做视频参考与结果的同步对照、循环动图预演，优先看 [创作结果镜头](../promo/GUIDE.md)。本页主要用于解释观众怎样做出作品。

## 用当前网页量一组真正需要的控件

先看 [UI 还原方法](../../references/11-ui.md)。配置里可选 probes，键是自己定义的简短组件名，值是核对过的 CSS 选择器。以下仅示意结构，要用实际产品页面的选择器替换。第一次保持 steps 为空，取样不会点击或提交。

~~~json
{"source":"product.html","id":"measure01","viewport":[1440,810],"dpr":2,"probes":{"主面板":"main .editor","主按钮":"main .editor button[type=submit]","按钮图标":"main .editor button[type=submit] svg","输入区":"main .editor textarea"},"steps":[]}
~~~

按下面的取样命令运行。在原有截图和 controls.json 外，声明 probes 才会另存 feature/measure01.styles.json。每个截图状态按组件名附带视口、DPR、滚动位置、相对视口的 CSS 像素坐标、字号与行高、间距、四角、边线、阴影、背景模糊、图标线宽和可见状态。矩形已经包含 CSS 变换，不能再把 transform 乘一次。样式值是浏览器计算值，透明材质还要贴在实片检查。

- measured 表示在视口内找到唯一候选。centerHit 只表示中心点是否命中该元素或其后代。裁切、遮挡、伪元素、跨框架、阴影边界、渲染字体和图标视觉中心要回截图或设计稿看。取样不是登录授权或功能验证。
- ambiguous 就缩小到正确父层，not-visible 检查视口与当前状态，invalid-selector 请修选择器。工具不自动猜第一个。正式记录写入 [界面卡](../../assets/ui.md)。控件所在的动画页面优先取稳定帧，时间敏感的连续动作用真实录屏。
- 样式记录不收集输入内容、选择器、链接或本地存储。原有截图和控件清单仍会显示可见文字，取样前先排除私密内容。无障碍状态只读布尔值或 mixed。对需要登录或提交才会出现的状态，使用已有授权材料。

## 鼠标如何到达、按下和交接

离散截图演示中，step 和生成的 screens 项可选 hover、feedbackDelay，单位为秒。二者只控制后期，不改变实际网页点击或网络等待。tap 是本段的按下时刻。指针在 tap 减 hover 时到达，在 tap 时按压，tap 加 feedbackDelay 才换成实际 after 图。默认两项都为 0。反馈后的移动和抽帧与此对应。举例，30 fps 的一段设置 tap 为 1.2、hover 为 0.2、feedbackDelay 为 0.1，将在 F30 到达、F36 按下、F39 切到后态。按本次实际画面调整。

hover 是指针停留，工具不会伪造网页悬停的颜色和中间动画。需要真实悬停面板、拖动过程或人物接触时，用实录或单独还原组件，按 [动效](../../references/12-motion.md) 对齐。这套页面工具适合提取状态和验证单次操作。不要把多组截图首尾连成剧情片。

## 选择路径

- 已有实时操作、动态视频或复杂过程，用实际录屏及剪辑表。需要局部演示时用下方视频镜头。
- 静态或离散的控件状态，用页面取样，得到实际截图、坐标和文字样式，再做镜头。操作前后要对照的参考图、角色、结果或选区交给 keep 一起保护。无需保留整屏。
- 对比宣传片配音、音效或混音返修，用下方同标尺试听。只有声称没有样本，先拿到能复核的样本。
- 其他动作按内容编排。旧工程仅提供组件，主命令无预置产品。没有可用证据时不运行演示冒充本次产品。

### 一、网页或 HTML 的状态

1. 用全新 Chrome 上下文。系统可用 Chrome 时直接运行，或把其可执行文件路径设为环境变量 `CHROME_PATH`。采样用锁定的 playwright-core，本地 HTML 默认拦截联网。先在项目建 `capture.json`，本地网页位置相对这份 JSON，网址也可用。只处理已允许访问的来源。页面载入代码仍可能接触数据，先检查本地 HTML 的来源。
   
   ```json
   {"source":"product.html","id":"inspect01","viewport":[1440,810],"steps":[]}
   ```
   
   `npm run capture -- ../capture.json`。打开 public/inspect01/00.png 和 feature/inspect01.controls.json 看实际布局、字号和按钮。先隐藏真实账号、未公开项目与任务记录。登录墙或复杂应用改用用户可提供的录屏、截图和当前页面导出的实际参数。不要复制浏览器密码、令牌或整个用户目录。
2. 选一项能反映主张的动作，确认仅展示、可逆、不会产生费用或向他人提交内容。换新 id，按真实内容写卡片，例如
   
   ```json
   {"source":"product.html","id":"trial01","accent":"#28684D","viewport":[1440,810],"steps":[{"text":"本页的确切按钮文字","expect":"点击后出现的确切文字","tap":1.3,"seconds":3.6,"focus":[720,405],"zoom":[1,1.04],"keep":[100,100,1240,630]}]}
   ```
   
   `npm run capture -- ../capture.json --reviewed`。若文字不唯一，用已核的 CSS selector 取代 text。单步 wait 为取样前等待的毫秒数，expect 为可选的真实可见结果，优先用它。采样脚本会实际点控件，关键词拦截只作辅助。提交、创建任务、交易或改变真实数据的流程不走此命令。结果为两张实际状态图的后期演示，不证明等待时长或中间的连续动作。
3. 逐张看 public/trial01 的截图。focus 是取景中心，target 是实页验证可点击的点。大按钮默认避开文字中心，图标可用 anchor 在控件内指定横纵位置比例，hitBox 记录实际控件区域，result 可指定反馈后的取景中心。单位均为视口 CSS 像素。zoom 是起止放大倍数。keep 可选，用 [左,上,宽,高] 指定贯穿镜头都不能裁掉的范围。先选原件与结果最有辨识度的一项，检查页眉、字段和结果能否同时完整入画，避免镜头放大后只看见按钮。用本次产品颜色、读字时长和布局调整生成的 JSON。无实页时可按同一格式填写已提供的实际状态截图，放入副本 public 中。
4. `npm run prepare:feature -- feature/trial01.scene.json` 检查素材、时间、逐帧取景、命中与可用时长，写入 feature/scene.json 并列抽查帧。先做第一段。在本机指定了浏览器时可给渲染命令附上 `--browser-executable="实际浏览器路径"`。
   
   ```sh
   npm run still:feature -- out/check01.png --frame=0
   npm run render:feature -- out/try01.mp4 --scale=0.5
   npm run render:feature -- out/result01.mp4
   ```
   
   预检不判断画面语义。对照 [分阶段自查](../../references/08-review.md)。修改前将 scene.json 另存为带版本文件名。输出另起新名。此合成为 1920×1080 静音示范，竖版或方版请根据实际目标改构图及检查坐标，不能直接裁掉内容。

### 二、使用自己的视频

先用 workflow.py cut 或已剪好的镜头得到短片，复制到 public/input/rough.mp4。下面这份配置只会呈现输入视频。需要贴合动作的高亮、叠层或拖放时在副本内择取 [现有组件](../STUDIO.md)。参数按当前产品和原件设定。用同一条 prepare:feature 指令传自己的 JSON。

```json
{"fps":30,"accent":"#267358","screens":[],"clip":{"file":"input/rough.mp4","seconds":3}}
```

screens、clip、end 都可按需省略，至少需要一个实际页面或一段视频。顺序为页面操作、片段、片尾。片段可选 tag，示意画面建议直接标明。片尾可用自己的 logo 和 end 中的 cards、text、transition、seconds。只为确实存在两行参数的演示提供可选 panel。见 [单独练习数据](example-only.json)，仅在指定复现旧样片时才需要该文件。panel 的 in、tap、out 均相对片段起点，shift 为主体让位的水平幅度。主体已靠边时可设为 0。看不清产品自身时直接用实页。不要强行改造成两行参数。

### 三、两段音频直接对比

把两段来自同一来源、同一条件的短样放在新项目。文件位置相对于配置文件，输出按输入次序播放，两个波形同一时间尺度、共享峰值参考，播放不做独立归一化。示意图显示双声道分段峰值，不能代替响度读数。比较降噪和清晰度时另备响度对齐的试听原件，比较响度处理时用原始电平。

```json
{"id":"ab01","title":"本次验证的变化","sub":"同一段素材，按顺序播放","accent":"#BCEC65","pair":[{"label":"处理前","src":"audio/before.wav"},{"label":"处理后","src":"audio/after.wav"}]}
```

```sh
node feature/listen.cjs ../ab.json
npm run render:listen -- out/listen01.mp4
```

每段 0.1 到 120 秒。先保留原文件，输出 PCM 和峰值数据供渲染使用。换版另存 feature/listen.json，使用新 id 和输出名。听首尾是否被吞、是否有同步偏差和截断。所有样片完成后执行 `python3 脚本目录/media_check.py 成片路径 --decode`。
