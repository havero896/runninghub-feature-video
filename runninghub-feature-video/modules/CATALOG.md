# 14 个专项模块怎样配合

这里是一个总控技能下的本地方法库。每个入口名为 **MODULE.md**。从下表直接读取，无需另装同名 Skill。每次只展开当前问题需要的章节，模块里的链接相对所在文件解析。将结论合并为一份可直接使用的完整稿。

模块适用于判断、编写和检查。当前用户要求、已认可的版本、实际上传槽、项目真实输入输出和当前工具界面优先。文中平台参数属于当时的版本记录。没有联网、没有外部 Skill 时，依照本地章节先输出标明每份素材用途的草案或代码。模型、账号、第三方服务、Figma 和应用依赖需要实际可用才能代执行。不要因为原资料提到安装、预览、更新、上传或付费就擅自操作。

## 跟着 SOP 选入口

| 要解决什么 | 入口和来源 | 只取这些结论 |
| --- | --- | --- |
| 01 确定画面怎样证明主张 | [cinematic-director](cinematic-director/MODULE.md) · MIT | 确认观看人群、单一变化、证据和反例。看 [商品与微距](cinematic-director/references/product-and-macro.md) 或 [类型手册](cinematic-director/references/genre-playbooks.md) 相关部分 |
| 02–03 生图与回图 | [midjourney-v9-cinematic-prompts](midjourney-v9-cinematic-prompts/MODULE.md) · 本地 MJ V9 方法 | [参考反推](../references/21-mj.md) 后写英文单帧，悠船 v8.2 极速纯文字，不沿用 V9 尾参或图片引用 |
| 04 讨论镜头与节奏 | [seedance-director-workflow](seedance-director-workflow/MODULE.md) · 联合导演流程 | 先讲起态、触发、反应、收势、相邻镜头。根据反馈决定是否展开下一行的表演或连续性 |
| 04 角色木、眼神没看选项 | [higgsfield-acting](higgsfield-acting/MODULE.md) · 适配器与 [表演方法全文](higgsfield-acting/acting-director.md) | 先确定注意力目标和反应，再定微动作。短镜头不强行写人物传记 |
| 04 手背光或肤色跳 | [lighting-continuity-design](lighting-continuity-design/MODULE.md) · nolanx-ai | 以实际光源方位、阴影、材质和明暗衔接，区分换场景和人物漂移 |
| 04–05 人物换边、接镜不顺 | [continuity-editing-axis-match](continuity-editing-axis-match/MODULE.md) · nolanx-ai | 确认动作轴线、眼神方向、姿态和相邻帧的速度 |
| 04 提交 Seedance 2.5 词 | [sd25-pe](sd25-pe/MODULE.md) · 本地 0.1.1 | 根据文生、多参考、首尾帧、编辑或延长的实际模式，合并成唯一终稿。没有上传的素材不编号 |
| 04 提交 MiniMax H3 词 | [h3-prompt-writing](h3-prompt-writing/MODULE.md) · 本地 H3 指南 | 按模式选 [文字和关键帧](h3-prompt-writing/references/base-en.txt) 或 [全参考](h3-prompt-writing/references/ref-en.txt)，不同时套两套格式 |
| 05–06 剪辑、合成、动效 | [remotion-best-practices](remotion-best-practices/MODULE.md) · 方法版本 4.0.538 | 先按主技能下 studio 的工程说明操作。查 [连续剪辑](remotion-best-practices/remotion-markup/video-editing.md)、[时间与插值](remotion-best-practices/remotion-markup/timing.md)、[渲染](remotion-best-practices/remotion-render/REFERENCE.md) |
| 06 光标落点、文字抖动、缩卡生硬 | [make-interfaces-feel-better](make-interfaces-feel-better/MODULE.md) · 本地交互精修 | 按 [动画](make-interfaces-feel-better/animations.md) 或 [反馈](make-interfaces-feel-better/feedback.md) 查接触瞬间和状态顺序 |
| 06 需要另做演示工作台 | [frontend-design](frontend-design/MODULE.md) · Apache 2.0 | 先梳理样例页面和视觉层级。实际产品的字体、颜色和控件优先，不额外改变产品交互 |
| 06 分层或倾斜展示 H5 | [h5-ui-layered-showcase](h5-ui-layered-showcase/MODULE.md) · 本地方法 | 只在需要说明真实层级时拆分，保留可编辑底稿。没有 Figma 权限就用授权素材在本地预演 |
| 06 或 08 检查可实际点击的界面 | [web-design-guidelines](web-design-guidelines/MODULE.md) · Vercel 1.1.0 | 使用 [随包规则](web-design-guidelines/references/command.md) 检查文字、焦点、对比度和状态。已渲染视频以可读性和演示事实为主 |
| 07 声音设计、对白与分轨提示词 | [seed-audio-1-5-pe](seed-audio-1-5-pe/MODULE.md) · 本地 0.0.1 | 查 [声音写作](seed-audio-1-5-pe/references/sound-writing-guide.md)、[版本边界](seed-audio-1-5-pe/references/api-rules.md) 与 [问题处理](seed-audio-1-5-pe/references/troubleshooting.md)。只负责编写文字，不代表已经生成或能保证分轨准确 |
| 08 诊断与验收 | [导演问题库](cinematic-director/references/failure-modes.md)、[成片检查表](cinematic-director/assets/qc-checklist.md) | 从实际片段定位问题，优先改最小范围。先核验当前成片，再记录确认和待查 |

