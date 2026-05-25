# 本地启动 SOP（MyLife Website）

适用目录：`mylife-websitecode/`

## 1. 环境前置检查

在 PowerShell 执行：

```powershell
node -v
pnpm -v
git --version
mysql --version
```

建议版本：
- Node.js：20.x LTS 或 22.x LTS
- pnpm：9+
- MySQL：8.x

如果 `pnpm` 不存在：

```powershell
npm i -g pnpm
```

## 2. 安装依赖

```powershell
cd d:\ai\mylife-website\mylife-websitecode
pnpm install
```

## 3. 配置环境变量

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

重点检查：
- `backend/.env` 的 `DATABASE_URL` 是否指向你的本地 MySQL。
- `frontend/.env` 默认 `VITE_API_BASE_URL=http://localhost:4000/api`。

## 4. 初始化数据库

```powershell
pnpm --filter backend prisma:generate
pnpm --filter backend prisma:migrate --name init_local
pnpm --filter backend seed:admin
pnpm --filter backend seed:demo
```

## 5. 启动前后端

```powershell
pnpm dev
```

默认地址：
- 前端首页：http://localhost:5173
- 后台登录：http://localhost:5173/admin/login
- 健康检查：http://localhost:4000/api/health
- Showcase API：http://localhost:4000/api/showcase

默认后台账号（来自 `backend/.env`）：
- 用户名：`admin`
- 密码：`admin123456`

## 6. 启动验收清单

- 浏览器打开首页与后台登录页均正常。
- 请求 `GET /api/health` 返回 `success: true`。
- 后台登录成功，可进入仪表盘。
- 首页能看到 Showcase 内容（图片/书籍/视频/寄语）。

## 7. 停止服务

在运行窗口按 `Ctrl + C`。
