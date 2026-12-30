# 制作前先连接 rhTV，再按固定参数出片

新开一条宣传片或接手需要补生成的项目，先检查本机连接。三种协作模式都执行，默认仍为关键决策。模型和批量已经选定，操作者只需决定值得选择的创意。只聊方案、只索取提示词、修已有成片或维护 Skill 时，按指定范围做，不因连接流程额外启动生成。

## 1　连接当前电脑上的 Codex

- 连接名称用 `rhTV`，类型选远程 Streamable HTTP，完整地址是 `https://www.runninghub.cn/canvas-api/v1/mcp`。先用 Codex 的 MCP 设置或 `codex mcp get rhTV` 看是否启用、类型和地址是否一致。已有正确连接直接复用。相同地址已有其他名称时先核实，勿重复注册或覆盖同名异址的连接。
- 没有连接时，在当前电脑 Codex 的 MCP 设置添加同名远程服务并保存，或在该用户环境执行下面的命令。两者任选其一。

~~~sh
codex mcp add rhTV --url https://www.runninghub.cn/canvas-api/v1/mcp
~~~

- 若已自动打开授权页，由操作者亲自选择 rhTV 账号并完成授权。已添加但尚未授权、或授权过期时用 `codex mcp login rhTV`。无需提供密码、验证码、Cookie、回调链接或 API Key。等待授权时可继续整理已知素材，不能代替操作者确认账号。
- 授权成功后用新的 Codex 任务验证。已连接的电脑每次开工可直接用当前新任务检查。调用只读的 `canvas_model_search` 查「悠船-v8.2-极速」「全能图片V3」和「HappyWan」，用 `canvas_model_get` 按精确型号核参数，确认账户可见且可用。连接验证不需要建画布、上传、提交、估价或出样。仅看配置文件、工具名或登录成功消息不足以证明能读目录。

### 当前聊天未列出 rhTV 工具时

先检索 `rhTV`、`canvas_model_search`。若未加载，在有 Codex CLI 的电脑上，从 Skill 目录执行下列命令，或使用脚本绝对路径。它通过 Codex 自己的 app-server 创建临时只读任务，使用已有授权查询模型，不会创建持久聊天或生成内容。

~~~sh
python3 scripts/rhtv_preflight.py
~~~

[检查脚本](../scripts/rhtv_preflight.py) 读取 [预设](rhtv-presets.json)。它只调用目录查询和详情查询，分别报告 MJ 纯文字、V3 图生图、HappyWan 文生与多模态参考入口。输出「参数可选」表示模型目录声明了对应选项。退出码 2 表示至少一个入口待核查，按实际用到的入口处理。找不到 CLI 但聊天中能调工具就直连。网络、客户端权限或版本不符时先定位问题，勿因工具列表没刷新而反复登录。

后续代做优先使用会话里的 rhTV 工具。若仅本机 Codex 客户端能调用，沿用已经验证的 Codex MCP 通道，按当前客户端公开的请求定义读取工具和参数。新任务只用来验证连接，制作时要重新核对目标画布和任务范围。不要改用其他账户或绕过站点授权。确实无法代跑时按 [生成与回传](14-generation.md) 交完整提示词及下列设置，记录未执行的部分。

## 2　MJ 出底图，必要时修人体，再交给 HappyWan

先读 [观察参考与英文提示词](21-mj.md)。设置见 [悠船](visual/youchuan-v82.png)、[banana3](visual/banana3-settings.png)、[HappyWan](visual/happywan-settings.png)。本机只读核对过以下型号。每次以实际目录、档位、画布节点和用户最新指令为准。用 [预设文件](rhtv-presets.json) 区分 image、repair 和 video。截图价格不代表现价或费用授权。

| 任务 | 模式 | 当前型号 | 每批设置 |
| --- | --- | --- | --- |
| 反推参考后写英文，悠船-v8.2-极速 | TEXT_IMAGE | `youchuan-text-to-image-v8.2-turbo` | 16:9，hd=false，4×，输入为空 |
| 仅修选中图的人体或握持，全能图片V3 | IMAGE_IMAGE | `image-image-google-nano-banana-3-edit` | 16:9、2K、PNG、背景自动、思考深度高、4×，唯一输入是选中的 MJ 原件 |
| HappyWan Standard 多模态参考 | MULTIMODAL_VIDEO | `multimodal-video-alibaba-happywan-standard-reference` | 1080p，2×，最终入选原件 |
| 已另行指定的 HappyWan Standard 文生视频 | TEXT_VIDEO | `text-video-alibaba-happywan-standard` | 1080p，2×，仅适用明确需要纯文生视频时 |

