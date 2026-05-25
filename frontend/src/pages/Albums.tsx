import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import { resolveAssetUrl } from "../lib/assets";
import type { Album } from "../types";

export function AlbumsPage() {
  const [items, setItems] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get<Album[]>("/albums")
      .then(setItems)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter((album) => album.name.toLowerCase().includes(q));
  }, [items, keyword]);

  return (
    <PageTransition>
      <h1 className="section-title">相册</h1>
      <p className="page-subtitle">浏览公开相册，支持按名称快速过滤。</p>

      <section className="card" style={{ display: "grid", gap: 12 }}>
        <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          <label>
            搜索相册
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="输入相册名称关键词" />
          </label>
        </div>
      </section>

      {loading ? <p>加载中...</p> : null}
      {error ? <p className="error-text">{error}</p> : null}

      {!loading && !error ? (
        <div className="grid grid-3">
          {filteredItems.map((album) => {
            const cover = album.displayCoverUrl ?? album.coverUrl ?? album.coverPhoto?.thumbnailUrl ?? album.coverPhoto?.url;
            return (
              <Link className="card card-inner" key={album.id} to={`/albums/${album.id}`}>
                {cover ? (
                  <img
                    src={resolveAssetUrl(cover)}
                    alt={album.name}
                    style={{ width: "100%", borderRadius: 8, aspectRatio: "16 / 10", objectFit: "cover", marginBottom: 8 }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      borderRadius: 8,
                      aspectRatio: "16 / 10",
                      background: "#ebe6dd",
                      display: "grid",
                      placeItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    暂无封面
                  </div>
                )}
                <strong>{album.name}</strong>
                <p>{album.description ?? "暂无描述"}</p>
                <small>照片数：{album.photoCount ?? album.photos?.length ?? 0}</small>
                <small>{album.hasPassword ? "需要密码" : "公开"}</small>
              </Link>
            );
          })}
          {!filteredItems.length ? <p>暂无符合条件的相册。</p> : null}
        </div>
      ) : null}
    </PageTransition>
  );
}
