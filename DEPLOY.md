# 部署指南

本指南适用于将 Personal Memory Garden 部署到任意 Linux 服务器。推荐使用 PM2 + Nginx 的组合。

---

## 架构概览

| 项目 | 默认端口 | PM2 进程名 |
|------|---------|-----------|
| 前端 (Next.js) | 3004 | `memory-garden-web` |
| 后端 (NestJS) | 3003 | `memory-garden-api` |

---

## 1. 环境准备

```bash
# 安装 Node.js >= 18（推荐使用 nvm）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
nvm install 18
nvm use 18

# 安装 PM2
npm install -g pm2

# 安装 MySQL 8.0+
sudo apt update && sudo apt install mysql-server
```

---

## 2. 克隆项目

```bash
git clone https://github.com/aad083097-web/weisu.space.git
cd weisu.space
```

---

## 3. 后端部署

### 3.1 创建数据库

```sql
CREATE DATABASE memory_garden CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3.2 配置环境变量

```bash
cd backend
cp .env.example .env
```

编辑 `.env`，修改以下配置：

```env
DATABASE_URL="mysql://用户名:密码@localhost:3306/memory_garden"
PORT=3003
FRONTEND_URL=http://weisu.space
JWT_SECRET=随机生成一个安全的密钥
```

### 3.3 初始化并启动

```bash
npm install
npx prisma generate
npx prisma db push
npm run build
pm2 start dist/main.js --name memory-garden-api
pm2 save
```

---

## 4. 前端部署

```bash
cd frontend
npm install
npm run build

# ⚠️ 必须 cd 到前端目录后再 pm2 start，否则 PM2 找不到 package.json
cd /path/to/frontend
PORT=3004 pm2 start npm --name memory-garden-web -- run start
pm2 save
```

---

## 5. Nginx 反向代理

```nginx
server {
    listen 443 ssl http2;
    server_name weisu.space;

    # SSL 证书配置（使用 Let's Encrypt 或云服务商证书）
    ssl_certificate     /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;

    # 后端 API
    location /api {
        proxy_pass http://127.0.0.1:3003;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 上传文件
    location /uploads {
        proxy_pass http://127.0.0.1:3003;
        proxy_set_header Host $host;
    }

    # 前端页面（⚠️ 注意关掉 proxy_cache，否则更新后看不到变化）
    location / {
        proxy_pass http://127.0.0.1:3004;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache off;  # 动态 HTML 不进缓存
    }
}

# HTTP → HTTPS 重定向
server {
    listen 80;
    server_name weisu.space;
    return 301 https://$host$request_uri;
}
```

---

## 6. 常见问题与踩坑记录

### PM2 启动报 `ENOENT package.json`

**症状：** `pm2 list` 显示进程状态 errored，日志提示找不到 `package.json`。

**根因：** PM2 默认从 SSH 登录时所在目录启动，如果不能在前端目录下就无法找到 `package.json`。

**修复：** 必须先 `cd` 到前端目录再执行 `pm2 start`。

```bash
cd /path/to/frontend && PORT=3004 pm2 start npm --name memory-garden-web -- run start
```

### Nginx 代理缓存旧内容，更新后看不到

**症状：** 服务端构建已完成、`curl localhost:3004` 返回新内容，但通过域名访问仍是旧页面。

**根因：** Nginx 开启了 `proxy_cache`，缓存了旧的 HTML 页面。

**修复（每次部署后执行）：**

```bash
sudo rm -rf /path/to/nginx/proxy_cache_dir/* && sudo nginx -s reload
```

**永久方案：** 在 Nginx 配置的 `location /` 中添加 `proxy_cache off;`（见上方配置示例）。

### 部署成功但用户浏览器看不到新版

**症状：** 服务端一切正常，用户刷新仍是旧版。

**根因：** 前端使用 `sessionStorage` 存储入场动画状态，以及 `localStorage` 存储访客身份，这些缓存导致用户看到的是旧版交互流程。

**告知用户：**
- 用**无痕窗口**访问测试最简单。
- 或打开控制台执行：
  ```js
  sessionStorage.clear();
  localStorage.removeItem('memgarden_guest');
  location.reload();
  ```

### rsync 上传不要包含 `.next` 目录

如果在不同架构（如 macOS arm → Linux x86）之间 rsync 部署，务必排除 `.next`，由服务器本地重新 `npm run build`：

```bash
rsync -avz --exclude='node_modules' --exclude='.next' ./ user@your-server:/path/to/frontend/
```

### PM2 出现多个同名进程

**根因：** 每次没有 `pm2 delete` 就直接 `pm2 start`，PM2 会创建新的进程 ID。

**修复：** 始终先删除再启动：

```bash
pm2 delete memory-garden-web 2>/dev/null
cd /path/to/frontend && PORT=3004 pm2 start npm --name memory-garden-web -- run start
pm2 save
```

### 验证部署生效（三层验证）

部署后做这三层确认，缺一不可：

```bash
# 第 1 层：构建产物包含新代码
grep -rl '某段新文案' /path/to/frontend/.next/static/chunks/app/ | head -3

# 第 2 层：localhost 返回的 chunk 哈希
curl -s http://localhost:3004 | grep -oE 'static/chunks/[a-zA-Z0-9_-]+\.js' | sort -u

# 第 3 层：域名返回的 chunk 哈希必须和第 2 层一致
curl -sk https://weisu.space | grep -oE 'static/chunks/[a-zA-Z0-9_-]+\.js' | sort -u
```

如果第 2、3 层不一致，**100% 是 Nginx 代理缓存还没有清除**。

---

## 7. 日常维护命令

```bash
# 查看进程状态
pm2 list

# 查看日志
pm2 logs memory-garden-api
pm2 logs memory-garden-web

# 重启
pm2 restart all

# 保存进程列表（服务器重启后自动恢复）
pm2 save

# 设置开机自启
pm2 startup
```

---

## 8. 数据安全

- 定期备份 MySQL 数据库：`mysqldump -u root -p memory_garden > backup.sql`
- 上传文件目录 `backend/uploads/` 也需要备份
- 不要让 `backend/.env` 进入 Git 仓库（已配置 `.gitignore`）
- 服务器上不要使用默认的 JWT_SECRET，务必自行生成