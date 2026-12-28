# Pinshuo.Docs

Pinshuo(拼说)的文档站,用 Astro 和 Starlight 构建,发布到 <https://pinshuo.hagicode.com>。

产品本身见 [Pinshuo-org/pinshuo](https://github.com/Pinshuo-org/pinshuo)。给代理看的说明见 [AGENTS.md](AGENTS.md)。

## 开发

```bash
pnpm install          # 使用 package.json 的 packageManager 指定的 pnpm 12.16.1
pnpm run dev          # 本地开发,默认端口 31265
pnpm run build:ci     # 构建并运行站点检查
```

内容在 `src/content/docs/`:简体中文在根路由,英文在 `en-US/`,两边使用相同的路径。

## 测试

```bash
pnpm run typecheck       # 类型检查
pnpm run check:registry  # 注册表中立检查
pnpm run test:sidebar    # node 测试,其余 test:* 脚本见 AGENTS.md
```

## 目录

- `src/`:站点源码,页面、组件、i18n 与本地博客集成
- `scripts/`:i18n 生成、博客与残留校验、部署后预热
- `tests/`:脚本与首页、报告组件逻辑的 node 测试
- `experiments/`:融合效果实验的语料、脚本与结果
- `.github/`:CI 与发布到 `gh-pages` 的工作流,`gh-pages/wrangler.jsonc`
- `.gitea/`:NAS 到 GitHub 的 `main` 同步工作流
- `site.config.mjs`:站点域名与项目链接,唯一写主机名的文件

## 部署

推送到 `main` 后,`.github/workflows/docs-deploy-gh-pages.yml` 校验并构建站点,把 `dist/` 和 `wrangler.jsonc` 发布到 `gh-pages` 分支。Cloudflare Worker `pinshuo-docs` 通过 Workers Builds 从 `gh-pages` 部署,自定义域名是 `pinshuo.hagicode.com`。

## 许可证

Apache-2.0,见 [LICENSE](LICENSE) 和 [NOTICE](NOTICE)。
