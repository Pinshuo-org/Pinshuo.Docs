# 文档补全差距清单(Agent Loop 台账,收尾时删除或保留由主人定)

基准:2026-12-31。pinshuo Latest v0.20.0(v0.21.0 是草稿,不算发布),pinshuo-mini Latest v0.6.0(v0.6.1 草稿)。
只有 v0.20.0 / mini v0.6.0 标签里有的功能才能写成已发布;之后的提交按"未发布"处理或不写。
状态:[ ] 未做,[x] 完成,[-] 不做(写理由)。按读者影响排序。

## A. 过时说法(高)
- [x] A1 `site.config.mjs`:FULL_VERSION 0.14.1→0.20.0,MINI_VERSION 0.5.2→0.6.0;MiniFigure、下载页里依赖版本的资产文件名一并核对
  - 版本常量已改。资产名与两个 Release 对照过(pinshuo-X-macos-universal.pkg、windows 安装器/zip、pinshuo-mini.sh、mini macOS zip 都存在);MiniFigure 不含版本号.
- [x] A2 macOS:0.20.0 起有语音、界面辅助进程、本机语音识别,做过一次真 Mac 验收记录(决策 0085、frontends/macos/);全站仍写"只含拼音、没验收"(home.ts、product-overview、faq、download、user-guide/macos-install、architecture/*、compare/choose、vs-native-wanxiang)
  - 首页 home.ts 的部分随 A4 改。验收范围照 0.20.0 标签的 frontends/macos/README.md 与 plans/0074:只在「文本编辑」里打过拼音(开发者安装、0.19.0 镜像),语音和面板未实机验证,0085 是 Proposed。
- [x] A3 拼说mini 0.6.0:有 macOS 前端、arm64 镜像;站点写"mini 没有 macOS 版"(home.ts、faq、mini-install、compare)
  - mini-install 增加了 macOS 安装节(依据 v0.6.0 标签 README);首页随 A4。
- [x] A4 首页 home.ts 与 components/home:平台说明、完成/未做清单、引擎名册(缺 azurelive、tinyasr[实验,Proposed])、主题数量与主题库、安装向导结果卡
  - 完成:平台说明、完成/未做清单(外发出口和记录中心原列在未做,实为已有)、名册加 azurelive、tinyasr、主题库一句、安装向导拆成 mini-mac 与 full-mac。主题站索引 pinshuo/themes.json 返回 200。名册里的序号沿用原来的示意顺序(deploy/pinshuo.sh 的默认优先级是 azure 30、azurelive 31、sensevoice 50、funasr 60、qwen 70、tinyasr 80,数字越小越优先;首页演示的顺序与它不同,未改,由主人定)。
- [x] A5 product-overview、faq:平台、引擎、"日志/记录"说法(记录中心现在可看话语文本与录音,决策 0053、0056、0058,faq 写"不读也不显示识别文字")、LAN Gateway(0.20.0)
  - 完成:平台、引擎、记录中心与内容留存的说法、局域网 Gateway(标 Proposed)。
- [x] A6 download.mdx:资产清单对照 v0.20.0 Release(pinshuo-services、pinshuo-install-macos.sh、ps1、arch 等)、Windows 安装方式对照产品 README
  - 完成:资产表补 pinshuo-services、ps1;Linux 一键脚本与 --mode host;Windows 安装流程按产品 README。orig.tar.xz 是 PPA 源码包,没有列进下载表。
- [x] A7 architecture/ 各页(components、deployment、overview、ui-helper、protocols、records-center、multi-engine-speech、repositories):对照 0.20.0 的后端目录(azurelive、tinyasr)、host services 模式(0076)、macOS 界面辅助进程、demo/voice-coach(私有仓库不写实现)
  - 完成:deployment、multi-engine-speech、protocols(SpeechAudioUpload、ingest 已实现、局域网)、overview、components、data-flow、ui-helper、records-center、repositories。架构图 svg/png 未改(来自产品仓库,产品侧已改英文,本站中文版是否补 macOS 和记录中心待主人定)。

## B. 缺页(user-guide/,中英各一;按 skills/pinshuo/references/settings.md)
- [x] B1 记录中心使用(统计、话语列表、引擎对比、开启方法、隐私)
- [x] B2 词表与个人拼音词库(热词、语音术语、词库、设置页)
- [x] B3 命令行 pinshuo 与设置项总览
- [x] B4 拼音引擎与融合(pinyin-engines、pinyin-fusion、方案、定时重启)
- [x] B5 语音后处理与翻译
- [x] B6 语音引擎与后端部署(各引擎要什么、host 模式、局域网 Gateway、麦克风选择、录音留存)
- [x] B7 主题库安装(custom-themes 页补充,决策 0075)
- [x] B8 排错
- [-] B9 中英切换 Shift:提交在 v0.20.0 之后,发布前不写(不做,理由即此)
- [x] B10 图片候选(0067)、OpenTelemetry(0087)、词库同步(0061):核实是否随 0.20.0 发布,发布的写进 B3/B6

## C. 决策记录与其他
- [x] C1 decisions/index.mdx 只到 0020,补 0021–0090(每条几行;Proposed/Withdrawn/部分实现照原文标状态),中英同步;frontmatter description 一起改
- [x] C2 release-notes.mdx:版本列表/链接是否仍合理
- [x] C3 PRODUCT.md 能力清单过时
- [ ] C4 全站站内链接、en-US 对应、AGENTS.md 内容地图
- [ ] C5 compare/measurements、engine-swap、vs-other-ime、blog:只核对状态性说法;实测数字不改

## 第 10 轮遗留(归入 C4/C5 与收尾)
- [ ] 上一轮(A 组)改过的英文页按 humanizer 过一遍
- [ ] 首页引擎名册顺序与 deploy/pinshuo.sh 默认优先级一致
- [ ] 中文架构图是否补 macOS、记录中心
- [ ] 首页、概览、常见问题等链到新的使用指南页;新页面在浏览器里看一遍
