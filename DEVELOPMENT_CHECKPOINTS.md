# 0-1 开发检查点（含文档提醒）

## 阶段0：项目骨架
- 检查目录：`frontend/`、`backend/`、`pnpm-workspace.yaml`
- 检查 API 前缀：`/api`
- 文档提醒：
  - 查看 `DEV_GUIDE.md` 的 `1.3 项目初始化`、`1.4 Tailwind 配置`、`1.5 Framer Motion 配置`
  - 查看 `TECH_ARCHITECTURE.md` 的 `前端架构/后端架构目录结构`

## 阶段1：数据库与认证
- 检查 Prisma Schema：`backend/prisma/schema.prisma`
- 检查登录接口：`POST /api/auth/login`、`GET /api/auth/me`
- 检查管理员种子：`pnpm --filter backend seed:admin`
- 文档提醒：
  - 查看 `DEV_GUIDE.md` 的 `第二章 数据库设计与迁移`、`2.4 创建管理员账户`
  - 查看 `TECH_ARCHITECTURE.md` 的 `Prisma Schema`、`JWT 认证流程`
  - 查看 `SPEC.md` 的 `六、权限系统`、`数据字典`

## 阶段2：后端业务 API
- 笔记：`/api/notes` + `/api/admin/notes`
- 相册/照片：`/api/albums` + `/api/admin/albums` + `/api/admin/albums/:id/photos`
- 待办：`/api/todos` + `/api/admin/todos`
- 首页聚合：`/api/home/summary`
- 文档提醒：
  - 查看 `SPEC.md` 的 `二、笔记系统`、`三、相册系统`、`四、日历待办系统`
  - 查看 `TECH_ARCHITECTURE.md` 的 `文件上传策略（开发环境本地文件）`

## 阶段3：公共前端页面
- 页面：`Home / Notes / NoteDetail / Albums / AlbumDetail / Todos`
- 动画组件：`PageTransition`、`FadeInCard`
- 文档提醒：
  - 查看 `UI_DESIGN.md` 的 `首页详细设计`、`笔记页面设计`、`相册页面设计`、`待办页面设计`
  - 查看 `TECH_ARCHITECTURE.md` 的 `动画架构`、`路由配置`

## 阶段4：后台页面
- 页面：`Login / Dashboard / NotesManager / AlbumsManager / TodosManager`
- 能力：登录、增删改查、上传照片、状态切换
- 文档提醒：
  - 查看 `SPEC.md` 的 `七、管理后台`
  - 查看 `UI_DESIGN.md` 的 `登录页面设计`

## 阶段5：本地验收
- 校验：健康检查、登录、CRUD、上传、密码校验入口
- 文档提醒：
  - 查看 `SPEC.md` 的 `非功能需求（性能/安全/响应式）`
  - 查看 `DEV_GUIDE.md` 的 `第七章 测试与调试`

## 阶段6：Showcase 完善
- 数据模型：`books`、`videos`、`daily_quotes`、`featured_images`
- 公共接口：`GET /api/showcase`
- 后台接口：`/api/admin/books|videos|daily-quotes|featured-images`
- 前端：首页新增 Showcase 区块，后台新增 Showcase 管理页
- 文档提醒：
  - 查看 `SPEC.md` 的 `五、内容展示模块`
  - 查看 `UI_DESIGN.md` 的 `首页详细设计`、`动效组件库`
  - 查看 `TECH_ARCHITECTURE.md` 的 `Prisma Schema`、`文件上传策略`
