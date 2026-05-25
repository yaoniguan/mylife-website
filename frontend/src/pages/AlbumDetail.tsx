import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import { resolveAssetUrl } from "../lib/assets";
import type { Album } from "../types";

export function AlbumDetailPage() {
  const { id } = useParams();
  const albumId = Number(id);
  const [album, setAlbum] = useState<Album | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get<Album>(`/albums/${albumId}`).then(setAlbum).catch((e) => setError((e as Error).message));
  }, [albumId]);

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const data = await api.post<Album>(`/albums/${albumId}/verify-password`, { password });
      setAlbum(data);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (!album) {
    return (
      <PageTransition>
        <h1 className="section-title">相册详情</h1>
        <p>{error || "加载中..."}</p>
        <form className="card" onSubmit={verify}>
          <label>
            相册密码
            <input value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button type="submit" className="btn">
            验证并查看
          </button>
        </form>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <h1 className="section-title">{album.name}</h1>
      <p className="page-subtitle">{album.description ?? "暂无描述"}</p>
      <div className="grid grid-3">
        {(album.photos || []).map((photo) => (
          <img key={photo.id} src={resolveAssetUrl(photo.thumbnailUrl || photo.url)} alt="album" style={{ width: "100%", borderRadius: 10 }} />
        ))}
      </div>
    </PageTransition>
  );
}
