# MyLife 开发指南（当前实现）

## 1. 快速开始

```powershell
cd d:\ai\mylife-website\mylife-websitecode
pnpm install
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
pnpm --filter backend prisma:generate
pnpm --filter backend prisma:migrate --name init_local
pnpm --filter backend seed:admin
pnpm --filter backend seed:demo
pnpm dev
```

## 2. 常用命令

- 启动全部：`pnpm dev`
- 单独前端：`pnpm dev:frontend`
- 单独后端：`pnpm dev:backend`
- 类型检查：`pnpm check`
- 清理：`pnpm clean`

## 3. 前端开发约定

- 数据请求统一走 `src/lib/api.ts`
- 路由在 `src/App.tsx` 维护
- 页面动画使用 `PageTransition` / `AnimateOnView`
- 全局样式统一在 `src/styles.css`

## 4. 后端开发约定

- 路由分为 `public/auth/admin`
- 接口响应统一使用 `ok/fail`
- 权限保护走 `requireAuth` 中间件
- 上传逻辑集中在 `middleware/upload.ts` + `services/storage.ts`

## 5. 数据与迁移

- Prisma schema：`backend/prisma/schema.prisma`
- 新增字段后流程：
  1. 修改 schema
  2. `prisma migrate dev`
  3. 同步接口与前端类型

## 6. 调试建议

- 优先看后端控制台错误
- 再看浏览器 Network 响应
- 接口不通先测：`GET /api/health`
- 若数据异常，先检查 seed 数据是否重复执行

## 7. 变更边界

- 本项目默认先保证后台易用性，再做前台视觉升级
- 未经确认不新增功能点或需求范围
