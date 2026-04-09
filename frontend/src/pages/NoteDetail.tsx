import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import type { Note } from "../types";

export function NoteDetailPage() {
  const { id } = useParams();
  const noteId = Number(id);
  const [note, setNote] = useState<Note | null>(null);
  const [error, setError] = useState<string>("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    api.get<Note>(`/notes/${noteId}`).then(setNote).catch((e) => setError(e.message));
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

  if (note) {
    return (
      <PageTransition>
        <h1 className="section-title">{note.title}</h1>
        <article className="card" dangerouslySetInnerHTML={{ __html: note.content }} />
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <h1 className="section-title">笔记详情</h1>
      <p>{error || "加载中..."}</p>
      <form className="card" onSubmit={verify}>
        <label>内容密码<input value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn" type="submit">验证并查看</button>
      </form>
    </PageTransition>
  );
}
