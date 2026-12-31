# Pinshuo Docs - 代理说明

面向人的介绍见 `README.md`。上层规范见 mono 根仓库 `pinshuo-mono`。

## 项目背景

本仓库是拼说(Pinshuo)的文档站,用 Astro 和 Starlight 构建。产品代码在 `Pinshuo-org/pinshuo`(mono 中的 `repos/pinshuo`),本站只写文档,不放产品代码。

站点骨架(架构)取自 `HagiCode-org/ModSift.Docs` 和 `HagiCode-org/SuperDucky.Docs` 两个文档仓库,内容全部是拼说自己的。

## 目录结构

| 路径 | 作用 |
| --- | --- |
| `src/content/docs/` | 文档内容。简体中文在根路由(内容基线),英文在 `en-US/`,两边路径相同。分组:`user-guide/`(使用指南)、`compare/`(对比)、`architecture/`、`decisions/`、`faq/`、`blog/`。`user-guide/custom-themes.mdx` 写自定义配色主题,依据是产品仓库的决策 0073(`docs/decisions/0073-configurable-themes.md`)和 `crates/pinshuo-config/src/themes.rs`,主题文件规则或 `pinshuo theme list` 的输出变了要同步改中英两份。`user-guide/macos-install.mdx` 写 macOS 的安装,依据是产品仓库的决策 0074、`frontends/macos/` 和 `deploy/macos/pinshuo-install.sh`;脚本的子命令、安装路径、语音构建步骤或真 Mac 验收范围(产品仓库 `frontends/macos/README.md`、决策 0085)变了要同步改中英两份,首页 `src/data/home.ts` 的 `full-mac`、`mini-mac` 结果卡也一起看。`user-guide/voice-input.mdx` 写语音键的长按录音和短按录音,依据是产品仓库的决策 0078–0081(`docs/decisions/`)和 `skills/pinshuo/references/settings.md`;按键行为、超时、停止键或 `voice-*` 设置项变了要同步改中英两份。下面这些页面按产品仓库已发布标签(写作时为 `v0.20.0`、mini `v0.6.0`)写,改内容时读新标签,中英两份一起改:`records-center.mdx`(使用记录中心)依据决策 0049、0050、0053、0056、0058,`records/README.md`、`records/web/src/nav.ts` 与 `i18n/zh.ts`,`deploy/pinshuo.sh`、`deploy/gateway.toml`;`vocabulary.mdx` 依据决策 0008、0036、0037、0042、0043、0044、0061 和 `skills/pinshuo/SKILL.md`、`frontends/ui/src/settings_panel.rs`;`command-line.mdx` 依据 `skills/pinshuo/SKILL.md` 和 `tools/pinshuo-cli/src/main.rs`;`settings.mdx` 依据 `skills/pinshuo/references/settings.md`(设置表变了要增删对应行);`pinyin-engines.mdx` 依据决策 0009、0018、0039、0051、0067、0072、`deploy/pinshuo.sh`;`voice-postprocess.mdx` 依据决策 0060、0066、0068、0069、`gateway/src/postprocess.rs`、`deploy/gateway.toml`;`speech-engines.mdx` 依据决策 0045、0056、0076、0077、0083、0084、0086、`backends/asr/services/README.md`、`deploy/pinshuo.sh`;`troubleshooting.mdx` 依据 `deploy/pinshuo-install.sh` 的 `doctor`、`deploy/README.md`、`frontends/fcitx5/README.md`;`custom-themes.mdx` 的主题库一节依据决策 0075 |
| `src/content/docs/research/` | 研究报告。目前一页:`fusion-voting.mdx`(融合效果实验报告,中英各一份)。数字来自 `experiments/fusion-eval/results/`,集中放在 `src/data/fusion-eval.ts`(图 8、9 的 `DROP_ONE`、`COST`、`CHOICES` 来自 `results/minimal_subset.md`、`results/cost_subset.md`);实验重跑后先改这个文件,再核对两份正文里写出的数字。正文「生产里的四种融合策略(离线评分)」一节的表没有放进这个文件,数字直接写在两份 `fusion-voting.mdx` 里,来源是 `results/strategy_scores.md`,重算后两份一起改。另一页 `pinyin-profiles.mdx`(中英各一份)是设置页「拼音输入」里五个内置方案的说明,表里的数字抄自 `results/cost_subset.md`,产品仓库 `pinshuo` 的 `frontends/ui/src/profiles.rs` 里还有一份同样的数字(设置页的链接指向这一页:`/research/pinyin-profiles/` 和 `/en-US/research/pinyin-profiles/`,改路径要同步改它),重跑实验后三处一起改 |
| `src/components/fusion/` | 报告里的图(`FigSlope`、`FigBallot`、`FigRanks`、`FigForest`、`FigAgree`、`FigK`、`FigScenes`、`FigDrop`(图 8,逐个剔除)、`FigChoice`(图 9,各候选组合的效果和成本),外壳 `Plate.astro`)。构建时生成 SVG 或 HTML,不带脚本;样式在 `src/styles/fusion-report.css`,橙色是融合、青色是最强单引擎、灰褐是其余引擎,各图一致。唯一带脚本的是方法演示 `MethodLab.astro`(「方法」一节,五步:取数据、问引擎、投票、评分、比较):样式 `src/styles/fusion-method.css`,投票和重采样的逻辑在 `method-core.ts`(构建时渲染和浏览器共用),数据 `src/data/fusion-method.json` 是生成物,由 `experiments/fusion-eval/scripts/method_demo.py` 从语料和引擎原始回答生成(用 python,不要加 `-I`,它要 numpy;生成后删掉 `scripts/__pycache__`)。关掉脚本时五步依次全部展开(`@media (scripting: none)`);`pnpm run test:fusion-method` 校验浏览器端投票与 Python 一致、差值与报告里的 −0.6、+4.4 一致 |
| `src/config/sidebar.ts` | 侧边栏构建器,没有页面的分组不显示 |
| `src/data/` | 数据文件。`release-notes/index.json` 目前是空列表 |
| `src/i18n/locales/` | UI 文案的 YAML 源(`en-US` 为基准,`zh-CN` 为目标);`src/i18n/generated/` 是生成物,不要手改 |
| `src/integrations/starlight-blog-no-tags/` | 本地博客集成,不生成标签路由 |
| `src/assets/architecture/` | 架构图、用例图和多引擎语音时序图,最初取自产品仓库 `docs/architecture/`(svg 和 png 一起复制)。产品仓库的 svg 在 2026-12-18 已改成英文,本站的是中文,不要直接覆盖;`pinshuo-usecases.svg` 的文字在本站单独改过,同名 png 没有跟着改(页面只引用 svg)。三张 svg 按 v0.20.0 直接改过(架构总图的 macOS、语音后端、事件导出和记录中心几处;时序图的默认采音方式;用例图的实现状态和记录中心),`.png` 没有重生成。中文页面引用 `*.svg`,英文页面引用同版式的 `*.en.svg`(从本站中文 svg 翻译,不取产品仓库的英文 svg),改图时两份一起改 |
| `src/assets/mini/` | 拼说mini 的 9 张图(AVIF,中英文各一份),是产品仓库 `pinshuo-mini` 的 `docs/images/` 的副本,改图时两边同步。页面里用 `src/components/MiniFigure.astro` 引用,不要用 Markdown 图片语法(Astro 会把它转成 WebP,站点要的是 AVIF) |
| `src/assets/records/` | 记录中心总览页的截图(AVIF,中英文各一份),用产品仓库 `repos/pinshuo` 的 `records/web` 配合合成数据(不用真实使用记录)在 1280 宽、亮色主题下截的;记录中心页面改版后重拍。页面里用 `src/components/RecordsFigure.astro` 引用,不要用 Markdown 图片语法(理由同 `mini`) |
| `src/components/home/InstallGuide.astro` | 首页「该装拼说mini,还是完整版」:两个问题(要什么、什么系统)得到一张结果卡和一条可复制的安装命令,下面画出装完得到的部件。文案在 `src/data/home.ts` 的 `installGuide`(中英各一份);命令由 `site.config.mjs` 的 `MINI_SCRIPT_URL`、`INSTALL_SCRIPT_URL` 拼出,改安装方式时和 `mini-install.mdx`、`download.mdx` 一起改。不依赖脚本,脚本只负责按浏览器预选系统和复制按钮;样式在 `src/styles/install-guide.css` |
| `src/pages/` | 只有 `robots.txt.ts`,首页是 `src/content/docs/index.mdx` |
| `scripts/` | i18n 生成器、博客校验、残留检查、registry 中立检查、部署后预热 |
| `experiments/fusion-eval/` | 融合效果实验的语料、脚本与结果(用法见其中的 `README.md`),研究页面里的数字出自这里 |
| `tests/` | 上述脚本、首页组件(`home-theme`、`home-voicediff`)和融合方法演示(`fusion-method`)的 node 测试。`home-*` 两个没有 `package.json` 脚本,CI 也不跑,改了 `src/components/home/` 的主题或语音差异逻辑后运行 `node --test tests/home-theme.test.mjs tests/home-voicediff.test.mjs` |
| `.github/workflows/` | `docs-ci.yml`(PR 与 main 的校验)和 `docs-deploy-gh-pages.yml`(发布) |
| `.github/gh-pages/wrangler.jsonc` | 发布到 `gh-pages` 的 Worker 配置 |
| `.gitea/workflows/sync-main.yml` | NAS 到 GitHub 的 `main` 中转(见下) |
| `Dockerfile` | 本地 Coolify 部署用的静态站镜像:pnpm 构建,nginx 提供。构建参数 `NPM_REGISTRY` 默认公网,镜像地址不写进文件 |
| `hagi18n.yaml` | i18n 配置(`@hagicode/hagi18n`):`localesRoot` 为 `src/i18n/locales`,基准 `en-US`,内容基线 `zh-CN` |

