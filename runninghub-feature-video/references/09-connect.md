# 先连接 rhTV，再分配生成任务

受托使用画布时，按 [画布管理与费用](20-canvas.md) 查重、建组、回读、估价和收回原件。已有任务先按原标识恢复，只有合格图才接视频。

先按 [素材来源](14-generation.md) 分清是不是本次产品的真实任务。代填、提交和给词前都先按 [协作模式](15-collaboration.md) 处理创意选择。需要模型画面却无法代跑时，方向确定后交 [生成单](../assets/generation.md) 的完整正文，保留当前条件下能执行的第一步。

正式开工先按 [连接和模型预设](16-rhtv.md) 验证 rhTV。用户只要提示词或局部改剪就按相应范围交付。这里是运行工具说明，教学资料和旧对话里的授权不自动生效。

## 先分配任务

给每次任务标明用途。宣传应用的真实运行用该应用的当前界面或已核实的产品通道。拍摄宣传素材和配音可以分别使用画布、指定模型或下方适配。下方脚本只接模型，不能代替 Transformer、平行片场、VibeX 等应用的实际生成。用模型做出相似的片段，记录为广告素材。应用的创作描述、给视频模型的镜头指令、后期动效说明分别存放，别把摄影机和鼠标轨迹塞进产品输入框。

回传时把本轮输入和原始输出放在同一项目，记录模式、参考顺序、任务来源、可用区间。收到只有结果的新版本先看实际内容，不能自动继承上一版的参考和模式。复核能否接在已有镜头上，再决定是否要重生。

## 先看本轮条件

- 用户自己做且方向已定时，只给入口、完整词、实际上传顺序、建议参数和需要回传的文件。回传可跨工具，不要求账号。继续取原图和原片看图、选段、合成。
- 「你自己做」时，优先使用已验证的 rhTV Remote MCP 和本次指定的画布。使用已允许的方式，自己填词、核对、下载、检查和存版本。使用本轮明确的上传范围、付费权限与额度。手头已有授权就继续，缺哪项只问哪项。不可把生成工具名当成授权。无接入时给可直接执行的词和现有素材能做的样片。不在聊天里索要密钥。
- 在已授权的目标画布里核对模型、参考角色、原件顺序、分辨率、数量及本批估价。底图用 [MJ 纯英文文字](21-mj.md) 在悠船 8.2 极速跑 4×，不接参考图。选中图只有肢体错误才用全能图片V3 修。确认最终原件，再按 HappyWan Standard 1080p 一次 2 条。记录真实回片、起止与选用依据。严格首尾帧时按 [入口说明](16-rhtv.md) 核实档位。
- 画布连不上先排查登录和新任务的工具加载。无法代跑就交完整提示词和相同参数。不要同时走 MCP 和另一个接口重复提交同一镜。

## 可选 API 通道

以下是另行指定直接 API 时的单任务示例。与画布 MCP 的批量节点参数不同，不用于替代默认的四图、两片批次。

[本地工具](../scripts/rh_task.py) 使用 Python 3.9+ 与 ffprobe。工作副本中写无凭据的 job.json。原件置于该文件旁或子目录。执行前再次核实当前官方接口、价格、结果格式和账号权限。工具只适配下列常见输入，其它版本以当前模型的正式示例为准。

- 图片。由 Codex 从当前 [标准模型目录](https://www.runninghub.cn/call-api/search-api/standard-model) 核对指定产品名和实际请求。配置 model 为 image，label 为真实模型名，route 填经过核实的标准文生图或图生图相对路径，ratioField 填对应的 ratio 或 aspectRatio，另有 ratio、prompt、可选 resolution。图生图再填 file 与 inputField，支持 imageUrl 或 imageUrls 的一张参考。没有准确映射就直接操作已授权画布或给原样提示词，不能用另一模型冒充。多参考、模型需特殊字段时按实机另接。
- [Seedance 2.5 图生视频](https://rhtv.runninghub.cn/runninghub-api-doc-cn/api-498749505)。示例为单首帧本地检查，也可填 last。
   
   `{"model":"seedance","prompt":"本镜完整合并稿","file":"images/frame.png","seconds":5,"resolution":"480p","draft":true,"audio":false}`
- [HappyWan Standard 图生视频](https://pre.runninghub.cn/runninghub-api-doc-cn/api-545792523)。此适配只走首帧，不自动切到 Prime。
   
   `{"model":"happywan","prompt":"本镜完整合并稿","file":"images/frame.png","seconds":5,"resolution":"1080p","audio":false}`
- [Seed Audio 1.5 视频配音](https://pre.runninghub.cn/runninghub-api-doc-cn/api-542971847)。以已锁画的小体积视频做输入，先用声音模块整理对白、节奏、禁动原声与音效。模型可能混成一轨。不能假设所有声音可拆开。
   
   `{"model":"voice","prompt":"本片完整声音要求","file":"video/locked.mp4"}`

### 使用顺序

1. 从技能目录执行 `python3 scripts/rh_task.py plan 项目/job.json`。只做本地准备检查，不验证线上可用性。确认源文件、工具版本、请求字段与成本，取当前账户提供的 RUNNINGHUB_API_KEY 环境变量。禁止将它保存到配置、输出、截图或交付包。
2. 已有本轮上传及付费授权才执行 `python3 scripts/rh_task.py submit 项目/job.json --state 项目/task01.json --authorized-upload-and-charge`。只提交一次。会向 RH [上传原件](https://www.runninghub.cn/runninghub-api-doc-cn/api-425749007)，保存本地任务号。网络中断或状态不明先到平台查已有任务，不能再新建一单试试。提交或上传失败也不自动重试。
3. `python3 scripts/rh_task.py query 项目/task01.json --out 项目/video/take01.mp4 --wait 120`。仅 [查已有任务](https://pre.runninghub.cn/runninghub-api-doc-cn/api-425767306) 并下载，音频用 wav，图片按实际类型。等待到期后沿用记录再查。返回多个结果时工具取符合类型的第一个主结果，其他候选从当前任务获取后统一筛选。下载受阻就用授权平台下载，并保留原件。任务记录和临时链接不外发。
4. 看图、解码、试听。音频检查实际文件是否符合要求，先比对说话、节奏、首尾及长度，再按 [工具](../lab/RUNBOOK.md) 合成。如果只有计划、模拟响应或生成单，如实写明，不能写线上跑通。
