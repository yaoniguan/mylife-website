import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import type { Note } from "../types";

export function NotesPage() {
  const [items, setItems] = useState<Note[]>([]);

  useEffect(() => {
    api.get<Note[]>("/notes").then(setItems).catch(console.error);
  }, []);

  return (
    <PageTransition>
      <h1 className="section-title">笔记</h1>
      <div className="grid grid-3">
        {items.map((note) => (
          <Link key={note.id} to={`/notes/${note.id}`} className="card">
            <strong>{note.title}</strong>
            <p>{note.category}</p>
            <small>{note.hasPassword ? "需要密码" : "公开"}</small>
          </Link>
        ))}
      </div>
    </PageTransition>
  );
}
