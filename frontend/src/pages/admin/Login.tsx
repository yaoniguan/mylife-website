import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageTransition } from "../../components/animations/PageTransition";
import { useAuthStore } from "../../store/authStore";

export function LoginPage() {
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123456");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await login(username, password);
      navigate("/admin");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <PageTransition>
      <h1 className="section-title">管理员登录</h1>
      <form className="card" onSubmit={submit}>
        <label>用户名<input value={username} onChange={(e) => setUsername(e.target.value)} /></label>
        <label>密码<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error ? <p>{error}</p> : null}
        <button className="btn" type="submit">登录</button>
      </form>
    </PageTransition>
  );
}
