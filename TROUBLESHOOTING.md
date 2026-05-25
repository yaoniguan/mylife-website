# 常见问题排查（Troubleshooting）

## 1. `node` / `pnpm` 命令找不到

现象：`CommandNotFoundException`

处理：
1. 安装 Node.js LTS。
2. 重新打开终端。
3. 执行 `npm i -g pnpm`。
4. 再次执行 `node -v`、`pnpm -v`。

## 2. 数据库连接失败（Prisma 报错）

现象：`P1001` 或连接超时。

检查：
- MySQL 服务是否启动。
- `backend/.env` 的 `DATABASE_URL` 用户名/密码/端口/库名是否正确。
- 本机防火墙是否拦截本地 3306。

## 3. `prisma migrate` 失败

常见原因：
- 数据库权限不足。
- 目标库不存在。
- 迁移历史与现有库结构冲突。

建议：
1. 先确认库可连接。
2. 开发环境可新建干净数据库后重新迁移。
3. 重新执行：
   - `pnpm --filter backend prisma:generate`
   - `pnpm --filter backend prisma:migrate --name init_local`

## 4. 前端启动了但页面空白

检查：
- 后端是否同时启动在 `:4000`。
- `frontend/.env` 的 `VITE_API_BASE_URL` 是否指向 `http://localhost:4000/api`。
- 浏览器控制台是否有接口 4xx/5xx 报错。

## 5. 后台登录失败

检查：
- 是否执行过 `pnpm --filter backend seed:admin`。
- `.env` 是否修改了 `ADMIN_USERNAME` / `ADMIN_PASSWORD`。
- 本地存量 token 可先清理（浏览器 localStorage 中 `mylife_token`）。

## 6. 上传图片/视频失败

检查：
- 图片仅支持 `jpeg/png/webp`，视频支持 `mp4/webm/mov`。
- 文件大小是否超过限制（默认图片 10MB、视频 100MB）。
- 后端 `UPLOAD_DIR` 目录是否可写。

## 7. 页面出现乱码

处理建议：
1. 确保文件编码统一为 UTF-8。
2. 编辑器编码设置为 UTF-8。
3. 终端与编辑器不要混用 GBK 保存。
4. 如历史文案已损坏，需人工替换为正确文本。
