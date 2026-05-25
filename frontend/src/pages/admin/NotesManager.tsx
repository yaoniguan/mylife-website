import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { PageTransition } from "../../components/animations/PageTransition";
import { AdminBackLink } from "../../components/ui/AdminBackLink";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Toast } from "../../components/ui/Toast";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import type { Note, PaginatedResponse } from "../../types";

const DRAFT_CACHE_KEY = "mylife_notes_editor_draft";

type EditorDraft = {
  title: string;
  summary: string;
  category: "LIFE" | "STUDY";
  tagsInput: string;
  status: "DRAFT" | "PUBLISHED";
  viewPassword: string;
  content: string;
};

const EMPTY_DRAFT: EditorDraft = {
  title: "",
  summary: "",
  category: "LIFE",
  tagsInput: "",
  status: "DRAFT",
  viewPassword: "",
  content: "",
};

function parseTagsInput(tagsInput: string): string[] {
  return tagsInput.split(",").map((item) => item.trim()).filter(Boolean);
}

function toDraft(note: Note): EditorDraft {
  return {
    title: note.title,
    summary: note.summary ?? "",
    category: note.category,
    tagsInput: note.tags.join(", "),
    status: note.status,
    viewPassword: "",
    content: note.content,
  };
}

export function AdminNotesPage() {
  const token = useAuthStore((s) => s.token);

  const [result, setResult] = useState<PaginatedResponse<Note>>({ items: [], total: 0, page: 1, pageSize: 20, totalPages: 1 });
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "DRAFT" | "PUBLISHED">("ALL");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | "LIFE" | "STUDY">("ALL");
  const [tagFilter, setTagFilter] = useState("");
  const [sortBy, setSortBy] = useState<"updatedAt" | "createdAt" | "publishedAt" | "title">("updatedAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState<EditorDraft>(EMPTY_DRAFT);
  const [preview, setPreview] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Note | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  const isEditing = selectedId !== null;

  const load = async (nextPage = page) => {
    if (!token) return;
    const query = new URLSearchParams({
      page: String(nextPage),
      pageSize: "20",
      sortBy,
      order,
    });
    if (keyword.trim()) query.set("keyword", keyword.trim());
    if (statusFilter !== "ALL") query.set("status", statusFilter);
    if (categoryFilter !== "ALL") query.set("category", categoryFilter);
    if (tagFilter.trim()) query.set("tag", tagFilter.trim());

    const data = await api.get<PaginatedResponse<Note>>(`/admin/notes?${query.toString()}`, token);
    setResult(data);
    setPage(data.page);
  };

  useEffect(() => {
    load(1).catch((error) => setToast({ message: (error as Error).message, tone: "error" }));
  }, [token, sortBy, order]);

  useEffect(() => {
    if (isEditing) return;
    try {
      const raw = localStorage.getItem(DRAFT_CACHE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<EditorDraft>;
      setDraft((prev) => ({ ...prev, ...saved }));
    } catch {
      // ignore corrupted cache
    }
  }, [isEditing]);

  useEffect(() => {
    if (isEditing) return;
    localStorage.setItem(DRAFT_CACHE_KEY, JSON.stringify(draft));
  }, [draft, isEditing]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    result.items.forEach((note) => note.tags.forEach((tag) => set.add(tag)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "zh-CN"));
  }, [result.items]);

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const selectAllCurrent = () => {
    if (selectedIds.length === result.items.length) {
      setSelectedIds([]);
      return;
    }
    setSelectedIds(result.items.map((item) => item.id));
  };

  const applyBatch = async (action: "publish" | "draft" | "delete") => {
    if (!token || !selectedIds.length) return;
    try {
      setSubmitting(true);
      await api.patch("/admin/notes/batch", { ids: selectedIds, action }, token);
      setSelectedIds([]);
      await load(page);
      setToast({ message: "批量操作完成", tone: "success" });
    } catch (error) {
      setToast({ message: (error as Error).message, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const selectForEdit = (note: Note) => {
    setSelectedId(note.id);
    setDraft(toDraft(note));
    setPreview(false);
  };

  const createNew = () => {
    setSelectedId(null);
    setDraft(EMPTY_DRAFT);
    setPreview(false);
  };

  const insertBlock = (before: string, after = "") => {
    const el = contentRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const text = draft.content;
    const selected = text.slice(start, end) || "内容";
    const next = `${text.slice(0, start)}${before}${selected}${after}${text.slice(end)}`;
    setDraft((prev) => ({ ...prev, content: next }));
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const withSubmit = async (status: "DRAFT" | "PUBLISHED") => {
    if (!token) return;
    if (!draft.title.trim() || !draft.content.trim()) {
      setToast({ message: "标题和正文不能为空", tone: "error" });
      return;
    }

    const payload = {
      title: draft.title.trim(),
      summary: draft.summary.trim() || null,
      content: draft.content,
      category: draft.category,
      tags: parseTagsInput(draft.tagsInput),
      status,
      viewPassword: draft.viewPassword.trim() || null,
    };

    try {
      setSubmitting(true);
      if (selectedId) {
        await api.put(`/admin/notes/${selectedId}`, payload, token);
        setToast({ message: "笔记已更新", tone: "success" });
      } else {
        await api.post("/admin/notes", payload, token);
        setToast({ message: status === "DRAFT" ? "草稿已保存" : "笔记已创建", tone: "success" });
      }
      await load(page);
      if (!selectedId && status === "PUBLISHED") {
        createNew();
        localStorage.removeItem(DRAFT_CACHE_KEY);
      }
    } catch (error) {
      setToast({ message: (error as Error).message, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await withSubmit(draft.status);
  };

  const confirmDelete = async () => {
    if (!token || !pendingDelete) return;
    try {
      setDeleting(true);
      await api.del(`/admin/notes/${pendingDelete.id}`, token);
      if (selectedId === pendingDelete.id) createNew();
      await load(page);
      setToast({ message: `已删除笔记：${pendingDelete.title}`, tone: "success" });
      setPendingDelete(null);
    } catch (error) {
      setToast({ message: (error as Error).message, tone: "error" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageTransition>
      <AdminBackLink />
      <h1 className="section-title">笔记管理</h1>
      <p className="page-subtitle">上方筛选与批量操作，下方编辑与列表，保持高频路径最短。</p>

      <section className="card card-section">
        <h2 className="card-title">检索与批量操作</h2>
        <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          <label>
            关键词
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="标题/摘要/正文" />
          </label>
          <label>
            状态
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "ALL" | "DRAFT" | "PUBLISHED")}>
              <option value="ALL">全部</option>
              <option value="DRAFT">草稿</option>
              <option value="PUBLISHED">已发布</option>
            </select>
          </label>
          <label>
            分类
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as "ALL" | "LIFE" | "STUDY")}>
              <option value="ALL">全部</option>
              <option value="LIFE">生活</option>
              <option value="STUDY">学习</option>
            </select>
          </label>
          <label>
            标签
            <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}>
              <option value="">全部</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </label>
          <label>
            排序字段
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "updatedAt" | "createdAt" | "publishedAt" | "title")}>
              <option value="updatedAt">更新时间</option>
              <option value="createdAt">创建时间</option>
              <option value="publishedAt">发布时间</option>
              <option value="title">标题</option>
            </select>
          </label>
          <label>
            排序方向
            <select value={order} onChange={(e) => setOrder(e.target.value as "asc" | "desc")}>
              <option value="desc">降序</option>
              <option value="asc">升序</option>
            </select>
          </label>
        </div>

        <div className="toolbar">
          <button className="btn" type="button" onClick={() => load(1)}>查询</button>
          <button
            className="btn secondary"
            type="button"
            onClick={() => {
              setKeyword("");
              setStatusFilter("ALL");
              setCategoryFilter("ALL");
              setTagFilter("");
              setPage(1);
              load(1);
            }}
          >
            重置
          </button>
          <button className="btn secondary" type="button" onClick={selectAllCurrent}>
            {selectedIds.length === result.items.length ? "取消全选" : "全选本页"}
          </button>
          <button className="btn secondary" type="button" onClick={() => applyBatch("publish")} disabled={!selectedIds.length || submitting}>批量发布</button>
          <button className="btn secondary" type="button" onClick={() => applyBatch("draft")} disabled={!selectedIds.length || submitting}>批量草稿</button>
          <button className="btn danger" type="button" onClick={() => applyBatch("delete")} disabled={!selectedIds.length || submitting}>批量删除</button>
        </div>
      </section>

      <section className="card card-section">
        <h2 className="card-title">编辑器</h2>
        <div className="toolbar">
          <button className="btn" type="button" onClick={createNew}>新建笔记</button>
          <button className="btn secondary" type="button" onClick={() => withSubmit("DRAFT")} disabled={submitting}>
            {submitting ? "处理中..." : "保存草稿"}
          </button>
          <button className="btn secondary" type="button" onClick={() => setPreview((prev) => !prev)}>
            {preview ? "返回编辑" : "预览"}
          </button>
        </div>

        <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
          <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <label>标题<input value={draft.title} onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))} required /></label>
            <label>摘要<input value={draft.summary} onChange={(e) => setDraft((prev) => ({ ...prev, summary: e.target.value }))} /></label>
            <label>
              分类
              <select value={draft.category} onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value as "LIFE" | "STUDY" }))}>
                <option value="LIFE">生活</option>
                <option value="STUDY">学习</option>
              </select>
            </label>
            <label>标签（逗号分隔）<input value={draft.tagsInput} onChange={(e) => setDraft((prev) => ({ ...prev, tagsInput: e.target.value }))} /></label>
            <label>
              状态
              <select value={draft.status} onChange={(e) => setDraft((prev) => ({ ...prev, status: e.target.value as "DRAFT" | "PUBLISHED" }))}>
                <option value="DRAFT">草稿</option>
                <option value="PUBLISHED">发布</option>
              </select>
            </label>
            <label>查看密码（可选）<input value={draft.viewPassword} onChange={(e) => setDraft((prev) => ({ ...prev, viewPassword: e.target.value }))} /></label>
          </div>

          {!preview ? (
            <>
              <div className="toolbar">
                <button className="btn secondary" type="button" onClick={() => insertBlock("# ")}>H1</button>
                <button className="btn secondary" type="button" onClick={() => insertBlock("## ")}>H2</button>
                <button className="btn secondary" type="button" onClick={() => insertBlock("**", "**")}>粗体</button>
                <button className="btn secondary" type="button" onClick={() => insertBlock("*", "*")}>斜体</button>
                <button className="btn secondary" type="button" onClick={() => insertBlock("- ")}>列表</button>
                <button className="btn secondary" type="button" onClick={() => insertBlock("> ")}>引用</button>
                <button className="btn secondary" type="button" onClick={() => insertBlock("```\n", "\n```")}>代码块</button>
                <button className="btn secondary" type="button" onClick={() => insertBlock("\n---\n")}>分隔线</button>
              </div>
              <label>
                正文
                <textarea ref={contentRef} value={draft.content} onChange={(e) => setDraft((prev) => ({ ...prev, content: e.target.value }))} rows={14} required />
              </label>
            </>
          ) : (
            <article className="card card-inner" style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{draft.content || "暂无内容"}</article>
          )}

          <button className="btn" disabled={submitting}>{submitting ? "处理中..." : isEditing ? "保存修改" : "创建笔记"}</button>
        </form>
      </section>

      <section className="card card-section">
        <h2 className="card-title">笔记列表</h2>
        <div className="grid">
          {result.items.map((item) => (
            <article className="card card-inner" key={item.id}>
              <label style={{ marginBottom: 6 }}>
                <input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelection(item.id)} style={{ width: "auto", marginRight: 8 }} />
                选择
              </label>
              <strong>{item.title}</strong>
              <p>{item.summary?.trim() || "暂无摘要"}</p>
              <small>{item.status === "PUBLISHED" ? "已发布" : "草稿"}</small>
              <small>标签：{item.tags.length ? item.tags.join(" / ") : "无"}</small>
              <div className="toolbar" style={{ marginTop: 8 }}>
                <button className="btn" type="button" onClick={() => selectForEdit(item)}>编辑</button>
                <button className="btn secondary" type="button" onClick={() => setPendingDelete(item)}>删除</button>
              </div>
            </article>
          ))}
        </div>

        <div className="pagination-row">
          <small>共 {result.total} 条，第 {result.page}/{result.totalPages} 页</small>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn secondary" type="button" onClick={() => load(Math.max(1, page - 1))} disabled={page <= 1}>上一页</button>
            <button className="btn secondary" type="button" onClick={() => load(Math.min(result.totalPages, page + 1))} disabled={page >= result.totalPages}>下一页</button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="确认删除这篇笔记？"
        description={pendingDelete ? `将删除：${pendingDelete.title}` : ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
      />

      {toast ? <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} /> : null}
    </PageTransition>
  );
}
