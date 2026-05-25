import { useEffect, useMemo, useState } from "react";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import type { CalendarDaySummary, Todo } from "../types";

function toDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

function stripTime(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDate(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function buildCalendarDays(monthCursor: Date): Date[] {
  const first = startOfMonth(monthCursor);
  const startWeekday = first.getDay();
  const start = new Date(first);
  start.setDate(first.getDate() - startWeekday);

  return Array.from({ length: 42 }).map((_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

function occursOnDate(todo: Todo, targetDate: Date): boolean {
  const due = stripTime(new Date(todo.dueDate));
  const target = stripTime(targetDate);
  if (Number.isNaN(due.getTime()) || Number.isNaN(target.getTime())) return false;
  if (target < due) return false;

  switch (todo.repeatType) {
    case "NONE":
      return isSameDate(due, target);
    case "DAILY":
      return true;
    case "WEEKLY":
      return due.getDay() === target.getDay();
    case "MONTHLY":
      return due.getDate() === target.getDate();
    case "YEARLY":
      return due.getDate() === target.getDate() && due.getMonth() === target.getMonth();
    default:
      return false;
  }
}

function dueLabel(value: string): string {
  const due = new Date(value);
  if (Number.isNaN(due.getTime())) return "-";
  return due.toLocaleDateString();
}

export function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [monthCursor, setMonthCursor] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => stripTime(new Date()));

  const [status, setStatus] = useState<"all" | "open" | "done">("all");
  const [priority, setPriority] = useState<"ALL" | "P1" | "P2" | "P3" | "P4">("ALL");
  const [tag, setTag] = useState("ALL");

  const monthRange = useMemo(
    () => ({
      from: toDateInput(startOfMonth(monthCursor)),
      to: toDateInput(endOfMonth(monthCursor)),
    }),
    [monthCursor],
  );

  const topLevelTodos = useMemo(() => todos.filter((item) => !item.parentId), [todos]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    todos.forEach((todo) => todo.tags.forEach((item) => set.add(item)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "zh-CN"));
  }, [todos]);

  const calendarDays = useMemo(() => buildCalendarDays(monthCursor), [monthCursor]);

  const daySummaries = useMemo(() => {
    const map = new Map<string, CalendarDaySummary>();
    calendarDays.forEach((day) => {
      const dayKey = toDateInput(day);
      const dayTasks = topLevelTodos.filter((todo) => occursOnDate(todo, day));
      map.set(dayKey, {
        date: dayKey,
        total: dayTasks.length,
        completed: dayTasks.filter((todo) => todo.isCompleted).length,
      });
    });
    return map;
  }, [calendarDays, topLevelTodos]);

  const selectedDayTodos = useMemo(() => topLevelTodos.filter((todo) => occursOnDate(todo, selectedDate)), [topLevelTodos, selectedDate]);

  const selectedSummary = useMemo(() => {
    const total = selectedDayTodos.length;
    const completed = selectedDayTodos.filter((todo) => todo.isCompleted).length;
    return { total, completed };
  }, [selectedDayTodos]);

  const loadTodos = async () => {
    setLoading(true);
    setError("");
    try {
      const query = new URLSearchParams({
        status,
        sortBy: "dueDate",
        order: "asc",
        from: monthRange.from,
        to: monthRange.to,
      });
      if (priority !== "ALL") query.set("priority", priority);
      if (tag !== "ALL") query.set("tag", tag);

      const data = await api.get<Todo[]>(`/todos?${query.toString()}`);
      setTodos(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTodos().catch(() => undefined);
  }, [status, priority, tag, monthRange.from, monthRange.to]);

  return (
    <PageTransition>
      <h1 className="section-title">待办日历</h1>
      <p className="page-subtitle">当前页面仅提供浏览和筛选，任务维护请在后台进行。</p>

      <section className="card" style={{ display: "grid", gap: 12 }}>
        <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          <label>
            状态
            <select value={status} onChange={(e) => setStatus(e.target.value as "all" | "open" | "done")}>
              <option value="all">全部</option>
              <option value="open">未完成</option>
              <option value="done">已完成</option>
            </select>
          </label>
          <label>
            优先级
            <select value={priority} onChange={(e) => setPriority(e.target.value as "ALL" | "P1" | "P2" | "P3" | "P4")}>
              <option value="ALL">全部</option>
              <option value="P1">P1</option>
              <option value="P2">P2</option>
              <option value="P3">P3</option>
              <option value="P4">P4</option>
            </select>
          </label>
          <label>
            标签
            <select value={tag} onChange={(e) => setTag(e.target.value)}>
              <option value="ALL">全部</option>
              {allTags.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {error ? <p className="error-text">{error}</p> : null}
      {loading ? <p>加载中...</p> : null}

      {!loading ? (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", alignItems: "start" }}>
          <section className="card" style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <button className="btn secondary" type="button" onClick={() => setMonthCursor((prev) => startOfMonth(new Date(prev.getFullYear(), prev.getMonth() - 1, 1)))}>
                上月
              </button>
              <button
                className="btn secondary"
                type="button"
                onClick={() => {
                  const now = new Date();
                  setMonthCursor(startOfMonth(now));
                  setSelectedDate(stripTime(now));
                }}
              >
                今天
              </button>
              <strong>
                {monthCursor.getFullYear()} 年 {monthCursor.getMonth() + 1} 月
              </strong>
              <button className="btn secondary" type="button" onClick={() => setMonthCursor((prev) => startOfMonth(new Date(prev.getFullYear(), prev.getMonth() + 1, 1)))}>
                下月
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
              {["日", "一", "二", "三", "四", "五", "六"].map((week) => (
                <strong key={week} style={{ textAlign: "center", fontSize: 12 }}>
                  {week}
                </strong>
              ))}

              {calendarDays.map((day) => {
                const key = toDateInput(day);
                const summary = daySummaries.get(key);
                const isCurrentMonth = day.getMonth() === monthCursor.getMonth();
                const isSelected = isSameDate(day, selectedDate);

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedDate(stripTime(day))}
                    style={{
                      border: isSelected ? "2px solid #6b7f7a" : "1px solid #ddd8cf",
                      borderRadius: 10,
                      minHeight: 74,
                      padding: 8,
                      background: "#fff",
                      textAlign: "left",
                      opacity: isCurrentMonth ? 1 : 0.45,
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ fontSize: 12, marginBottom: 6 }}>{day.getDate()}</div>
                    <div style={{ fontSize: 11, color: "#666" }}>总：{summary?.total ?? 0}</div>
                    <div style={{ fontSize: 11, color: "#666" }}>完成：{summary?.completed ?? 0}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card" style={{ display: "grid", gap: 12 }}>
            <h2 className="card-title" style={{ margin: 0 }}>
              {selectedDate.toLocaleDateString()} · 任务 {selectedSummary.completed}/{selectedSummary.total}
            </h2>

            <div className="grid" style={{ gap: 10 }}>
              {selectedDayTodos.map((todo) => {
                const subtasks = todos.filter((item) => item.parentId === todo.id);
                return (
                  <article className="card card-inner" key={todo.id}>
                    <strong>{todo.title}</strong>
                    <p>{todo.description || "-"}</p>
                    <small>{todo.isCompleted ? "已完成" : "未完成"} · {todo.repeatType}</small>
                    <small>优先级：{todo.priority} · 到期：{dueLabel(todo.dueDate)}</small>
                    <small>{todo.tags.length ? `标签：${todo.tags.join(" / ")}` : "标签：无"}</small>

                    {subtasks.length ? (
                      <div style={{ marginTop: 10, display: "grid", gap: 6 }}>
                        {subtasks.map((sub) => (
                          <div key={sub.id} className="card" style={{ padding: 10 }}>
                            <strong style={{ fontSize: 14 }}>{sub.title}</strong>
                            <small style={{ display: "block" }}>
                              {sub.isCompleted ? "已完成" : "未完成"} · {sub.priority}
                            </small>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </article>
                );
              })}
              {!selectedDayTodos.length ? <p>该日期暂无任务。</p> : null}
            </div>
          </section>
        </div>
      ) : null}
    </PageTransition>
  );
}
