# 🌿 Personal Memory Garden

> 一个私人的数字生活馆——记录动态、照片、相册、时间线，像打理花园一样打理记忆。

[English](#english) | [中文](#)

🌐 **在线示例：[weisu.space](https://weisu.space)**

**「酥鱼 · Velvet Aurora」** — 一座私藏的极光织绒空间，收藏柔软的呼吸、未说完的句子，和那些舍不得忘掉的傍晚。

---

## ✨ 功能特性

- **📸 动态发布** — 图文/视频动态，支持心情、天气、位置标签
- **🖼️ 相册管理** — 创建相册、批量上传、瀑布流展示
- **🕐 时间线** — 按年月自动归档，温柔回溯
- **💬 留言板** — 访客无需注册即可留言
- **❤️ 点赞 & 评论** — 支持嵌套回复、访客匿名互动
- **🔍 全站搜索** — 按内容、标签、位置搜索
- **📊 访客统计** — 浏览量、情绪趋势、设备分布
- **🎵 背景音乐** — 内置音乐播放器
- **🌌 入场动画** — 极光背景 + 个性化欢迎屏
- **🎭 访客身份** — 免注册即可评论点赞，浏览器记住昵称头像
- **📱 移动适配** — 响应式设计，微信浏览器兼容
- **🛡️ 管理后台** — 动态管理、评论审核、相册编辑、关于页设置

---

## 🛠️ 技术栈

### 前端

| 技术 | 用途 |
|------|------|
| [Next.js 15](https://nextjs.org/) | React 全栈框架 (App Router) |
| [React 19](https://react.dev/) | UI 库 |
| [TypeScript](https://www.typescriptlang.org/) | 类型安全 |
| [Tailwind CSS](https://tailwindcss.com/) | 原子化样式 |
| [Framer Motion](https://www.framer.com/motion/) | 动画引擎 |
| [Zustand](https://zustand.docs.pmnd.rs/) | 轻量状态管理 |
| [TanStack Query](https://tanstack.com/query) | 数据请求/缓存 |
| [Lucide Icons](https://lucide.dev/) | 图标库 |

### 后端

| 技术 | 用途 |
|------|------|
| [NestJS 10](https://nestjs.com/) | Node.js 企业级框架 |
| [Prisma ORM](https://www.prisma.io/) | 类型安全数据库 ORM |
| MySQL 8.0 | 关系型数据库 |
| [Passport + JWT](https://docs.nestjs.com/recipes/passport) | 身份认证 |
| [Sharp](https://sharp.pixelplumbing.com/) | 图片处理/缩略图 |
| [Fluent FFmpeg](https://github.com/fluent-ffmpeg/node-fluent-ffmpeg) | 视频缩略图处理 |
| [Swagger](https://swagger.io/) | API 文档自动生成 |

---

## 📁 项目结构

```
personal-memory-garden/
├── frontend/                      # Next.js 前端
│   ├── src/
│   │   ├── app/                   # App Router 页面
│   │   │   ├── page.tsx           # 首页 — 动态瀑布流
│   │   │   ├── about/             # 关于页
│   │   │   ├── albums/            # 相册列表 & 详情
│   │   │   ├── guestbook/         # 留言板
│   │   │   ├── moment/[id]/       # 动态详情页
│   │   │   ├── photos/            # 全局照片墙
│   │   │   ├── search/            # 全站搜索
│   │   │   ├── timeline/          # 时间线归档
│   │   │   ├── today/             # 今日推荐
│   │   │   └── admin/             # 管理后台
│   │   ├── components/
│   │   │   ├── animations/        # 入场动画 / Aurora 背景
│   │   │   ├── ambient/           # 金色粒子等氛围装饰
│   │   │   ├── layout/            # AppLayout / DockNav / PageHeader
│   │   │   ├── moment/            # 动态卡片 / 骨架屏
│   │   │   └── admin/             # 后台管理组件
│   │   ├── hooks/                 # 自定义 Hooks (访客身份/浏览计数/滚动恢复)
│   │   ├── services/              # Axios API 封装
│   │   ├── store/                 # Zustand 全局状态
│   │   ├── types/                 # TypeScript 类型定义
│   │   └── lib/                   # 工具函数 (cn/twMerge)
│   └── public/                    # 静态资源
│
├── backend/                       # NestJS 后端
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/              # JWT 认证 + 策略
│   │   │   ├── moments/           # 动态 CRUD + 媒体关联
│   │   │   ├── albums/            # 相册 CRUD
│   │   │   ├── comments/          # 评论（支持嵌套回复）
│   │   │   ├── likes/             # 点赞（用户 & 访客）
│   │   │   ├── guestbook/         # 留言板
│   │   │   ├── guest-profiles/    # 访客身份管理
│   │   │   ├── timeline/          # 时间线聚合
│   │   │   ├── search/            # 全文搜索
│   │   │   ├── upload/            # 文件上传（Sharp + FFmpeg）
│   │   │   ├── analytics/         # 统计分析
│   │   │   ├── site-settings/     # 站点配置 & IP 黑名单
│   │   │   └── users/             # 用户管理
│   │   ├── prisma/                # Prisma 服务注入
│   │   └── common/                # 过滤器 / 拦截器 / 中间件
│   └── prisma/
│       └── schema.prisma          # 数据库 Schema（13 张表）
│
├── DEPLOY.md                      # 部署指南
├── .gitignore
├── LICENSE                        # MIT
└── README.md
```

---

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18
- **MySQL** >= 8.0
- **npm** >= 9

### 1. 克隆项目

```bash
git clone https://github.com/aad083097-web/weisu.space.git
cd weisu.space
```

### 2. 数据库

```sql
CREATE DATABASE memory_garden CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. 后端

```bash
cd backend
cp .env.example .env
# 编辑 .env：填入数据库连接信息、JWT_SECRET 等
```

```bash
npm install
npx prisma generate
npx prisma db push      # 自动建表
npm run start:dev       # → http://localhost:3003
```

📚 Swagger 文档：`http://localhost:3003/api/docs`

### 4. 前端

```bash
cd frontend
npm install
```

创建 `.env.local`：

```env
NEXT_PUBLIC_API_URL=/api
NEXT_PUBLIC_BACKEND_URL=http://localhost:3003
```

```bash
npm run dev       # → http://localhost:3004
```

---

## 🗄️ 数据库 Schema

| 模型 | 说明 |
|------|------|
| `User` | 管理员用户 |
| `Moment` | 动态（内容/心情/天气/位置，支持置顶/精选） |
| `MomentMedia` | 动态媒体（图片/视频，多尺寸缩略图） |
| `Album` / `AlbumMedia` | 相册及相册内媒体 |
| `Comment` | 评论（支持嵌套回复，用户 & 访客） |
| `Like` | 点赞（用户 & 访客） |
| `Tag` / `MomentTag` | 标签系统（自定义/心情/位置三类） |
| `Guestbook` | 留言板 |
| `GuestProfile` | 访客身份（免注册互动） |
| `SiteSettings` | 站点键值配置 |
| `Visitor` / `SiteView` | 访问记录 & 每日浏览量 |
| `Notification` | 通知（点赞/评论/回复/提及） |

详见 [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma)

---

## 📦 部署

详细部署指南见 [DEPLOY.md](DEPLOY.md)。摘要：

1. 服务器安装 Node.js 18+、MySQL、PM2、Nginx
2. 后端：`npm run build` → `pm2 start dist/main.js --name memory-garden-api`
3. 前端：`npm run build` → `PORT=3004 pm2 start npm --name memory-garden-web -- run start`
4. Nginx 反向代理 `/api` → `:3003`，`/` → `:3004`

---

## 🤝 贡献

欢迎 Issue 和 PR！

1. Fork 本仓库
2. 创建分支：`git checkout -b feature/xxx`
3. 提交：`git commit -m 'feat: xxx'`
4. 推送：`git push origin feature/xxx`
5. 发起 Pull Request

---

## 📄 License

[MIT](LICENSE) © 酥鱼 (suyu)

---

<a id="english"></a>

## 🌿 Personal Memory Garden

🌐 **Live Demo: [weisu.space](https://weisu.space)**

A self-hosted digital life gallery. Post moments, organize albums, browse timelines — like tending a garden of memories, quietly and beautifully.

### Features

- **Moments** — Photo/video posts with mood, weather, and location tags
- **Albums** — Create albums, batch upload, masonry layout
- **Timeline** — Auto-archive by year/month
- **Guestbook** — Visitors can leave messages without registration
- **Likes & Comments** — Nested comment threads, guest interaction support
- **Full-text Search** — Search by content, tags, or location
- **Analytics** — View counts, visitor logs, mood trends
- **Music Player** — Built-in background music
- **Entrance Animation** — Aurora background with personalized welcome screen
- **Guest Identity** — Browser-remembered nickname & avatar, no registration needed
- **Mobile-first** — Responsive, WeChat browser compatible
- **Admin Panel** — Content management, comment moderation, site settings

### Quick Start

```bash
# 1. Create MySQL database
# CREATE DATABASE memory_garden CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 2. Backend
cd backend
cp .env.example .env
npm install && npx prisma db push && npm run start:dev

# 3. Frontend
cd frontend
npm install && npm run dev
```

### Tech Stack

- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion, Zustand
- **Backend:** NestJS 10, Prisma ORM, MySQL, Passport + JWT, Swagger
- **Deploy:** PM2 + Nginx

### License

[MIT](LICENSE)