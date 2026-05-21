# 好点子 Spark

一个接入 DeepSeek API、并保留本地 mock fallback 的灵感生成与内容 Brief 工作台。

## 目录结构

```text
.
├── frontend/                 # 前端静态文件，由 Vercel 通过重写规则暴露
│   ├── index.html
│   ├── script.js
│   ├── styles.css
│   ├── generated-posters/
│   └── logo/
├── api/                      # Vercel Serverless Functions
│   ├── generate-seed.js
│   ├── generate-brief.js
│   ├── refine-brief.js
│   └── _lib/
├── backend/                  # 复用的 AI 服务模块和 API 入口层
│   ├── server.mjs
│   └── services/
│       ├── generateSeed.js
│       ├── generateBrief.js
│       └── refineBrief.js
├── skills/
├── package.json
├── vercel.json
├── .env.example
└── .env.vercel.example
```

## 本地运行

纯前端预览可以直接打开静态文件。此模式不会调用 DeepSeek，也不会上传用户输入：

```bash
open frontend/index.html
```

接入 DeepSeek API 时，部署到 Vercel，并在项目环境变量里配置 `DEEPSEEK_API_KEY`。

## 环境变量

Vercel Functions 读取这些环境变量：

```bash
DEEPSEEK_API_KEY=sk-your-deepseek-key-here
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_TIMEOUT_MS=30000
```

不要把真实 `.env` 上传到代码仓库或放进前端目录。线上部署时，把这些值配置在 Vercel Project Settings -> Environment Variables。

## API

后端提供以下接口：

- `POST /api/generate-seed`
- `POST /api/generate-brief`
- `POST /api/refine-brief`

前端通过相对路径调用 `/api/...`，因此同域部署时不需要额外配置 CORS。

## Vercel 部署

这个项目现在按 Vercel 结构部署：

- `frontend/` 通过 [vercel.json](</Users/orioan/Documents/好点子Spark 2/vercel.json>) 重写成站点静态资源
- `/api/generate-seed`
- `/api/generate-brief`
- `/api/refine-brief`

部署步骤：

```bash
vercel
```

部署前在 Vercel 项目里设置环境变量：

- `DEEPSEEK_API_KEY`
- `DEEPSEEK_MODEL`
- `DEEPSEEK_TIMEOUT_MS`

本地如果要配合 `vercel dev`，可以使用：

```bash
cp .env.vercel.example .env.local
```

## 检查

```bash
npm run check
```

## 功能

- 将粗糙想法整理成灵感种子。
- 根据工作台字段生成完整 Brief。
- 对当前 Brief 做重新生成、标题重写、风格切换和平台优化。
- DeepSeek API 失败或超时时展示错误提示，并允许使用本地 mock 生成。
- 支持复制完整 Brief、导出 Markdown 和深浅色切换。
