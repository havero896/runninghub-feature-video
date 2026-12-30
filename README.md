# RunningHub 创新应用宣传片 · Skill V2

用一句创作要求，做一条能看出产品如何改变作品的宣传片。支持从产品页开始，也能直接接手素材、UI、动效、局部改稿和成片检查。

[下载安装包与离线手册](https://github.com/havero896/runninghub-feature-video/releases/tag/v2.0.0)　[Skill 入口](runninghub-feature-video/SKILL.md)　[两个常用方式](runninghub-feature-video/references/15-collaboration.md)　[Bango 分工片段](runninghub-feature-video/lab/footage/bango.mp4)

## 在 Codex 里使用

下载并解压本仓库，或取发布页的完整制作包。将包含 `SKILL.md` 的整个 `runninghub-feature-video` 子目录装到当前用户的 Codex skills 目录，保留全部子目录。同名旧版先移到技能目录以外备份。开启新对话后用 `$runninghub-feature-video`。也可以在 Codex 中直接打开解压的文件夹，指定读取技能入口。

### 全自动 · 自主制作

> 用 $runninghub-feature-video 给这款创新应用做宣传片。全自动模式，按已有授权使用 rhTV 画布。先交带音乐和音效的动效版，画面通过后再配音。

Codex 负责选创意、组画布、生成与取回素材、挑片、剪辑、UI 动效和返修。首次账号授权由本人完成，受额度、工具和任务权限约束。明确本片不用配音即可保留所需音乐和音效交付。

### 每步给方案 · 创意共创

> 用 $runninghub-feature-video 做这条片子。创意共创模式，每个环节给我几个有区别的方向和推荐，提示词定稿前让我选。

从故事、构图、表演到 UI 和声音，每个有实际分歧的环节给 2–3 个选项。确定后按选择继续。可以只指定自己参与某一步。

**没指定时默认关键决策。** Codex 处理常规执行，只把会明显改变结果的决定交给操作者。三种模式随时切换，已经确认的内容继续保留。

## V2 重点改进

- [让剧情证明功能](runninghub-feature-video/references/23-action.md)　开场先用画面抓住视线，品牌借动作进入。追踪输入、操作和结果。多个成员先查官方职位，再把动词和产物连回负责人。
- [界面与动效](runninghub-feature-video/references/22-ui-review.md)　先对照网页或 Figma，按偶数网格排版。阅读时稳住字形，操作时用同一对象完成过渡。
- [导出后复查](runninghub-feature-video/references/24-motion-check.md)　在 MP4 上定位文字移动，分别检查职位和引线端点高亮，给同帧对照。自动检测只覆盖标记区域。
- [画布预设](runninghub-feature-video/references/16-rhtv.md)　正式制作前查 rhTV。参考用于反推英文提示词，悠船 MJ 纯文生图，选中图遇到肢体问题才用 banana3，HappyWan Standard 1080p 每批两条。账号与额度另行授权。

## 本地验证

进入仓库内的技能子目录，使用 Python 3、FFmpeg、ffprobe 和 NumPy。动效工程重建还需要 Node.js、npm、中文字体和浏览器。

```sh
cd runninghub-feature-video
python3 scripts/workflow.py doctor
python3 scripts/motion_check.py lab/footage/bango.mp4 lab/bango-motion.json
```

Bango《敲醒秋天》Motion 05 是前一版工作流经自然语言反馈逐轮修订的示范。V2 收录对应的判断、返修与检查方法，新片需要多少轮仍待实测。节目片段、界面和项目资料仅供获授权的内部学习，勿公开分发。片中广告演绎和线上应用实测应分开判断。
