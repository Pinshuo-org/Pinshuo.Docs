# Pinshuo Docs - 代理说明

面向人的介绍见 `README.md`。上层规范见 mono 根仓库 `pinshuo-mono`。

## 项目背景

本仓库是拼说(Pinshuo)的文档站,用 Astro 和 Starlight 构建。产品代码在 `Pinshuo-org/pinshuo`(mono 中的 `repos/pinshuo`),本站只写文档,不放产品代码。

站点骨架(架构)取自 `HagiCode-org/ModSift.Docs` 和 `HagiCode-org/SuperDucky.Docs` 两个文档仓库,内容全部是拼说自己的。

## 目录结构

| 路径 | 作用 |
| --- | --- |
| `src/content/docs/` | 文档内容。简体中文在根路由(内容基线),英文在 `en-US/`,两边路径相同。分组:`architecture/`、`decisions/`、`faq/`、`blog/` |
| `src/config/sidebar.ts` | 侧边栏构建器,没有页面的分组不显示 |
| `src/data/` | 数据文件。`release-notes/index.json` 目前是空列表 |
| `src/i18n/locales/` | UI 文案的 YAML 源(`en-US` 为基准,`zh-CN` 为目标);`src/i18n/generated/` 是生成物,不要手改 |
| `src/integrations/starlight-blog-no-tags/` | 本地博客集成,不生成标签路由 |
| `src/assets/architecture/` | 架构图和用例图,取自产品仓库 `docs/architecture/` |
| `src/pages/` | 只有 `robots.txt.ts`,首页是 `src/content/docs/index.mdx` |
| `scripts/` | i18n 生成器、博客校验、残留检查、registry 中立检查、部署后预热 |
| `tests/` | 上述脚本的 node 测试 |
| `.github/workflows/` | `docs-ci.yml`(PR 与 main 的校验)和 `docs-deploy-gh-pages.yml`(发布) |
| `.github/gh-pages/wrangler.jsonc` | 发布到 `gh-pages` 的 Worker 配置 |
| `.gitea/workflows/sync-main.yml` | NAS 到 GitHub 的 `main` 中转(见下) |

## 组件依赖

| 依赖 | 版本来源 | 用途 |
| --- | --- | --- |
| `astro` | `package.json` | 站点框架 |
| `@astrojs/starlight` | `package.json` | 文档主题 |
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

## 部署流程(action / workflow)

1. 推送到 `main`:`docs-ci.yml` 和 `docs-deploy-gh-pages.yml` 都会运行同一组检查:`check:registry`、`verify:residue`、`test:residue`、`test:sidebar`、`test:warm-deployment-domains`、`build:ci`。
2. `docs-deploy-gh-pages.yml` 把通过校验的 `dist/` 加 `.github/gh-pages/wrangler.jsonc` 作为孤儿提交强制发布到 `gh-pages` 分支,然后用 `scripts/warm-deployment-domains.mjs` 预热 workers.dev 地址和站点域名。工作流本身从不调用 Cloudflare API。
3. Cloudflare Worker `pinshuo-docs` 通过 Workers Builds 连接本仓库,监听 `gh-pages`,部署命令是 `npx wrangler deploy`。workers.dev 地址保持开启(`workers_dev: true`),因为预热要用。自定义域名 `pinshuo.hagicode.com` 挂在 Worker 上,不写在 `wrangler.jsonc` 里。

### 部署状态(2026-12-07)

- 已完成:Worker `pinshuo-docs` 已创建,自定义域名 `pinshuo.hagicode.com` 已绑定(代理的 `AAAA 100::` 记录由绑定自动创建),站点在该域名上返回 200。Worker 是用 `cf deploy` 从 `dist/` 的临时副本创建的,`cf` 配置里有 `domains: ["pinshuo.hagicode.com"]`。
- 未完成:Workers Builds 还没有连到本仓库。`cf builds repos connections upsert` 返回 `8000008`(项目与 Git 账号断开):Cloudflare 的 GitHub App 还没有安装到组织 `Pinshuo-org`。需要组织所有者在 Cloudflare 控制台(Workers & Pages,连接 Git)授权后,再执行 `cf builds repos connections upsert`(provider `github`,账号 `Pinshuo-org`,仓库 `Pinshuo.Docs`)和 `cf builds workers create`(分支 `gh-pages`,部署命令 `npx wrangler deploy`,构建令牌与 `modsift-docs`、`superducky-docs` 相同)。在此之前,`gh-pages` 的更新不会自动部署。
- workers.dev 地址现在返回 404:临时部署没有开启 workers.dev。Workers Builds 第一次用 `.github/gh-pages/wrangler.jsonc`(`workers_dev: true`)部署后会开启;在此之前,`docs-deploy-gh-pages.yml` 的预热步骤会因 workers.dev 失败,但不会回滚已发布的 `gh-pages`。

Cloudflare 一侧的操作用 `cf` 命令行完成,所有写操作先 `--dry-run` 再执行;账号 id、邮箱和令牌不要写进仓库。

## 仓库工作流

当前 `origin` 是 GitHub。`.gitea/workflows/sync-main.yml` 是迁到 NAS 为源之后用的 `main` 中转(只快进,需要 secret `GH_SYNC_TOKEN`);迁移前不会运行。因为发布流程会在 GitHub 上创建 `gh-pages` 分支,NAS 到 GitHub 的同步必须是 sync-main,不能是整库推送镜像,否则镜像会删掉 `gh-pages`。

## 内容规则

- 先写简体中文页面,再写同路径的英文页面。
- 只写产品仓库里已有依据的事实;尚未做的写成"计划"或"不在本期"。
- 日志和示例不得出现识别文字或用户输入内容。
- 同级文档站的产品名不得出现在本仓库的文件里(`verify:residue` 检查,`AGENTS.md`、`LICENSE`、`NOTICE` 除外)。
- 站内没有统计:`verify:analytics-absent` 在 `dist/` 里发现测量 ID、标签或统计库就失败。

## 常用命令

```bash
pnpm install
pnpm run dev
pnpm run build
pnpm run build:ci          # 构建 + 博客侧边栏 i18n + 无统计 + 无残留
pnpm run typecheck
pnpm run i18n:check
pnpm run i18n:generate
pnpm run verify:blog
pnpm run verify:residue
pnpm run check:registry
pnpm run test:residue
pnpm run test:sidebar
pnpm run test:warm-deployment-domains
```

在仓库根目录运行(mono 中的 `repos/Pinshuo.Docs/`)。
