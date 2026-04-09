import { useEffect, useMemo, useState } from "react";
import { AnimateOnView } from "../components/animations/AnimateOnView";
import { FadeInCard } from "../components/animations/FadeInCard";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import type { Note, Photo, ShowcasePayload, Todo } from "../types";

type Summary = { notes: Note[]; photos: Photo[]; todos: Todo[] };

export function HomePage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [showcase, setShowcase] = useState<ShowcasePayload | null>(null);
  const [error, setError] = useState<string>("");

  const assetBase = useMemo(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api";
    return apiBase.replace(/\/api$/, "");
  }, []);

  useEffect(() => {
    Promise.all([
      api.get<Summary>("/home/summary"),
      api.get<ShowcasePayload>("/showcase"),
    ])
      .then(([summaryData, showcaseData]) => {
        setSummary(summaryData);
        setShowcase(showcaseData);
      })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <PageTransition>
      <h1 className="section-title">MyLife 首页</h1>
      {error ? <p>{error}</p> : null}
      {!summary || !showcase ? <p>加载中...</p> : (
        <div className="grid">
          <AnimateOnView>
            <section className="card">
              <h3>精选图片</h3>
              <div className="grid grid-3">
                {showcase.featuredImages.map((image) => (
                  <img
                    key={image.id}
                    src={image.url.startsWith("http") ? image.url : `${assetBase}${image.url}`}
                    alt="featured"
                    style={{ width: "100%", borderRadius: 8, aspectRatio: "16 / 10", objectFit: "cover" }}
                  />
                ))}
              </div>
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.05}>
            <section className="card">
              <h3>每日寄语</h3>
              <p style={{ fontSize: 18 }}>{showcase.dailyQuote?.content ?? "今天还没有寄语。"}</p>
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.1}>
            <section className="card">
              <h3>书籍展示</h3>
              <div className="grid grid-3">
                {showcase.books.map((book) => (
                  <FadeInCard key={book.id}>
                    <article className="card">
                      <strong>{book.title}</strong>
                      <p>{book.author ?? "未知作者"}</p>
                      <small>{book.status === "READING" ? "阅读中" : "已读完"}</small>
                    </article>
                  </FadeInCard>
                ))}
              </div>
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.15}>
            <section className="card">
              <h3>视频展示</h3>
              <div className="grid grid-3">
                {showcase.videos.map((video) => (
                  <article className="card" key={video.id}>
                    <strong>{video.title}</strong>
                    {video.type === "EMBED" ? (
                      <iframe
                        src={video.url}
                        title={video.title}
                        style={{ width: "100%", aspectRatio: "16 / 9", border: 0, marginTop: 8, borderRadius: 8 }}
                        allowFullScreen
                      />
                    ) : (
                      <video controls style={{ width: "100%", marginTop: 8, borderRadius: 8 }} src={video.url.startsWith("http") ? video.url : `${assetBase}${video.url}`} />
                    )}
                  </article>
                ))}
              </div>
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.2}>
            <section className="card">
              <h3>最新笔记</h3>
              <div className="grid grid-3">
                {summary.notes.map((note) => (
                  <FadeInCard key={note.id}>
                    <article className="card">
                      <strong>{note.title}</strong>
                      <p>{note.category}</p>
                    </article>
                  </FadeInCard>
                ))}
              </div>
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.25}>
            <section className="card">
              <h3>最近照片</h3>
              <div className="grid grid-3">
                {summary.photos.map((photo) => (
                  <img
                    key={photo.id}
                    src={`${assetBase}${photo.thumbnailUrl || photo.url}`}
                    alt="photo"
                    style={{ width: "100%", borderRadius: 8 }}
                  />
                ))}
              </div>
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.3}>
            <section className="card">
              <h3>待办概览</h3>
              <ul>
                {summary.todos.map((todo) => <li key={todo.id}>{todo.title}</li>)}
              </ul>
            </section>
          </AnimateOnView>
        </div>
      )}
    </PageTransition>
  );
}