import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import type { Album } from "../types";

export function AlbumsPage() {
  const [items, setItems] = useState<Album[]>([]);

  useEffect(() => {
    api.get<Album[]>("/albums").then(setItems).catch(console.error);
  }, []);

  return (
    <PageTransition>
      <h1 className="section-title">相册</h1>
      <div className="grid grid-3">
        {items.map((album) => (
          <Link className="card" key={album.id} to={`/albums/${album.id}`}>
            <strong>{album.name}</strong>
            <p>{album.description ?? "暂无描述"}</p>
            <small>{album.hasPassword ? "需要密码" : "公开"}</small>
          </Link>
        ))}
      </div>
    </PageTransition>
  );
}
