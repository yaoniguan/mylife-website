import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimateOnView } from "../components/animations/AnimateOnView";
import { FadeInCard } from "../components/animations/FadeInCard";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import { resolveAssetUrl } from "../lib/assets";
import type { Album, Note, ShowcasePayload, Todo } from "../types";

type Summary = { notes: Note[]; albums: Album[]; todos: Todo[] };

export function HomePage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [showcase, setShowcase] = useState<ShowcasePayload | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    Promise.all([api.get<Summary>("/home/summary"), api.get<ShowcasePayload>("/showcase")])
      .then(([summaryData, showcaseData]) => {
        setSummary(summaryData);
        setShowcase(showcaseData);
      })
      .catch((e) => setError((e as Error).message));
  }, []);

  return (
    <PageTransition>
      <h1 className="section-title">MyLife 首页</h1>
      <p className="page-subtitle">记录生活、学习和创作内容的个人网站。</p>

      {error ? <p className="error-text">{error}</p> : null}
      {!summary || !showcase ? <p>加载中...</p> : null}

      {summary && showcase ? (
        <div className="grid">
          <AnimateOnView>
            <section className="card card-section">
              <h2 className="card-title">精选图片</h2>
              {showcase.featuredImages.length ? (
                <div className="grid grid-3">
                  {showcase.featuredImages.map((image) => (
                    <img key={image.id} src={resolveAssetUrl(image.url)} alt="精选图片" className="media-cover" />
                  ))}
                </div>
              ) : (
                <p className="empty-state">还没有精选图片。</p>
              )}
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.05}>
            <section className="card card-section">
              <h2 className="card-title">每日寄语</h2>
              <p style={{ fontSize: 18, marginTop: 8 }}>{showcase.dailyQuote?.content ?? "今天还没有设置寄语。"}</p>
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.1}>
            <section className="card card-section">
              <h2 className="card-title">书籍展示</h2>
              {showcase.books.length ? (
                <div className="grid grid-3">
                  {showcase.books.map((book) => (
                    <FadeInCard key={book.id}>
                      <article className="card card-inner showcase-book">
                        {book.coverUrl ? <img src={resolveAssetUrl(book.coverUrl)} alt={book.title} className="book-cover" /> : null}
                        <div>
                          <strong>{book.title}</strong>
                          <p>{book.author ?? "未知作者"}</p>
                          <small>{book.status === "READING" ? "阅读中" : "已读完"}</small>
                          {book.reflection ? <p className="showcase-note">{book.reflection}</p> : null}
                        </div>
                      </article>
                    </FadeInCard>
                  ))}
                </div>
              ) : (
                <p className="empty-state">还没有书籍展示。</p>
              )}
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.15}>
            <section className="card card-section">
              <h2 className="card-title">视频展示</h2>
              {showcase.videos.length ? (
                <div className="grid grid-3">
                  {showcase.videos.map((video) => (
                    <article className="card card-inner" key={video.id}>
                      <strong>{video.title}</strong>
                      {video.type === "EMBED" ? (
                        <iframe className="video-frame" src={video.url} title={video.title} allowFullScreen />
                      ) : (
                        <video controls className="video-frame" src={resolveAssetUrl(video.url)} poster={video.thumbnailUrl ? resolveAssetUrl(video.thumbnailUrl) : undefined} />
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="empty-state">还没有视频展示。</p>
              )}
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.2}>
            <section className="card card-section">
              <h2 className="card-title">最新笔记</h2>
              <div className="grid grid-3">
                {summary.notes.map((note) => (
                  <FadeInCard key={note.id}>
                    <article className="card card-inner">
                      <strong>{note.title}</strong>
                      <p>{note.category === "LIFE" ? "生活" : "学习"}</p>
                    </article>
                  </FadeInCard>
                ))}
              </div>
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.25}>
            <section className="card card-section">
              <h2 className="card-title">相册展示</h2>
              <div className="grid grid-3">
                {summary.albums.map((album) => {
                  const cover = album.displayCoverUrl ?? album.coverUrl ?? album.coverPhoto?.thumbnailUrl ?? album.coverPhoto?.url;
                  return (
                    <Link key={album.id} className="card card-inner" to={`/albums/${album.id}`}>
                      {cover ? (
                        <img src={resolveAssetUrl(cover)} alt={album.name} className="media-cover" />
                      ) : (
                        <div className="media-placeholder">暂无封面</div>
                      )}
                      <strong style={{ marginTop: 8, display: "block" }}>{album.name}</strong>
                      <small>照片数：{album.photoCount ?? 0}</small>
                    </Link>
                  );
                })}
              </div>
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.3}>
            <section className="card card-section">
              <h2 className="card-title">待办概览</h2>
              <ul>
                {summary.todos.map((todo) => (
                  <li key={todo.id}>{todo.title}</li>
                ))}
              </ul>
            </section>
          </AnimateOnView>
        </div>
      ) : null}
    </PageTransition>
  );
}