## 组件依赖

| 依赖 | 版本来源 | 用途 |
| --- | --- | --- |
| `astro` | `package.json` | 站点框架 |
| `@astrojs/starlight` | `package.json` | 文档主题 |
| `@hagicode/hagilight-starlight` | `package.json` | Starlight 插件,在 `astro.config.mjs` 里用默认值全部启用:页头、页脚、`Head`(SEO、统计)、主题选择器、宽屏/窄屏切换(`PageTitle`)、`MarkdownContent`(AI 声明、文章末尾推广卡)、404、RSS、站点元数据、文章图片灯箱。404 用上游默认(独立的倒计时跳转页,跳到 HagiCode 首页,不加载统计),不配置 `notFoundPage`;文章图片不要包在链接里(灯箱不处理链接内的图片)。本站不覆盖这些 Starlight 组件;需要扩展时在 Hagilight 里加扩展位(slot),不要在本仓库另写覆盖 |
| `@hagicode/hagilight-core` | `package.json` | `hagilight-starlight` 的依赖,统计和同意弹窗由它提供;两个包的 agent skills 都在 `pnpm-workspace.yaml` 里设为不安装 |
| `@astrojs/mdx`、`@astrojs/sitemap`、`@astrojs/markdown-remark` | `package.json` | MDX、站点地图、Markdown 处理 |
| `starlight-blog` | `package.json` | 博客,经本地集成 `starlight-blog-no-tags` 去掉标签路由 |
| `rehype-external-links`、`github-slugger`、`js-yaml`、`unist-util-visit` | `package.json` | 外链、锚点、YAML、AST 遍历 |
| `@hagicode/hagi18n`(dev) | `package.json` | i18n 审计与同步 |
| `vite-plus`(dev) | `pnpm-workspace.yaml` 的 catalog | 统一工具链,`vite` 经 `overrides` 指向 catalog |
| `sharp`、`typescript`(dev) | `package.json` | 图片处理、类型检查 |

