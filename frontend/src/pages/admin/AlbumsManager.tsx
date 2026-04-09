import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { PageTransition } from "../../components/animations/PageTransition";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import type { Album, Photo } from "../../types";

export function AdminAlbumsPage() {
  const token = useAuthStore((s) => s.token);
  const [items, setItems] = useState<Album[]>([]);
  const [name, setName] = useState("");
  const [albumId, setAlbumId] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const load = () => {
    if (!token) return;
    api.get<Album[]>("/admin/albums", token).then(setItems).catch(console.error);
  };

  useEffect(() => { load(); }, [token]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await api.post("/admin/albums", { name, description: "MVP 相册" }, token);
    setName("");
    load();
  };

  const upload = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !albumId || !file) return;
    const form = new FormData();
    form.append("file", file);
    await api.upload<Photo>(`/admin/albums/${albumId}/photos`, form, token);
    setFile(null);
    load();
  };

  const remove = async (id: number) => {
    if (!token) return;
    await api.del(`/admin/albums/${id}`, token);
    load();
  };

  return (
    <PageTransition>
      <h1 className="section-title">相册管理</h1>
      <form className="card" onSubmit={create}>
        <label>相册名称<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <button className="btn">新增相册</button>
      </form>

      <form className="card" onSubmit={upload}>
        <label>选择相册
          <select value={albumId ?? ""} onChange={(e) => setAlbumId(Number(e.target.value))}>
            <option value="">请选择</option>
            {items.map((album) => <option key={album.id} value={album.id}>{album.name}</option>)}
          </select>
        </label>
        <label>上传图片<input type="file" accept="image/*" onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null)} /></label>
        <button className="btn secondary">上传照片</button>
      </form>

      <div className="grid">
        {items.map((item) => (
          <article className="card" key={item.id}>
            <strong>{item.name}</strong>
            <p>照片数：{item.photos?.length ?? 0}</p>
            <button className="btn secondary" onClick={() => remove(item.id)}>删除</button>
          </article>
        ))}
      </div>
    </PageTransition>
  );
}
