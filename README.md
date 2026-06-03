# LY Chat - 类 ChatGPT 对话系统

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | Next.js 15 + React 19 + TypeScript |
| 样式 | Tailwind CSS v4 + CSS Variables |
| 状态管理 | Zustand |
| 数据获取 | TanStack Query |
| Markdown | react-markdown + remark-gfm |
| LLM SDK | OpenAI SDK (兼容 DeepSeek) |

## 项目结构

```
ly-chat/
├── app/
│   ├── api/
│   │   └── health/
│   │       └── route.ts       # 健康检查接口
│   ├── globals.css            # 全局样式 + CSS 变量
│   ├── layout.tsx             # 根布局
│   └── page.tsx               # 首页（健康检查）
├── lib/
│   └── utils.ts               # 工具函数 (cn)
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
└── postcss.config.mjs
```

## 开发阶段

| Phase | 内容 | 状态 |
|-------|------|------|
| Phase 1 | 项目创建 + 前后端接口健康测试 | ✓ 完成 |
| Phase 2 | 前端 UI 开发（对话界面 + 思考过程展示） | 🔄 进行中 |
| Phase 3 | 后端开发（DeepSeek Chat 接口） | 📋 待开始 |
| Phase 4 | DeepSeek 推理模式 + 对话模型双接口集成 | 📋 待开始 |

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问健康检查页面
open http://localhost:3000
```

## Phase 1 交付物

- [x] Next.js 项目初始化
- [x] TypeScript 配置
- [x] Tailwind CSS v4 配置
- [x] `/api/health` 健康检查接口
- [x] 前端健康检查页面

## 下一步

Phase 1 完成后，进入 **Phase 2：前端 UI 开发**，包括：
- 对话界面（消息气泡、Markdown 渲染）
- 流式打字效果
- DeepSeek 思考过程展示 UI
- 会话管理（侧边栏）

## 环境变量（后续阶段需要）

```env
# DeepSeek API Key
DEEPSEEK_API_KEY=sk-xxxx

# DeepSeek API Base URL（可选，兼容 OpenAI 格式）
DEEPSEEK_API_BASE=https://api.deepseek.com
```