import { FormEvent, useEffect, useMemo, useState } from "react";
import { PageTransition } from "../../components/animations/PageTransition";
import { AdminBackLink } from "../../components/ui/AdminBackLink";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Toast } from "../../components/ui/Toast";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import type { PaginatedResponse, Todo, TodoBatchActionPayload } from "../../types";

function parseTagsInput(input: string): string[] {
  return input.split(",").map((item) => item.trim()).filter(Boolean);
}

export function AdminTodosPage() {
  const token = useAuthStore((s) => s.token);

  const [result, setResult] = useState<PaginatedResponse<Todo>>({ items: [], total: 0, page: 1, pageSize: 20, totalPages: 1 });
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "done">("all");
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | "P1" | "P2" | "P3" | "P4">("ALL");
  const [tagFilter, setTagFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortBy, setSortBy] = useState<"dueDate" | "priority" | "createdAt" | "title">("dueDate");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [batchRescheduleDate, setBatchRescheduleDate] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"P1" | "P2" | "P3" | "P4">("P3");
  const [tagsInput, setTagsInput] = useState("");
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [repeatType, setRepeatType] = useState<"NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY">("NONE");
  const [parentId, setParentId] = useState<number | "">("");

  const [pendingDelete, setPendingDelete] = useState<Todo | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);

  const load = async (nextPage = page) => {
    if (!token) return;
    const query = new URLSearchParams({
      page: String(nextPage),
      pageSize: "20",
      status: statusFilter,
      sortBy,
      order,
    });
    if (keyword.trim()) query.set("keyword", keyword.trim());
    if (priorityFilter !== "ALL") query.set("priority", priorityFilter);
    if (tagFilter.trim()) query.set("tag", tagFilter.trim());
    if (fromDate) query.set("from", fromDate);
    if (toDate) query.set("to", toDate);

    const data = await api.get<PaginatedResponse<Todo>>(`/admin/todos?${query.toString()}`, token);
    setResult(data);
    setPage(data.page);
  };

  useEffect(() => {
    load(1).catch((error) => setToast({ message: (error as Error).message, tone: "error" }));
  }, [token, statusFilter, priorityFilter, sortBy, order]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    result.items.forEach((item) => item.tags.forEach((tag) => set.add(tag)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "zh-CN"));
  }, [result.items]);

  const topLevelTodos = useMemo(() => result.items.filter((item) => !item.parentId), [result.items]);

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

  const runBatch = async (payload: TodoBatchActionPayload) => {
    if (!token || !selectedIds.length) return;
    try {
      setSubmitting(true);
      await api.patch("/admin/todos/batch", payload, token);
      setSelectedIds([]);
      await load(page);
      setToast({ message: "批量操作完成", tone: "success" });
    } catch (error) {
      setToast({ message: (error as Error).message, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      setSubmitting(true);
      await api.post(
        "/admin/todos",
        {
          title,
          description: description.trim() || null,
          category: "LIFE",
          priority,
          tags: parseTagsInput(tagsInput),
          dueDate,
          repeatType,
          parentId: parentId === "" ? null : parentId,
        },
        token,
      );
      setTitle("");
      setDescription("");
      setTagsInput("");
      setParentId("");
      setRepeatType("NONE");
      await load(page);
      setToast({ message: "待办已创建", tone: "success" });
    } catch (error) {
      setToast({ message: (error as Error).message, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const toggle = async (todo: Todo) => {
    if (!token) return;
    try {
      setSubmitting(true);
      await api.put(`/admin/todos/${todo.id}`, { isCompleted: !todo.isCompleted }, token);
      await load(page);
      setToast({ message: "状态已更新", tone: "success" });
    } catch (error) {
      setToast({ message: (error as Error).message, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!token || !pendingDelete) return;
    try {
      setDeleting(true);
      await api.del(`/admin/todos/${pendingDelete.id}`, token);
      await load(page);
      setToast({ message: `已删除待办：${pendingDelete.title}`, tone: "success" });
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
      <h1 className="section-title">待办管理</h1>
      <p className="page-subtitle">先新增，再筛选和批量处理，保证高频操作连贯。</p>

      <section className="card card-section">
        <h2 className="card-title">新建待办</h2>
        <form onSubmit={create} style={{ display: "grid", gap: 12 }}>
          <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            <label>标题<input value={title} onChange={(e) => setTitle(e.target.value)} required /></label>
            <label>描述<input value={description} onChange={(e) => setDescription(e.target.value)} /></label>
            <label>
              优先级
              <select value={priority} onChange={(e) => setPriority(e.target.value as "P1" | "P2" | "P3" | "P4")}>
                <option value="P1">P1</option>
                <option value="P2">P2</option>
                <option value="P3">P3</option>
                <option value="P4">P4</option>
              </select>
            </label>
            <label>标签（逗号分隔）<input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} /></label>
            <label>截止日期<input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required /></label>
            <label>
              重复
              <select value={repeatType} onChange={(e) => setRepeatType(e.target.value as "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY")}>
                <option value="NONE">不重复</option>
                <option value="DAILY">每天</option>
                <option value="WEEKLY">每周</option>
                <option value="MONTHLY">每月</option>
                <option value="YEARLY">每年</option>
              </select>
            </label>
            <label>
              父任务（可选）
              <select value={parentId} onChange={(e) => setParentId(e.target.value ? Number(e.target.value) : "")}>
                <option value="">无</option>
                {topLevelTodos.map((item) => (
                  <option key={item.id} value={item.id}>{item.title}</option>
                ))}
              </select>
            </label>
          </div>
          <button className="btn" disabled={submitting}>{submitting ? "处理中..." : "新增待办"}</button>
        </form>
      </section>

      <section className="card card-section">
        <h2 className="card-title">筛选与批量操作</h2>
        <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          <label>关键词<input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="标题/描述" /></label>
          <label>
            状态
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | "open" | "done")}>
              <option value="all">全部</option>
              <option value="open">未完成</option>
              <option value="done">已完成</option>
            </select>
          </label>
          <label>
            优先级
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as "ALL" | "P1" | "P2" | "P3" | "P4")}>
              <option value="ALL">全部</option>
              <option value="P1">P1</option>
              <option value="P2">P2</option>
              <option value="P3">P3</option>
              <option value="P4">P4</option>
            </select>
          </label>
          <label>
            标签
            <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}>
              <option value="">全部</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          </label>
          <label>开始日期<input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} /></label>
          <label>结束日期<input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} /></label>
          <label>
            排序字段
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "dueDate" | "priority" | "createdAt" | "title")}>
              <option value="dueDate">截止日期</option>
              <option value="priority">优先级</option>
              <option value="createdAt">创建时间</option>
              <option value="title">标题</option>
            </select>
          </label>
          <label>
            排序方向
            <select value={order} onChange={(e) => setOrder(e.target.value as "asc" | "desc")}>
              <option value="asc">升序</option>
              <option value="desc">降序</option>
            </select>
          </label>
        </div>

        <div className="toolbar">
          <button className="btn" type="button" onClick={() => load(1)}>查询</button>
          <button className="btn secondary" type="button" onClick={() => { setKeyword(""); setTagFilter(""); setFromDate(""); setToDate(""); load(1); }}>重置</button>
          <button className="btn secondary" type="button" onClick={selectAllCurrent}>{selectedIds.length === result.items.length ? "取消全选" : "全选本页"}</button>
          <button className="btn secondary" type="button" onClick={() => runBatch({ action: "complete", ids: selectedIds })} disabled={!selectedIds.length || submitting}>批量完成</button>
          <button className="btn secondary" type="button" onClick={() => runBatch({ action: "uncomplete", ids: selectedIds })} disabled={!selectedIds.length || submitting}>批量取消完成</button>
          <button className="btn danger" type="button" onClick={() => runBatch({ action: "delete", ids: selectedIds })} disabled={!selectedIds.length || submitting}>批量删除</button>
        </div>

        <div className="toolbar">
          <label style={{ marginBottom: 0, minWidth: 220 }}>
            批量改期到
            <input type="date" value={batchRescheduleDate} onChange={(e) => setBatchRescheduleDate(e.target.value)} />
          </label>
          <button
            className="btn secondary"
            type="button"
            onClick={() => runBatch({ action: "reschedule", ids: selectedIds, dueDate: batchRescheduleDate })}
            disabled={!selectedIds.length || !batchRescheduleDate || submitting}
          >
            批量改期
          </button>
        </div>
      </section>

      <section className="card card-section">
        <h2 className="card-title">待办列表</h2>
        <div className="grid">
          {result.items.map((item) => {
            const subtasks = item.subtasks ?? [];
            const completed = subtasks.filter((sub) => sub.isCompleted).length;
            return (
              <article className="card card-inner" key={item.id}>
                <label style={{ marginBottom: 6 }}>
                  <input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelection(item.id)} style={{ width: "auto", marginRight: 8 }} />
                  选择
                </label>
                <strong>{item.title}</strong>
                <p>{item.description || "-"}</p>
                <small>{item.isCompleted ? "已完成" : "未完成"}</small>
                <small>优先级：{item.priority}</small>
                <small>标签：{item.tags.length ? item.tags.join(" / ") : "无"}</small>
                <small>子任务：{subtasks.length ? `${completed}/${subtasks.length}` : "无"}</small>
                <div className="toolbar" style={{ marginTop: 8 }}>
                  <button className="btn" disabled={submitting} onClick={() => toggle(item)} type="button">切换状态</button>
                  <button className="btn secondary" onClick={() => setPendingDelete(item)} type="button">删除</button>
                </div>
              </article>
            );
          })}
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
        title="确认删除这个待办？"
        description={pendingDelete ? `将删除：${pendingDelete.title}` : ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
      />

      {toast ? <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} /> : null}
    </PageTransition>
  );
}
