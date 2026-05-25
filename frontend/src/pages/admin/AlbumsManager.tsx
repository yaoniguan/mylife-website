import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { PageTransition } from "../../components/animations/PageTransition";
import { AdminBackLink } from "../../components/ui/AdminBackLink";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { Toast } from "../../components/ui/Toast";
import { api } from "../../lib/api";
import { resolveAssetUrl } from "../../lib/assets";
import { useAuthStore } from "../../store/authStore";
import type { Album, Photo } from "../../types";

export function AdminAlbumsPage() {
  const token = useAuthStore((s) => s.token);
  const [items, setItems] = useState<Album[]>([]);
  const [keyword, setKeyword] = useState("");
  const [name, setName] = useState("");

  const [albumId, setAlbumId] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const [coverAlbumId, setCoverAlbumId] = useState<number | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const [pendingDelete, setPendingDelete] = useState<Album | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);

  const load = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await api.get<Album[]>("/admin/albums", token);
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load().catch((error) => setToast({ message: (error as Error).message, tone: "error" }));
  }, [token]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      setSubmitting(true);
      await api.post("/admin/albums", { name, description: "MVP 相册" }, token);
      setName("");
      await load();
      setToast({ message: "相册已创建", tone: "success" });
    } catch (error) {
      setToast({ message: (error as Error).message, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const uploadPhoto = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !albumId || !file) return;
    try {
      setSubmitting(true);
      const form = new FormData();
      form.append("file", file);
      await api.upload<Photo>(`/admin/albums/${albumId}/photos`, form, token);
      setFile(null);
      await load();
      setToast({ message: "照片上传成功", tone: "success" });
    } catch (error) {
      setToast({ message: (error as Error).message, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const uploadCover = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !coverAlbumId || !coverFile) return;
    try {
      setSubmitting(true);
      const form = new FormData();
      form.append("file", coverFile);
      await api.upload<Album>(`/admin/albums/${coverAlbumId}/cover`, form, token);
      setCoverFile(null);
      await load();
      setToast({ message: "相册封面已更新", tone: "success" });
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
      await api.del(`/admin/albums/${pendingDelete.id}`, token);
      await load();
      setToast({ message: `已删除相册：${pendingDelete.name}`, tone: "success" });
      setPendingDelete(null);
    } catch (error) {
      setToast({ message: (error as Error).message, tone: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const filteredItems = items.filter((item) => item.name.toLowerCase().includes(keyword.trim().toLowerCase()));

  return (
    <PageTransition>
      <AdminBackLink />
      <h1 className="section-title">相册管理</h1>
      <p className="page-subtitle">统一处理创建、上传与删除操作，按名称快速定位目标相册。</p>

      <section className="card card-section">
        <h2 className="card-title">筛选与快捷操作</h2>
        <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          <label>
            关键词
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="按相册名称筛选" />
          </label>
        </div>
        <div className="toolbar">
          <button className="btn secondary" type="button" onClick={() => setKeyword("")}>重置</button>
          <button className="btn secondary" type="button" onClick={() => load().catch((error) => setToast({ message: (error as Error).message, tone: "error" }))} disabled={loading}>
            {loading ? "刷新中..." : "刷新数据"}
          </button>
        </div>
      </section>

      <form className="card card-section" onSubmit={create}>
        <h2 className="card-title">新增相册</h2>
        <label>
          相册名称
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <button className="btn" disabled={submitting}>{submitting ? "处理中..." : "新增相册"}</button>
      </form>

      <form className="card card-section" onSubmit={uploadPhoto}>
        <h2 className="card-title">上传照片</h2>
        <label>
          选择相册
          <select value={albumId ?? ""} onChange={(e) => setAlbumId(e.target.value ? Number(e.target.value) : null)} required>
            <option value="">请选择</option>
            {items.map((album) => (
              <option key={album.id} value={album.id}>{album.name}</option>
            ))}
          </select>
        </label>
        <label>
          照片文件
          <input type="file" accept="image/*" onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null)} required />
        </label>
        <button className="btn secondary" disabled={submitting}>{submitting ? "处理中..." : "上传照片"}</button>
      </form>

      <form className="card card-section" onSubmit={uploadCover}>
        <h2 className="card-title">上传相册封面</h2>
        <label>
          选择相册
          <select value={coverAlbumId ?? ""} onChange={(e) => setCoverAlbumId(e.target.value ? Number(e.target.value) : null)} required>
            <option value="">请选择</option>
            {items.map((album) => (
              <option key={album.id} value={album.id}>{album.name}</option>
            ))}
          </select>
        </label>
        <label>
          封面文件
          <input type="file" accept="image/*" onChange={(e: ChangeEvent<HTMLInputElement>) => setCoverFile(e.target.files?.[0] ?? null)} required />
        </label>
        <button className="btn secondary" disabled={submitting}>{submitting ? "处理中..." : "上传封面"}</button>
      </form>

      <section className="card card-section">
        <h2 className="card-title">相册列表</h2>
        {loading ? <p className="admin-state-text">正在加载相册数据...</p> : null}
        {!loading && filteredItems.length === 0 ? <p className="admin-state-text">暂无匹配相册。可以先创建一个新相册。</p> : null}
      <div className="grid">
        {filteredItems.map((item) => {
          const preview = item.coverUrl ?? item.photos?.[0]?.thumbnailUrl ?? item.photos?.[0]?.url;
          return (
            <article className="card card-inner" key={item.id}>
              {preview ? (
                <img src={resolveAssetUrl(preview)} alt={item.name} style={{ width: "100%", borderRadius: 8, aspectRatio: "16 / 10", objectFit: "cover", marginBottom: 8 }} />
              ) : (
                <div style={{ width: "100%", borderRadius: 8, aspectRatio: "16 / 10", background: "#efefef", display: "grid", placeItems: "center", marginBottom: 8 }}>
                  暂无封面
                </div>
              )}
              <strong>{item.name}</strong>
              <p>照片数：{item.photos?.length ?? 0}</p>
              <button className="btn secondary" onClick={() => setPendingDelete(item)} type="button">删除</button>
            </article>
          );
        })}
      </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="确认删除这个相册？"
        description={pendingDelete ? `将删除：${pendingDelete.name}` : ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
      />

      {toast ? <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} /> : null}
    </PageTransition>
  );
}
