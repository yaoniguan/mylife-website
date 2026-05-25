import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import type { Note } from "../types";

function formatDate(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
}

export function NotesPage() {
  const [items, setItems] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState<"ALL" | "LIFE" | "STUDY">("ALL");
  const [tagFilter, setTagFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"publishedAt" | "updatedAt" | "createdAt">("publishedAt");

  useEffect(() => {
    setLoading(true);
    setError("");
    const query = new URLSearchParams({ sortBy, order: "desc" });
    if (category !== "ALL") query.set("category", category);
    if (tagFilter !== "ALL") query.set("tag", tagFilter);

    api
      .get<Note[]>(`/notes?${query.toString()}`)
      .then(setItems)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, [category, tagFilter, sortBy]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    items.forEach((note) => note.tags.forEach((tag) => set.add(tag)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "zh-CN"));
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter((note) => {
      const title = note.title.toLowerCase();
      const summary = (note.summary ?? "").toLowerCase();
      return title.includes(q) || summary.includes(q);
    });
  }, [items, keyword]);

  return (
    <PageTransition>
      <h1 className="section-title">笔记</h1>
      <p className="page-subtitle">按分类、标签和时间筛选你的公开笔记。</p>

      <section className="card" style={{ display: "grid", gap: 12 }}>
        <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          <label>
            关键词
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="搜索标题或摘要" />
          </label>

          <label>
            分类
            <select value={category} onChange={(e) => setCategory(e.target.value as "ALL" | "LIFE" | "STUDY")}>
              <option value="ALL">全部</option>
              <option value="LIFE">生活</option>
              <option value="STUDY">学习</option>
            </select>
          </label>

          <label>
            标签
            <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}>
              <option value="ALL">全部</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </label>

          <label>
            排序
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "publishedAt" | "updatedAt" | "createdAt")}>
              <option value="publishedAt">按发布时间</option>
              <option value="updatedAt">按更新时间</option>
              <option value="createdAt">按创建时间</option>
            </select>
          </label>
        </div>
      </section>

      {loading ? <p>加载中...</p> : null}
      {error ? <p className="error-text">{error}</p> : null}

      {!loading && !error ? (
        <div className="grid grid-3">
          {filteredItems.map((note) => (
            <Link key={note.id} to={`/notes/${note.id}`} className="card card-inner">
              <strong>{note.title}</strong>
              <p>{note.summary?.trim() ? note.summary : "暂无摘要"}</p>
              <small>{note.category === "LIFE" ? "生活" : "学习"}</small>
              <small>更新：{formatDate(note.updatedAt)}</small>
              <small>{note.hasPassword ? "需要密码" : "公开"}</small>
              {note.tags.length ? <small>标签：{note.tags.join(" / ")}</small> : <small>标签：无</small>}
            </Link>
          ))}
          {!filteredItems.length ? <p>暂无符合条件的笔记。</p> : null}
        </div>
      ) : null}
    </PageTransition>
  );
}
