# Pinshuo.Docs

Pinshuo(拼说)的文档站,用 Astro 和 Starlight 构建,发布到 <https://pinshuo.hagicode.com>。

产品本身见 [Pinshuo-org/pinshuo](https://github.com/Pinshuo-org/pinshuo)。给代理看的说明见 [AGENTS.md](AGENTS.md)。

## 开发

```bash
pnpm install
pnpm run dev          # 本地开发,默认端口 31265
pnpm run build:ci     # 构建并运行站点检查
```

内容在 `src/content/docs/`:简体中文在根路由,英文在 `en-US/`,两边使用相同的路径。

## 部署

推送到 `main` 后,`.github/workflows/docs-deploy-gh-pages.yml` 校验并构建站点,把 `dist/` 和 `wrangler.jsonc` 发布到 `gh-pages` 分支。Cloudflare Worker `pinshuo-docs` 通过 Workers Builds 从 `gh-pages` 部署,自定义域名是 `pinshuo.hagicode.com`。

## 许可证

Apache-2.0,见 [LICENSE](LICENSE) 和 [NOTICE](NOTICE)。