## 进一步参考

- [分镜表](cinematic-director/assets/shot-plan-template.md)、[关键帧模板](cinematic-director/assets/keyframe-prompt-template.md)、[视频词模板](cinematic-director/assets/video-prompt-template.md) 和 [声音计划](cinematic-director/assets/sound-plan-template.md) 可以复制到项目工作目录。根据素材多少删去不用的栏位。
- 如果专门要求比较电影摄影方法，读 [20 种风格方法索引](cinematic-director/references/director_styles/README.md)。想借光线完成非写实包装转场时看 [Remotion 光效](remotion-best-practices/remotion-markup/light-leaks.md)。这些属于可选特效，别覆盖了关键操作。
- Remotion 正文中部分示例写出额外依赖、字体或升级命令。先核对样例工程的锁文件，不擅自升级。示例中的文件名、网址、CLI 和工程目录只作写法参考。没有网络时优先用已安装的包、可用系统字体和项目自带媒资。

## 只有一句需求，怎么开始

**「我想展示把商品放进不同场景。」** 先读导演的商品章节。保留商标位置、包装结构和机位，先试一张同一物件在新环境下的静帧。没有实测时记作创意预演。待用户确认后再写对应模型的提示词。

**「图不错，怎么变成视频？」** 先判断哪一点在画面里可以持续跟踪，例如杯柄的朝向和杯底贴地位置。给出选择参考图、按下、背景改变和反应的顺序。原底片负责物体和镜头，图片只管场景。模型不必生成文字。需要 Seedance 时进入联合导演流程，再按模型入口编译整稿。H3 使用自己的输出规格。

**「功能有点假，怎么办？」** 核对原始记录。缺少真实操作时，先在当前产品中补录关键步骤。暂时无法录制时，把演示标为示意。参考和结果没对齐时优先试剪同一动作。界面太拥挤时只展示必要控件，提交后及时让位。静音常速看一镜，逐一指出输入、操作、变化和保留项。缺哪一步就补哪一镜，再扩成全片。

**「这回只修 32 秒那一下。」** 使用同一画面做局部比较。调用声音模块只整理对画指令，检查原轨由当前可用的媒体工具执行。已有音频需直接合成时，不必重写全部声音词。

## 本地化范围与使用边界

- 各模块由同名本地 Skill 的正文与制作相关参考文件整理。改名和路径重排用于按需读取，无需访问原对话和源电脑。保留文档原语言和术语，解释时用日常语言写清操作。外部文档链接是来源或扩展阅读，核心链路不依赖它们。
- 导演模块含主文、分镜与验收模板、各类制作参考和 20 个风格方法。只借高层摄影与叙事方法，创作自己的角色和场景。附 [导演模块许可](cinematic-director/LICENSE)。表演模块含本地适配及 O-Side Media 的独立表演章节，跨仓库链接已改写，附 [表演模块许可](higgsfield-acting/LICENSE)。前端设计附 [Apache 许可](frontend-design/LICENSE.txt)。
- 其余模块按原本机技能名收录，保留可用版本、作者与来源说明。仅用于内部项目。包中未另附许可文本的来源不代表授予第三方再分发权。没有包含其他客户的项目记录、访问凭据、自动更新流程或账号。曾出现在示例中的素材和服务名仅用于说明。
- Remotion 保留新建、组件、媒体、字幕、时间线、交互、预览和渲染方法。与功能片无关的在线地图、云端应用、联网搜索及版本升级工具不随包。语音与音效改为本地文件示例。项目锁定的版本和包内示例工程优先于外部参考版号。新机可能要首次安装依赖或取得浏览器。缺少网络、依赖或字体时可先交关键帧布局、事件表和可执行源码，不能将未渲染内容写成已验收成片。
- 需要成片时，实际文件位于当前项目的工作副本中。示例代码中的素材名按本轮实际输入替换，不能假定文件已经存在。任何提示词手册都不能替代真实产品接口验证、授权素材和当次执行权限。
