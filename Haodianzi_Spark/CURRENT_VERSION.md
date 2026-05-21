# 好点子Spark 当前版本说明

## 项目定位

好点子Spark 当前版本是一个本地运行、可接入 DeepSeek API 的 AI 内容创作 Brief 工具。它把一个粗糙主题整理成可执行的内容 Brief，覆盖主题、平台、目标用户、内容目标、风格、限制条件、标题角度、视觉建议和发布优化。

项目支持两种模式：直接打开 `frontend/index.html` 时使用本地 mock，不上传用户输入；部署到 Vercel 后，前端会把输入发到同域 `/api/*` 函数，由 Vercel Functions 调用 DeepSeek API，API Key 不会暴露到浏览器。

## 当前页面结构

### 顶部导航

- 使用黑色透明底 logo：`frontend/logo/logo黑透明底-alpha.png`
- 导航入口：
  - 灵感墙
  - 工作台
  - Brief 样例墙
- 右侧提供深浅色切换按钮。

### 首页 Hero

- 标题：AI 内容创作 Brief 工具
- 副标题：把主题、平台、用户和目标整理成一份可执行的内容 Brief。
- 主按钮：生成 Brief
- 次按钮：看样例墙
- 右侧为拼贴视觉板，使用植物交换日和天台放映会海报资产。

### 灵感墙

灵感墙位于 Hero 下方，用来展示一组可点击的灵感碎片，作为进入工作台前的参考入口。

- 当前区域以 `seedGrid` 形式展示灵感种子卡片。
- 点击灵感碎片后，会把内容带入工作台。
- 这一屏当前不直接提供输入框，输入入口已经放到工作台顶部。

### Brief 工作台

工作台是当前版本的核心模块。

顶部包含一个「粗糙想法」输入区：

- 输入一句原始想法。
- 点击「整理成灵感种子」。
- 整理后的结果会像贴纸一样进入下方槽位，并用于补全 Brief 表单。

输入项包括：

- 主题
- 平台
- 内容形式
- 目标用户
- 内容目标
- 风格偏好
- 限制条件

其中平台、内容形式、内容目标、风格偏好支持留空，交由 AI 自动推导。

点击「生成完整 Brief」后，会先进入加载态，再通过 DeepSeek API 生成主 Brief 文档；如果 API 失败或超时，可改用本地 mock fallback。

### 主 Brief 文档

生成结果包含：

- 加载态提示区
- 一句话方案
- 执行摘要
- 内容策划
- 视觉与拍摄
- 发布与优化
- 操作按钮
- 备选角度

操作按钮包括：

- 复制完整 Brief
- 导出为 Markdown
- 重新生成
- 换一种风格
- 优化为小红书 / 抖音 / B站

### Brief 样例墙

样例墙展示一个咖啡店周末活动主题样例。

贴纸内容包括：

- 主题：临时灵感编辑部
- 流程：点单 → 写想法 → 贴墙
- 亮点：低成本 / 强互动
- 平台：小红书 / 抖音 / B站
- 标题参考：把顾客灵感贴满一整面墙
- 标签：#咖啡店活动 #城市灵感

样例可展开查看详细内容，包括活动流程、内容亮点、适合平台、标题参考、视觉建议和标签。

## 当前视觉风格

- 参考纸面拼贴、小报、贴纸墙和粗线框风格。
- 主色：绿色、黄色、黑色、米白色。
- 视觉元素：拼贴海报、贴纸、粗边框、强对比按钮。
- 页面强调本地工具感，不是营销落地页。

## 当前资源文件

### Logo

```text
frontend/logo/
├── logo黑透明底-alpha.png
├── logo黑透明底.png
├── logo_c.jpg
├── haodianzi-spark-logo-v1.png
├── haodianzi-spark-logo-v2.png
├── haodianzi-spark-logo-v2-transparent.png
├── haodianzi-spark-logo-v2-chromakey.png
├── haodianzi-spark-logo-v3-transparent.png
└── haodianzi-spark-logo-v3-chromakey.png
```

### 生成海报

```text
frontend/generated-posters/
├── coffee-spark-editorial.png
├── coffee-taste-map.png
├── morning-coffee-popup.png
├── night-coffee-talk.png
├── plant-seed-swap-collage.png
├── rooftop-film-ideas-collage.png
├── spark-idea-desk-collage.png
└── spark-inspiration-map-collage.png
```

## 文件结构

```text
.
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   ├── logo/
│   └── generated-posters/
├── api/
│   ├── generate-seed.js
│   ├── generate-brief.js
│   ├── refine-brief.js
│   └── _lib/
├── backend/
│   ├── server.mjs
│   └── services/
│       ├── generateSeed.js
│       ├── generateBrief.js
│       └── refineBrief.js
├── package.json
├── vercel.json
├── .env.example
├── .env.vercel.example
├── README.md
└── CURRENT_VERSION.md
```

## 本地预览

可以直接打开：

```bash
open frontend/index.html
```

接入真实 API 时，按 Vercel 部署：

```bash
vercel
```

本地如果要配合 `vercel dev`，可以准备：

```bash
cp .env.vercel.example .env.local
```

## 当前注意事项

- 当前项目已按 Vercel Functions 方式接入真实 AI API。
- 直接打开 `frontend/index.html` 时只使用本地 mock；部署到 Vercel 后，用户输入会发送到同域 `/api/*` 并由服务端转发给 DeepSeek。
- 深浅色主题会写入浏览器本地存储。
- 当前页面包含本地导出 Markdown 的能力。
- 页面可以通过 `file://` 直接打开；需要 API 能力时使用 Vercel Functions。
- 当前说明对应 2026-05-21 的项目状态。
