import { FormEvent, useEffect, useState } from "react";
import { PageTransition } from "../../components/animations/PageTransition";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import type { Note } from "../../types";

export function AdminNotesPage() {
  const token = useAuthStore((s) => s.token);
  const [items, setItems] = useState<Note[]>([]);
  const [title, setTitle] = useState("");

  const load = () => {
    if (!token) return;
    api.get<Note[]>("/admin/notes", token).then(setItems).catch(console.error);
  };

  useEffect(() => { load(); }, [token]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await api.post("/admin/notes", {
      title,
      content: `<p>${title}</p>`,
      category: "LIFE",
      status: "PUBLISHED",
      tags: ["mvp"],
    }, token);
    setTitle("");
    load();
  };

  const remove = async (id: number) => {
    if (!token) return;
    await api.del(`/admin/notes/${id}`, token);
    load();
  };

  return (
    <PageTransition>
      <h1 className="section-title">笔记管理</h1>
      <form className="card" onSubmit={create}>
        <label>标题<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <button className="btn">新增笔记</button>
      </form>
      <div className="grid">
        {items.map((item) => (
          <article className="card" key={item.id}>
            <strong>{item.title}</strong>
            <p>{item.status}</p>
            <button className="btn secondary" onClick={() => remove(item.id)}>删除</button>
          </article>
        ))}
      </div>
    </PageTransition>
  );
}
