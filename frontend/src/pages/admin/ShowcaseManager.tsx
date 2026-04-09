import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { PageTransition } from "../../components/animations/PageTransition";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import type { Book, DailyQuote, FeaturedImage, Video } from "../../types";

type TabKey = "books" | "videos" | "quotes" | "images";

export function ShowcaseManagerPage() {
  const token = useAuthStore((s) => s.token);
  const [tab, setTab] = useState<TabKey>("books");

  const [books, setBooks] = useState<Book[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [quotes, setQuotes] = useState<DailyQuote[]>([]);
  const [images, setImages] = useState<FeaturedImage[]>([]);

  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [bookStatus, setBookStatus] = useState<"READING" | "FINISHED">("READING");

  const [videoTitle, setVideoTitle] = useState("");
  const [videoType, setVideoType] = useState<"EMBED" | "UPLOAD">("EMBED");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const [quoteContent, setQuoteContent] = useState("");
  const [quoteDate, setQuoteDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const assetBase = useMemo(() => {
    const apiBase = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api";
    return apiBase.replace(/\/api$/, "");
  }, []);

  const loadAll = async () => {
    if (!token) return;
    const [bookData, videoData, quoteData, imageData] = await Promise.all([
      api.get<Book[]>("/admin/books", token),
      api.get<Video[]>("/admin/videos", token),
      api.get<DailyQuote[]>("/admin/daily-quotes", token),
      api.get<FeaturedImage[]>("/admin/featured-images", token),
    ]);
    setBooks(bookData);
    setVideos(videoData);
    setQuotes(quoteData);
    setImages(imageData);
  };

  useEffect(() => {
    loadAll().catch(console.error);
  }, [token]);

  const createBook = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await api.post("/admin/books", {
      title: bookTitle,
      author: bookAuthor || null,
      status: bookStatus,
      displayOrder: books.length + 1,
    }, token);
    setBookTitle("");
    setBookAuthor("");
    await loadAll();
  };

  const createVideo = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;

    let finalUrl = videoUrl;
    if (videoType === "UPLOAD") {
      if (!videoFile) throw new Error("请先选择视频文件");
      const form = new FormData();
      form.append("file", videoFile);
      const uploaded = await api.upload<{ url: string }>("/admin/videos/upload", form, token);
      finalUrl = uploaded.url;
    }

    await api.post("/admin/videos", {
      title: videoTitle,
      type: videoType,
      url: finalUrl,
      displayOrder: videos.length + 1,
    }, token);

    setVideoTitle("");
    setVideoUrl("");
    setVideoFile(null);
    await loadAll();
  };

  const createQuote = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await api.post("/admin/daily-quotes", { content: quoteContent, displayDate: quoteDate }, token);
    setQuoteContent("");
    await loadAll();
  };

  const createImage = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;

    let finalUrl = imageUrl;
    if (imageFile) {
      const form = new FormData();
      form.append("file", imageFile);
      const uploaded = await api.upload<{ url: string }>("/admin/featured-images/upload", form, token);
      finalUrl = uploaded.url;
    }

    await api.post("/admin/featured-images", { url: finalUrl, displayOrder: images.length + 1 }, token);

    setImageUrl("");
    setImageFile(null);
    await loadAll();
  };

  const remove = async (path: string) => {
    if (!token) return;
    await api.del(path, token);
    await loadAll();
  };

  const quickEdit = async (kind: TabKey, id: number) => {
    if (!token) return;

    if (kind === "books") {
      const target = books.find((x) => x.id === id);
      if (!target) return;
      const title = window.prompt("书名", target.title) ?? target.title;
      const displayOrder = Number(window.prompt("排序", String(target.displayOrder)) ?? target.displayOrder);
      await api.put(`/admin/books/${id}`, { title, displayOrder }, token);
    }

    if (kind === "videos") {
      const target = videos.find((x) => x.id === id);
      if (!target) return;
      const title = window.prompt("视频标题", target.title) ?? target.title;
      const displayOrder = Number(window.prompt("排序", String(target.displayOrder)) ?? target.displayOrder);
      await api.put(`/admin/videos/${id}`, { title, displayOrder }, token);
    }

    if (kind === "quotes") {
      const target = quotes.find((x) => x.id === id);
      if (!target) return;
      const content = window.prompt("寄语内容", target.content) ?? target.content;
      await api.put(`/admin/daily-quotes/${id}`, { content }, token);
    }

    if (kind === "images") {
      const target = images.find((x) => x.id === id);
      if (!target) return;
      const url = window.prompt("图片 URL", target.url) ?? target.url;
      const displayOrder = Number(window.prompt("排序", String(target.displayOrder)) ?? target.displayOrder);
      await api.put(`/admin/featured-images/${id}`, { url, displayOrder }, token);
    }

    await loadAll();
  };

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "books", label: "书籍" },
    { key: "videos", label: "视频" },
    { key: "quotes", label: "每日寄语" },
    { key: "images", label: "精选图片" },
  ];

  return (
    <PageTransition>
      <h1 className="section-title">Showcase 管理</h1>

      <div className="card" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {tabs.map((item) => (
          <button
            key={item.key}
            className={`btn ${tab === item.key ? "" : "secondary"}`}
            onClick={() => setTab(item.key)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "books" ? (
        <>
          <form className="card" onSubmit={createBook}>
            <div className="form-grid">
              <label>书名<input value={bookTitle} onChange={(e) => setBookTitle(e.target.value)} required /></label>
              <label>作者<input value={bookAuthor} onChange={(e) => setBookAuthor(e.target.value)} /></label>
              <label>状态
                <select value={bookStatus} onChange={(e) => setBookStatus(e.target.value as "READING" | "FINISHED")}>
                  <option value="READING">阅读中</option>
                  <option value="FINISHED">已读完</option>
                </select>
              </label>
            </div>
            <button className="btn">新增书籍</button>
          </form>
          <div className="grid">
            {books.map((item) => (
              <article className="card" key={item.id}>
                <strong>{item.title}</strong>
                <p>{item.author ?? "未知作者"} · {item.status}</p>
                <button className="btn" onClick={() => quickEdit("books", item.id)}>编辑</button>
                <button className="btn secondary" onClick={() => remove(`/admin/books/${item.id}`)}>删除</button>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {tab === "videos" ? (
        <>
          <form className="card" onSubmit={createVideo}>
            <div className="form-grid">
              <label>标题<input value={videoTitle} onChange={(e) => setVideoTitle(e.target.value)} required /></label>
              <label>类型
                <select value={videoType} onChange={(e) => setVideoType(e.target.value as "EMBED" | "UPLOAD")}>
                  <option value="EMBED">嵌入</option>
                  <option value="UPLOAD">上传</option>
                </select>
              </label>
              {videoType === "EMBED" ? (
                <label>嵌入 URL<input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} required /></label>
              ) : (
                <label>视频文件<input type="file" accept="video/*" onChange={(e: ChangeEvent<HTMLInputElement>) => setVideoFile(e.target.files?.[0] ?? null)} required /></label>
              )}
            </div>
            <button className="btn">新增视频</button>
          </form>
          <div className="grid">
            {videos.map((item) => (
              <article className="card" key={item.id}>
                <strong>{item.title}</strong>
                <p>{item.type}</p>
                <button className="btn" onClick={() => quickEdit("videos", item.id)}>编辑</button>
                <button className="btn secondary" onClick={() => remove(`/admin/videos/${item.id}`)}>删除</button>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {tab === "quotes" ? (
        <>
          <form className="card" onSubmit={createQuote}>
            <div className="form-grid">
              <label>日期<input type="date" value={quoteDate} onChange={(e) => setQuoteDate(e.target.value)} required /></label>
              <label>内容<textarea value={quoteContent} onChange={(e) => setQuoteContent(e.target.value)} required /></label>
            </div>
            <button className="btn">新增寄语</button>
          </form>
          <div className="grid">
            {quotes.map((item) => (
              <article className="card" key={item.id}>
                <strong>{item.displayDate.slice(0, 10)}</strong>
                <p>{item.content}</p>
                <button className="btn" onClick={() => quickEdit("quotes", item.id)}>编辑</button>
                <button className="btn secondary" onClick={() => remove(`/admin/daily-quotes/${item.id}`)}>删除</button>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {tab === "images" ? (
        <>
          <form className="card" onSubmit={createImage}>
            <div className="form-grid">
              <label>图片 URL（可选）<input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." /></label>
              <label>本地上传（可选）<input type="file" accept="image/*" onChange={(e: ChangeEvent<HTMLInputElement>) => setImageFile(e.target.files?.[0] ?? null)} /></label>
            </div>
            <button className="btn">新增精选图</button>
          </form>
          <div className="grid grid-3">
            {images.map((item) => (
              <article className="card" key={item.id}>
                <img src={item.url.startsWith("http") ? item.url : `${assetBase}${item.url}`} alt="featured" style={{ width: "100%", borderRadius: 8 }} />
                <p>排序：{item.displayOrder}</p>
                <button className="btn" onClick={() => quickEdit("images", item.id)}>编辑</button>
                <button className="btn secondary" onClick={() => remove(`/admin/featured-images/${item.id}`)}>删除</button>
              </article>
            ))}
          </div>
        </>
      ) : null}
    </PageTransition>
  );
}