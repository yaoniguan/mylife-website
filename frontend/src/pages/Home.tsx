import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { ImgHTMLAttributes } from "react";
import { AnimateOnView } from "../components/animations/AnimateOnView";
import { FadeInCard } from "../components/animations/FadeInCard";
import { PageTransition } from "../components/animations/PageTransition";
import { api } from "../lib/api";
import { resolveAssetUrl } from "../lib/assets";
import type { Album, Note, ShowcasePayload, Todo } from "../types";

type Summary = { notes: Note[]; albums: Album[]; todos: Todo[] };
const SECTION_LIMIT = 12;
type HomeImageProps = {
  src?: string;
  alt: string;
  className: string;
  fallbackText?: string;
} & Pick<ImgHTMLAttributes<HTMLImageElement>, "loading">;

function limitItems<T>(items: T[]): T[] {
  return items.slice(0, SECTION_LIMIT);
}

function formatDate(value?: string | null): string {
  if (!value) return "未设置日期";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "未设置日期" : date.toLocaleDateString();
}

function todoPriorityLabel(priority: Todo["priority"]): string {
  return priority.replace("P", "优先级 ");
}

function HomeImage({ src, alt, className, fallbackText = "图片暂不可用", loading }: HomeImageProps) {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (failed || !src) {
    return <div className={`${className} media-placeholder image-fallback`}>{fallbackText}</div>;
  }

  return <img src={src} alt={alt} className={className} loading={loading} onError={() => setFailed(true)} />;
}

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

  const featuredImages = limitItems(showcase?.featuredImages ?? []);
  const books = limitItems(showcase?.books ?? []);
  const videos = limitItems(showcase?.videos ?? []);
  const notes = limitItems(summary?.notes ?? []);
  const albums = limitItems(summary?.albums ?? []);
  const todos = limitItems(summary?.todos ?? []);

  return (
    <PageTransition>
      <section className="home-hero">
        <div>
          <p className="home-kicker">MyLife</p>
          <h1 className="section-title">把生活、学习和创作整理在一处</h1>
          <p className="page-subtitle">快速浏览最近的笔记、相册、待办和展示内容，首页每个板块最多呈现 {SECTION_LIMIT} 条。</p>
        </div>
        <div className="home-stats" aria-label="首页内容概览">
          <span>
            <strong>{notes.length}</strong>
            最新笔记
          </span>
          <span>
            <strong>{albums.length}</strong>
            相册
          </span>
          <span>
            <strong>{todos.length}</strong>
            待办
          </span>
        </div>
      </section>

      {error ? <p className="error-text">{error}</p> : null}
      {!summary || !showcase ? <p>加载中...</p> : null}

      {summary && showcase ? (
        <div className="home-grid">
          <AnimateOnView>
            <section className="card card-section home-featured">
              <div className="section-heading">
                <h2 className="card-title">精选图片</h2>
                <small>{featuredImages.length}/{SECTION_LIMIT}</small>
              </div>
              {featuredImages.length ? (
                <div className="featured-gallery">
                  {featuredImages.map((image, index) => (
                    <HomeImage key={image.id} src={resolveAssetUrl(image.url)} alt={`精选图片 ${index + 1}`} className="media-cover" loading="lazy" />
                  ))}
                </div>
              ) : (
                <p className="empty-state">还没有精选图片。</p>
              )}
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.05}>
            <section className="card card-section quote-card">
              <div className="section-heading">
                <h2 className="card-title">每日寄语</h2>
                <small>{formatDate(showcase.dailyQuote?.displayDate)}</small>
              </div>
              <p>{showcase.dailyQuote?.content ?? "今天还没有设置寄语。"}</p>
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.1}>
            <section className="card card-section">
              <div className="section-heading">
                <h2 className="card-title">书籍展示</h2>
                <small>{books.length}/{SECTION_LIMIT}</small>
              </div>
              {books.length ? (
                <div className="grid grid-3">
                  {books.map((book) => (
                    <FadeInCard key={book.id}>
                      <article className="card card-inner showcase-book">
                        {book.coverUrl ? (
                          <HomeImage src={resolveAssetUrl(book.coverUrl)} alt={book.title} className="book-cover" fallbackText="无封面" loading="lazy" />
                        ) : (
                          <div className="book-cover media-placeholder">无封面</div>
                        )}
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
              <div className="section-heading">
                <h2 className="card-title">视频展示</h2>
                <small>{videos.length}/{SECTION_LIMIT}</small>
              </div>
              {videos.length ? (
                <div className="grid grid-3">
                  {videos.map((video) => (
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
              <div className="section-heading">
                <h2 className="card-title">最新笔记</h2>
                <Link to="/notes">查看全部</Link>
              </div>
              {notes.length ? (
                <div className="grid grid-3">
                  {notes.map((note) => (
                    <FadeInCard key={note.id}>
                      <Link to={`/notes/${note.id}`} className="card card-inner home-note">
                        <strong>{note.title}</strong>
                        <p>{note.summary?.trim() ? note.summary : "暂无摘要"}</p>
                        <small>{note.category === "LIFE" ? "生活" : "学习"} · {formatDate(note.publishedAt ?? note.updatedAt)}</small>
                      </Link>
                    </FadeInCard>
                  ))}
                </div>
              ) : (
                <p className="empty-state">还没有公开笔记。</p>
              )}
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.25}>
            <section className="card card-section">
              <div className="section-heading">
                <h2 className="card-title">相册展示</h2>
                <Link to="/albums">查看全部</Link>
              </div>
              {albums.length ? (
                <div className="grid grid-3">
                  {albums.map((album) => {
                    const cover = album.displayCoverUrl ?? album.coverUrl ?? album.coverPhoto?.thumbnailUrl ?? album.coverPhoto?.url;
                    return (
                      <Link key={album.id} className="card card-inner album-card" to={`/albums/${album.id}`}>
                        {cover ? (
                          <HomeImage src={resolveAssetUrl(cover)} alt={album.name} className="media-cover" loading="lazy" />
                        ) : (
                          <div className="media-placeholder">暂无封面</div>
                        )}
                        <strong>{album.name}</strong>
                        <small>照片数：{album.photoCount ?? 0}</small>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <p className="empty-state">还没有公开相册。</p>
              )}
            </section>
          </AnimateOnView>

          <AnimateOnView delay={0.3}>
            <section className="card card-section">
              <div className="section-heading">
                <h2 className="card-title">待办概览</h2>
                <Link to="/todos">查看日历</Link>
              </div>
              {todos.length ? (
                <div className="todo-preview-list">
                  {todos.map((todo) => (
                    <Link to="/todos" className="todo-preview-item" key={todo.id}>
                      <span>{todo.title}</span>
                      <small>{todoPriorityLabel(todo.priority)} · {formatDate(todo.dueDate)}</small>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="empty-state">暂时没有未完成待办。</p>
              )}
            </section>
          </AnimateOnView>
        </div>
      ) : null}
    </PageTransition>
  );
}
