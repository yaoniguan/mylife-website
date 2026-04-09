# API 文档（MVP）

Base URL: `http://localhost:4000/api`

## Auth
- `POST /auth/login`
- `GET /auth/me`

## Public
- `GET /health`
- `GET /home/summary`
- `GET /showcase`
- `GET /notes`
- `GET /notes/:id`
- `POST /notes/:id/verify-password`
- `GET /albums`
- `GET /albums/:id`
- `POST /albums/:id/verify-password`
- `GET /todos`

## Admin（Bearer Token）
- `GET/POST /admin/notes`
- `PUT/DELETE /admin/notes/:id`
- `GET/POST /admin/albums`
- `PUT/DELETE /admin/albums/:id`
- `POST /admin/albums/:id/photos`（form-data: `file`）
- `DELETE /admin/photos/:id`
- `GET/POST /admin/todos`
- `PUT/DELETE /admin/todos/:id`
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