pnpm 版本固定在 `package.json` 的 `packageManager`;`pnpm-lock.yaml` 是唯一的锁文件;安装脚本只对 `pnpm-workspace.yaml` 里 `allowBuilds` 列出的包运行。本地 registry 镜像只放在 `~/.npmrc`,不要提交 `registry=` 或镜像地址,`pnpm run check:registry` 会检查。

## 站点域名

- 位置:`site.config.mjs`(`SITE_URL`、`SITE_BASE`),它是唯一允许写主机名的文件(`verify:residue` 检查)。
- 值:`https://pinshuo.hagicode.com`,由 Cloudflare Worker `pinshuo-docs` 的自定义域名提供。规范链接、站点地图和 `robots.txt` 都跟随它。
- 页面里的项目链接从 `site.config.mjs` 导入(`REPO_URL`、`ISSUES_URL`),不要在内容里直接写地址。
- 当前正式版本号也在 `site.config.mjs`:`FULL_VERSION`(完整版)和 `MINI_VERSION`(拼说mini)。首页(`src/data/home.ts`)、`download.mdx`、`mini-install.mdx`、`user-guide/macos-install.mdx` 和 `release-notes.mdx`(中英各一份)都从这里读,发版时只改这两个常量,不要在页面里再写死版本号。
- 在线演示的地址是 `site.config.mjs` 的 `DEMO_URL`(仓库 `pinshuo-demo`)。链到它的地方:首页首屏和底部按钮(`src/data/home.ts` 的 `tryDemo`)、侧边栏(`src/config/sidebar.ts`)、产品概览、仓库页、记录中心(`/records/`)、自定义主题(`?tour=card-themes`)、语音输入(`?tour=voice-choice`),中英各一份。导览 id 由演示仓库的 `src/tours.ts` 定义。
- macOS 安装脚本的地址是 `site.config.mjs` 的 `MACOS_INSTALL_SCRIPT_URL`,只有 `user-guide/macos-install.mdx`(中英各一份)使用它。

