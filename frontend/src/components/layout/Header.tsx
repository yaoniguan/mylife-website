import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

export function Header() {
  const { token, logout } = useAuthStore();

  return (
    <header>
      <div className="container nav">
        <strong className="brand">MyLife</strong>
        <nav className="nav-links">
          <NavLink to="/">首页</NavLink>
          <NavLink to="/notes">笔记</NavLink>
          <NavLink to="/albums">相册</NavLink>
          <NavLink to="/todos">待办</NavLink>
          <NavLink to="/admin">后台</NavLink>
          {token ? (
            <button className="btn secondary" onClick={logout} type="button">
              退出登录
            </button>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
