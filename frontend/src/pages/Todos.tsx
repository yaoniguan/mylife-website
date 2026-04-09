import { useEffect, useState } from "react";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import type { Todo } from "../types";

export function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);

  useEffect(() => {
    api.get<Todo[]>("/todos").then(setTodos).catch(console.error);
  }, []);

  return (
    <PageTransition>
      <h1 className="section-title">待办</h1>
      <div className="grid">
        {todos.map((todo) => (
          <article className="card" key={todo.id}>
            <strong>{todo.title}</strong>
            <p>{todo.description ?? "-"}</p>
            <small>{todo.isCompleted ? "已完成" : "未完成"} · {todo.repeatType}</small>
          </article>
        ))}
      </div>
    </PageTransition>
  );
}
