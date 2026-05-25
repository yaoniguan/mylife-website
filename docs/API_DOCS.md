# API 文档（MVP）

Base URL: `http://localhost:4000/api`

## Auth
- `POST /auth/login`
- `GET /auth/me`

## Public
- `GET /health`
- `GET /home/summary`
- `GET /showcase`
- `GET /notes?category&tag&sortBy&order`
- `GET /notes/:id`
- `POST /notes/:id/verify-password`
- `GET /albums`
- `GET /albums/:id`
- `POST /albums/:id/verify-password`
- `GET /todos?status&priority&tag&from&to&sortBy&order`

## 前台交互约束（当前版本）
- 公共前台页面仅提供“检索 + 查看”能力（只读）。
- 新增/编辑/删除/改期等写操作仅在后台管理接口中进行。
- 演示数据由本地脚本生成，仅用于开发环境页面展示。

## Admin（Bearer Token）
- `GET /admin/stats`
- `GET/POST /admin/notes?keyword&status&category&tag&sortBy&order&page&pageSize`
- `PUT/DELETE /admin/notes/:id`
- `PATCH /admin/notes/batch`（`publish|draft|delete`）
- `GET/POST /admin/albums`
- `PUT/DELETE /admin/albums/:id`
- `POST /admin/albums/:id/cover`（form-data: `file`）
- `POST /admin/albums/:id/photos`（form-data: `file`）
- `DELETE /admin/photos/:id`
- `GET/POST /admin/todos?keyword&status&priority&tag&from&to&sortBy&order&page&pageSize`
- `PUT/DELETE /admin/todos/:id`
- `PATCH /admin/todos/batch`（`complete|uncomplete|delete|reschedule`）
- `GET/POST /admin/books`
- `PUT/DELETE /admin/books/:id`
- `GET/POST /admin/videos`
- `PUT/DELETE /admin/videos/:id`
- `POST /admin/videos/upload`（form-data: `file`）
- `GET/POST /admin/daily-quotes`
- `PUT/DELETE /admin/daily-quotes/:id`
- `GET/POST /admin/featured-images`
- `PUT/DELETE /admin/featured-images/:id`
- `POST /admin/featured-images/upload`（form-data: `file`）

## 本地上传
- 文件静态路径：`/uploads/*`
- 存储目录：`backend/uploads`

## M1 字段补充
- Note: `summary`（可选）
- Todo: `priority(P1-P4)`、`tags`（字符串数组）

## 分页返回结构（Admin Notes/Todos）
```json
{
  "items": [],
  "total": 0,
  "page": 1,
  "pageSize": 20,
  "totalPages": 1
}
```
