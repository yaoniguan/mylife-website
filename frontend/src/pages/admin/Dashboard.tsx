import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageTransition } from "../../components/animations/PageTransition";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import type { AdminStats } from "../../types";

export function AdminDashboardPage() {
  const token = useAuthStore((s) => s.token);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    api.get<AdminStats>("/admin/stats", token).then(setStats).catch((e) => setError((e as Error).message));
  }, [token]);

  return (
    <PageTransition>
      <h1 className="section-title">后台仪表盘</h1>
      <p className="page-subtitle">集中查看站点内容规模与管理入口。</p>
      {error ? <p className="error-text">{error}</p> : null}

      <div className="grid grid-3">
        <article className="card card-inner">
          <strong>笔记</strong>
          <p>总数：{stats?.notesTotal ?? "-"}</p>
          <p>已发布：{stats?.notesPublished ?? "-"}</p>
        </article>
        <article className="card card-inner">
          <strong>待办</strong>
          <p>总数：{stats?.todosTotal ?? "-"}</p>
          <p>完成率：{stats?.todoCompletionRate ?? "-"}%</p>
        </article>
        <article className="card card-inner">
          <strong>相册</strong>
          <p>相册数：{stats?.albumsTotal ?? "-"}</p>
          <p>照片数：{stats?.photosTotal ?? "-"}</p>
        </article>
        <article className="card card-inner">
          <strong>Showcase</strong>
          <p>书籍：{stats?.booksTotal ?? "-"}</p>
          <p>视频：{stats?.videosTotal ?? "-"}</p>
        </article>
      </div>

      <section className="card card-section">
        <h2 className="card-title">管理入口</h2>
        <div className="grid grid-3">
          <Link className="card card-inner" to="/admin/notes">笔记管理</Link>
          <Link className="card card-inner" to="/admin/todos">待办管理</Link>
          <Link className="card card-inner" to="/admin/albums">相册管理</Link>
          <Link className="card card-inner" to="/admin/showcase">Showcase 管理</Link>
        </div>
      </section>
    </PageTransition>
  );
}
