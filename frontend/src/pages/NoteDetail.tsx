import { FormEvent, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import type { Note } from "../types";

function estimateReadingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 250));
}

function formatDate(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString();
}

export function NoteDetailPage() {
  const { id } = useParams();
  const noteId = Number(id);
  const [note, setNote] = useState<Note | null>(null);
  const [error, setError] = useState<string>("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    api.get<Note>(`/notes/${noteId}`).then(setNote).catch((e) => setError((e as Error).message));
  }, [noteId]);

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const data = await api.post<Note>(`/notes/${noteId}/verify-password`, { password });
      setNote(data);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const readingMinutes = useMemo(() => (note ? estimateReadingMinutes(note.content) : 0), [note]);

  if (note) {
    return (
      <PageTransition>
        <h1 className="section-title">{note.title}</h1>
        <section className="card" style={{ display: "grid", gap: 8 }}>
          <small>分类：{note.category === "LIFE" ? "生活" : "学习"}</small>
          <small>阅读时长：约 {readingMinutes} 分钟</small>
          <small>更新时间：{formatDate(note.updatedAt)}</small>
          <small>{note.tags.length ? `标签：${note.tags.join(" / ")}` : "标签：无"}</small>
          {note.summary ? <p>{note.summary}</p> : null}
        </section>

        <article className="card" style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
          {note.content}
        </article>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <h1 className="section-title">笔记详情</h1>
      <p>{error || "加载中..."}</p>
      <form className="card" onSubmit={verify}>
        <label>
          内容密码
          <input value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button className="btn" type="submit">
          验证并查看
        </button>
      </form>
    </PageTransition>
  );
}
