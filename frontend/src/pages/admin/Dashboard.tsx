import { Link } from "react-router-dom";
import { PageTransition } from "../../components/animations/PageTransition";

export function AdminDashboardPage() {
  return (
    <PageTransition>
      <h1 className="section-title">后台仪表盘</h1>
      <div className="grid grid-3">
        <Link className="card" to="/admin/notes">笔记管理</Link>
        <Link className="card" to="/admin/albums">相册管理</Link>
        <Link className="card" to="/admin/todos">待办管理</Link>
        <Link className="card" to="/admin/showcase">Showcase 管理</Link>
      </div>
    </PageTransition>
  );
}
