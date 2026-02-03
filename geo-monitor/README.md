# GeoMonitor - AI 推荐优化监测平台

> 帮助品牌方监测和分析 AI 模型对其品牌/产品的推荐情况

## 项目简介

GeoMonitor 是一个 SaaS 平台，帮助品牌方：
- 📊 监测多 AI 模型中的品牌推荐情况
- 📈 分析推荐数据和趋势
- 🚀 优化 AI 推荐表现

## 技术栈

- **前端**: Next.js 14 (App Router) + Tailwind CSS + shadcn/ui
- **后端**: Next.js API Routes
- **数据库**: PostgreSQL + Prisma
- **AI**: OpenAI, Anthropic, Google, 百度等
- **部署**: Vercel

## 快速开始

### 安装依赖
```bash
npm install
```

### 配置环境变量
```bash
cp .env.example .env.local
# 编辑 .env.local，填入你的 API keys
```

### 初始化数据库
```bash
npx prisma migrate dev
```

### 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:3000

## 项目结构

```
geo-monitor/
├── docs/              # 文档（PRD 等）
├── src/
│   ├── frontend/       # 前端代码
│   └── backend/        # 后端代码
├── tests/              # 测试
├── config/             # 配置文件
└── README.md
```

## 进度

- [x] 项目规划
- [x] PRD 文档
- [ ] 环境搭建
- [ ] 数据库设计
- [ ] 用户系统
- [ ] 品牌管理
- [ ] AI 监测引擎
- [ ] 数据展示
- [ ] 报告导出

## 许可证

MIT
