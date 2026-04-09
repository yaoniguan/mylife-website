import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

export function Header() {
  const { token, logout } = useAuthStore();

  return (
    <header>
      <div className="container nav">
        <strong>MyLife</strong>
        <nav className="nav-links">
          <NavLink to="/">首页</NavLink>
          <NavLink to="/notes">笔记</NavLink>
          <NavLink to="/albums">相册</NavLink>
          <NavLink to="/todos">待办</NavLink>
          <NavLink to="/admin">后台</NavLink>
          {token ? <button className="btn secondary" onClick={logout}>退出</button> : null}
        </nav>
      </div>
    </header>
  );
}