## 部署流程(action / workflow)

1. 推送到 `main`:`docs-ci.yml` 和 `docs-deploy-gh-pages.yml` 都会运行同一组检查:`check:registry`、`verify:residue`、`test:residue`、`test:sidebar`、`test:warm-deployment-domains`、`build:ci`。
2. `docs-deploy-gh-pages.yml` 把通过校验的 `dist/` 加 `.github/gh-pages/wrangler.jsonc` 作为孤儿提交强制发布到 `gh-pages` 分支,然后用 `scripts/warm-deployment-domains.mjs` 预热 workers.dev 地址和站点域名。工作流本身从不调用 Cloudflare API。
3. Cloudflare Worker `pinshuo-docs` 通过 Workers Builds 连接本仓库,监听 `gh-pages`,部署命令是 `npx wrangler deploy`。workers.dev 地址保持开启(`workers_dev: true`),因为预热要用。自定义域名 `pinshuo.hagicode.com` 挂在 Worker 上,不写在 `wrangler.jsonc` 里。

### 部署状态(2026-12-06)

- Worker `pinshuo-docs` 已创建,自定义域名 `pinshuo.hagicode.com` 已绑定(代理的 `AAAA 100::` 记录由绑定自动创建)。Worker 最初是用 `cf deploy` 从 `dist/` 的临时副本创建的,`cf` 配置里有 `domains: ["pinshuo.hagicode.com"]`。
- Workers Builds 已连到本仓库:Cloudflare 的 GitHub App 已安装到组织 `Pinshuo-org`,构建令牌与 `modsift-docs`、`superducky-docs` 相同。
- Workers Builds 的真实配置在 Worker `pinshuo-docs` 自己的 id 上:监听 `gh-pages`,部署命令 `npx wrangler deploy`,构建命令为空,预览已开启。它一直正常,构建全部成功。
- 2026-12-06 起 `main` 的提交上出现过失败的检查 `Workers Builds: pinshuo-docs`,来源是另一条多余的构建配置:它的脚本标签与任何 Worker 都对不上,监听 `main`,部署命令是 `npx wrangler preview`(要求配置里有 `previews` 块,所以必然失败),共约 25 次构建全部失败。改成 `gh-pages` 后会报 `name in your wrangler.jsonc must match the name of your Worker`,并且会被还原。2026-12-13 已用 `cf builds workers delete` 删除这条多余配置(Worker 本身未动)。之后 `gh-pages` 上只有一个构建,最近的构建都是 `success`,`pinshuo.hagicode.com` 返回 200。
- 推送 `main` 会经 `docs-deploy-gh-pages.yml` 更新 `gh-pages`,再由 Workers Builds 自动部署。`main` 提交上旧的失败检查不会消失,新提交上不应再出现。
- 核对方法:`cf builds workers get <Worker id>` 看分支和部署命令,`cf builds list --worker <Worker id>` 看构建结果。Worker id 用 `cf workers list` 查;不要把脚本标签当成 id 写进配置。
- `cf builds create` 在 `cf` 1.1.0 里请求路径有误(404);手动触发构建用 `gh workflow run docs-deploy-gh-pages.yml`,它会重发 `gh-pages` 并触发构建。

