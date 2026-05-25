# MyLife 技术架构（当前实现）

## 1. 技术栈

### 前端
- React 18 + TypeScript + Vite
- React Router
- Framer Motion
- Zustand

### 后端
- Express + TypeScript
- Prisma ORM + MySQL
- JWT + bcryptjs
- Multer + Sharp（上传与缩略图）

## 2. 项目结构

- `mylife-websitecode/frontend`：前端 SPA
- `mylife-websitecode/backend`：后端 API
- `mylife-websitecode/scripts`：清理脚本

## 3. API 分层

- `/api`：公共只读接口
- `/api/auth`：登录与鉴权相关
- `/api/admin`：后台管理接口（需 Bearer Token）

## 4. 认证流程

1. 管理员调用 `POST /api/auth/login`
2. 后端校验用户名密码后返回 JWT
3. 前端保存 token（localStorage）
4. 后续后台接口通过 `Authorization: Bearer <token>` 访问

## 5. 文件上传策略

- 存储目录：`backend/uploads`
- 访问路径：`/uploads/*`
- 图片上传：内存接收 + 保存原图 + 生成缩略图
- 视频上传：内存接收 + 存储到 `uploads/videos`

## 6. 数据访问

- Prisma Schema：`backend/prisma/schema.prisma`
- 开发迁移：`prisma migrate dev`
- 生成客户端：`prisma generate`

## 7. 运行方式

- 根目录并行启动：`pnpm dev`
- 前端：`http://localhost:5173`
- 后端：`http://localhost:4000`
