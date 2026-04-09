import { FormEvent, useEffect, useState } from "react";
import { PageTransition } from "../../components/animations/PageTransition";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import type { Todo } from "../../types";

export function AdminTodosPage() {
  const token = useAuthStore((s) => s.token);
  const [items, setItems] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");

  const load = () => {
    if (!token) return;
    api.get<Todo[]>("/admin/todos", token).then(setItems).catch(console.error);
  };

  useEffect(() => { load(); }, [token]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await api.post("/admin/todos", {
      title,
      category: "LIFE",
      dueDate: new Date().toISOString(),
      repeatType: "NONE",
    }, token);
    setTitle("");
    load();
  };

  const toggle = async (todo: Todo) => {
    if (!token) return;
    await api.put(`/admin/todos/${todo.id}`, { isCompleted: !todo.isCompleted }, token);
    load();
  };

  const remove = async (id: number) => {
    if (!token) return;
    await api.del(`/admin/todos/${id}`, token);
    load();
  };

  return (
    <PageTransition>
      <h1 className="section-title">待办管理</h1>
      <form className="card" onSubmit={create}>
        <label>标题<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <button className="btn">新增待办</button>
      </form>
      <div className="grid">
        {items.map((item) => (
          <article className="card" key={item.id}>
            <strong>{item.title}</strong>
            <p>{item.isCompleted ? "已完成" : "未完成"}</p>
            <button className="btn" onClick={() => toggle(item)}>切换状态</button>
            <button className="btn secondary" onClick={() => remove(item.id)}>删除</button>
          </article>
        ))}
      </div>
    </PageTransition>
  );
}