截图「否」本轮对应高清关闭，hd 要写布尔值 false。不要把它误填成字符串、画质或 raw 开关。普通 MJ 只有文字。不能把本地风格参考、MJ 图片链接或前一镜末帧接到 MJ 上。MJ Skill 名称里的 V9 不改变悠船的实际 8.2 档。历史文档里 V3 整图、上传定妆图的例子只借判断方法。

**节点片段。** 另按实际工具定义补入完整英文正文、修复或视频提示词和实际输入。下列不是运行请求。

~~~json
{"generator":{"model":"youchuan-text-to-image-v8.2-turbo","mode":"TEXT_IMAGE","count":4,"params":{"aspectRatio":"16:9","hd":false}},"inputs":{"add":[]}}
~~~

~~~json
{"generator":{"model":"image-image-google-nano-banana-3-edit","mode":"IMAGE_IMAGE","count":4,"params":{"aspectRatio":"16:9","resolution":"2K","outputFormat":"png","background":"auto","thinkingLevel":"high"}}}
~~~

~~~json
{"generator":{"model":"multimodal-video-alibaba-happywan-standard-reference","mode":"MULTIMODAL_VIDEO","count":2,"params":{"resolution":"1080p"}}}
~~~

一次 4× 或 2× 只提交一批。generateNum 是允许的数量集合。实际输出数由各计划的 outputs 决定，不能假设等于 generator.count。按 [分组回收](20-canvas.md) 取原件。需要修手时把修图另记一轮，任何本地风格参考都不作为修复输入。检查选定图在节点的实际输出是否正确。只读媒体地址不可直接写。若画布要求图片标签，仅在确有输入的修图、视频词中按连接顺序使用 @Image 1 等。

**严格首帧和首尾帧** 另查 START_VIDEO 或 START_END_VIDEO。带 preview 后缀的型号不能凭名称推断为 Standard。只有档位、1080p 与 2 条都可核实时才用。严格首帧、多参考及文生模式不能静默互换。时长与音频按镜头需要选择，未确认型号时先给严格首帧的完整词与设置。

## 3　执行、挑选与回退

建组、接线、按镜预算、恢复中断任务和原件归档，执行 [画布与回传说明](20-canvas.md)。候选按 [具体案例](17-select.md) 判断，整组不合格就退回。跨镜先查 [连续性](19-continuity.md)。

1. 先复用 [已选创意](15-collaboration.md)。方向未定时按协作模式决定是否让操作者选。只交提示词时把设置和正文分开，用户指定仅需正文时不额外附表。代跑时明确本次画布、素材范围、计费主体和已批准的生成范围。
2. 设置节点后回读实际模型、输入、完整参数和数量。优先核对本批次估价，按已获授权执行，不重复索取已经明确的许可。连接、登录和固定规格本身不意味着允许消费。任务提交后记下原请求标识和任务编号。状态不明先查原请求，避免重发扣费。
3. **按组看全。** 保留组号和组内原序号，先比美术、表演、第一眼落点，再看手部与受力、动作余量、UI 接点与留白。先排除明显不可用者，再从合格者中选最能接下一镜的一张。自主制作直接决定，保留一句理由和备选。关键决策只在选择会改变故事时询问。创意共创可并排看候选。保留原图。
4. **两条选片。** 只将选定图接入后续镜头。两条都看全程，比较人物一致性、动作因果、穿帮、接触帧、收势和可剪余量。按原编号记录首选、可用起止、备选和原因。若局部能剪好，先剪原件。
5. 结果数量和请求不同时记录计划数、各组实际输出数、去重后的实收数量，查清失败、排队或遗漏。整组不满意时先定位共同问题，再修参考或整稿，按剩余授权决定是否另起一批。不能自动无限重抽。后期、叙事和产品实测分开记录。