Cloudflare 一侧的操作用 `cf` 命令行完成,所有写操作先 `--dry-run` 再执行;账号 id、邮箱和令牌不要写进仓库。

## 仓库工作流

本仓库是 `local-hub-source` 形态:NAS 上的 Gitea 是源,`origin` 指向 `http://192.168.50.148:30500/Pinshuo-org/Pinshuo.Docs.git`,GitHub 是远端 `github`。日常只推 `origin`,不要自己推 `github`,也不要强推。

`.gitea/workflows/sync-main.yml` 在 NAS 的 runner 上运行(每次推送 `main`、每 30 分钟、可手动触发),只把 `main` 快进推到 GitHub,需要组织 `Pinshuo-org` 的 secret `GH_SYNC_TOKEN`(已设置)。它不用 `--force` 或 `--mirror`,所以 GitHub 上的 `gh-pages` 和标签不会被删除;GitHub 的 `main` 若分叉,运行会失败而不是覆盖。因此这个仓库不能再配整库推送镜像。

推送 `main` 到 GitHub 会触发 `docs-deploy-gh-pages.yml`,再由 Workers Builds 部署。

## 内容规则

- 先写简体中文页面,再写同路径的英文页面。
- 只写产品仓库里已有依据的事实;尚未做的写成"计划"或"不在本期"。
- 日志和示例不得出现识别文字或用户输入内容。
- 同级文档站的产品名不得出现在本仓库的文件里(`verify:residue` 检查,`AGENTS.md`、`LICENSE`、`NOTICE` 除外)。
- 统计默认开启,由 `hagilight-starlight` 插件的默认值提供:PostHog、Google Analytics 和 51LA,访客在页脚弹窗同意前不发送数据。这些 ID 是 HagiCode 的共享默认值,拼说文档站的访问数据会进入它们。不要关掉任何一个统计,也不要加其他统计;改统计设置时同步改 `verify:analytics`。`verify:analytics` 检查每个 HTML 页都有且只有这三个供应商的描述符各一个;404 页按 Hagilight 的设计不加载统计和同意弹窗,脚本对它要求三个供应商都是 0 个。
- Hagilight 的页头链接、页脚品牌块和链接列、文章末尾推广卡会带出 HagiCode 及其兄弟站点的链接。这是插件输出,`verify:built-residue` 在扫描前把这几块和 Hagilight 的脚本包排除;页面其余部分仍然检查。
- 首页的 `og:type` 用 frontmatter 的 `head` 写成 `website`(Starlight 默认写 `article`);默认分享图是 `public/og.jpg`,由插件的 `seo.image` 引用。

## 常用命令

```bash
pnpm install
pnpm run dev
pnpm run build
pnpm run build:ci          # 构建 + 博客侧边栏 i18n + 统计检查 + 无残留
pnpm run typecheck
pnpm run i18n:check
pnpm run i18n:generate
pnpm run verify:blog
pnpm run verify:residue
pnpm run check:registry
pnpm run test:residue
pnpm run test:sidebar
pnpm run test:warm-deployment-domains
pnpm run test:fusion-method
pnpm run test:blog-heading-validation
pnpm run test:blog-seo-description
pnpm run test:blog-i18n-completeness
pnpm run test:generate-i18n-resources
pnpm run test:registry
```

在仓库根目录运行(mono 中的 `repos/Pinshuo.Docs/`)。
