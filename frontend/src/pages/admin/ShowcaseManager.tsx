import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { PageTransition } from "../../components/animations/PageTransition";
import { AdminBackLink } from "../../components/ui/AdminBackLink";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { FormDialog } from "../../components/ui/FormDialog";
import { Toast } from "../../components/ui/Toast";
import { api } from "../../lib/api";
import { resolveAssetUrl } from "../../lib/assets";
import { useAuthStore } from "../../store/authStore";
import type { Book, DailyQuote, FeaturedImage, Video } from "../../types";

type TabKey = "books" | "videos" | "quotes" | "images";

type EditState =
  | {
      kind: "book";
      data: {
        id: number;
        title: string;
        author: string;
        coverUrl: string;
        reflection: string;
        status: "READING" | "FINISHED";
        displayOrder: number;
      };
    }
  | {
      kind: "video";
      data: {
        id: number;
        title: string;
        type: "EMBED" | "UPLOAD";
        url: string;
        thumbnailUrl: string;
        displayOrder: number;
      };
    }
  | { kind: "quote"; data: { id: number; content: string; displayDate: string } }
  | { kind: "image"; data: { id: number; url: string; displayOrder: number } }
  | null;

type DeleteState = { path: string; label: string } | null;

export function ShowcaseManagerPage() {
  const token = useAuthStore((s) => s.token);
  const [tab, setTab] = useState<TabKey>("books");
  const [keyword, setKeyword] = useState("");

  const [books, setBooks] = useState<Book[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [quotes, setQuotes] = useState<DailyQuote[]>([]);
  const [images, setImages] = useState<FeaturedImage[]>([]);

  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [bookCoverUrl, setBookCoverUrl] = useState("");
  const [bookReflection, setBookReflection] = useState("");
  const [bookStatus, setBookStatus] = useState<"READING" | "FINISHED">("READING");

  const [videoTitle, setVideoTitle] = useState("");
  const [videoType, setVideoType] = useState<"EMBED" | "UPLOAD">("EMBED");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoThumbnailUrl, setVideoThumbnailUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const [quoteContent, setQuoteContent] = useState("");
  const [quoteDate, setQuoteDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [editing, setEditing] = useState<EditState>(null);
  const [pendingDelete, setPendingDelete] = useState<DeleteState>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);

  const loadAll = async () => {
    if (!token) return;
    setLoading(true);
    try {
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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll().catch((error) => setToast({ message: (error as Error).message, tone: "error" }));
  }, [token]);

  const withGuard = async (run: () => Promise<void>, successMessage?: string) => {
    try {
      setSubmitting(true);
      await run();
      await loadAll();
      if (successMessage) setToast({ message: successMessage, tone: "success" });
    } catch (error) {
      setToast({ message: (error as Error).message, tone: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const createBook = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !bookTitle.trim()) return;
    await withGuard(async () => {
      await api.post(
        "/admin/books",
        {
          title: bookTitle.trim(),
          author: bookAuthor.trim() || null,
          coverUrl: bookCoverUrl.trim() || null,
          reflection: bookReflection.trim() || null,
          status: bookStatus,
          displayOrder: books.length + 1,
        },
        token,
      );
      setBookTitle("");
      setBookAuthor("");
      setBookCoverUrl("");
      setBookReflection("");
    }, "书籍已创建");
  };

  const createVideo = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !videoTitle.trim()) return;

    await withGuard(async () => {
      let finalUrl = videoUrl.trim();
      if (videoType === "UPLOAD") {
        if (!videoFile) throw new Error("请先选择视频文件");
        const form = new FormData();
        form.append("file", videoFile);
        const uploaded = await api.upload<{ url: string }>("/admin/videos/upload", form, token);
        finalUrl = uploaded.url;
      }

      if (!finalUrl) throw new Error("视频 URL 不能为空");

      await api.post(
        "/admin/videos",
        {
          title: videoTitle.trim(),
          type: videoType,
          url: finalUrl,
          thumbnailUrl: videoThumbnailUrl.trim() || null,
          displayOrder: videos.length + 1,
        },
        token,
      );

      setVideoTitle("");
      setVideoUrl("");
      setVideoThumbnailUrl("");
      setVideoFile(null);
    }, "视频已创建");
  };

  const createQuote = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !quoteContent.trim()) return;
    await withGuard(async () => {
      await api.post(
        "/admin/daily-quotes",
        {
          content: quoteContent.trim(),
          displayDate: quoteDate,
        },
        token,
      );
      setQuoteContent("");
    }, "每日寄语已创建");
  };

  const createImage = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;

    await withGuard(async () => {
      let finalUrl = imageUrl.trim();
      if (imageFile) {
        const form = new FormData();
        form.append("file", imageFile);
        const uploaded = await api.upload<{ url: string }>("/admin/featured-images/upload", form, token);
        finalUrl = uploaded.url;
      }
      if (!finalUrl) throw new Error("请填写图片 URL 或选择本地上传文件");

      await api.post(
        "/admin/featured-images",
        {
          url: finalUrl,
          displayOrder: images.length + 1,
        },
        token,
      );

      setImageUrl("");
      setImageFile(null);
    }, "精选图片已创建");
  };

  const submitEdit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!token || !editing) return;

    await withGuard(async () => {
      if (editing.kind === "book") {
        if (!editing.data.title.trim()) throw new Error("书名不能为空");
        await api.put(
          `/admin/books/${editing.data.id}`,
          {
            title: editing.data.title.trim(),
            author: editing.data.author.trim() || null,
            coverUrl: editing.data.coverUrl.trim() || null,
            reflection: editing.data.reflection.trim() || null,
            status: editing.data.status,
            displayOrder: editing.data.displayOrder,
          },
          token,
        );
      }

      if (editing.kind === "video") {
        if (!editing.data.title.trim() || !editing.data.url.trim()) throw new Error("标题和 URL 不能为空");
        await api.put(
          `/admin/videos/${editing.data.id}`,
          {
            title: editing.data.title.trim(),
            type: editing.data.type,
            url: editing.data.url.trim(),
            thumbnailUrl: editing.data.thumbnailUrl.trim() || null,
            displayOrder: editing.data.displayOrder,
          },
          token,
        );
      }

      if (editing.kind === "quote") {
        if (!editing.data.content.trim()) throw new Error("寄语内容不能为空");
        await api.put(
          `/admin/daily-quotes/${editing.data.id}`,
          {
            content: editing.data.content.trim(),
            displayDate: editing.data.displayDate,
          },
          token,
        );
      }

      if (editing.kind === "image") {
        if (!editing.data.url.trim()) throw new Error("图片 URL 不能为空");
        await api.put(
          `/admin/featured-images/${editing.data.id}`,
          {
            url: editing.data.url.trim(),
            displayOrder: editing.data.displayOrder,
          },
          token,
        );
      }
    }, "内容已更新");

    setEditing(null);
  };

  const confirmDelete = async () => {
    if (!token || !pendingDelete) return;
    await withGuard(async () => {
      await api.del(pendingDelete.path, token);
      setPendingDelete(null);
    }, `已删除：${pendingDelete.label}`);
  };

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "books", label: "书籍" },
    { key: "videos", label: "视频" },
    { key: "quotes", label: "每日寄语" },
    { key: "images", label: "精选图片" },
  ];

  const filteredBooks = books.filter((item) => `${item.title} ${item.author ?? ""}`.toLowerCase().includes(keyword.trim().toLowerCase()));
  const filteredVideos = videos.filter((item) => `${item.title} ${item.url}`.toLowerCase().includes(keyword.trim().toLowerCase()));
  const filteredQuotes = quotes.filter((item) => `${item.displayDate} ${item.content}`.toLowerCase().includes(keyword.trim().toLowerCase()));
  const filteredImages = images.filter((item) => `${item.id} ${item.url}`.toLowerCase().includes(keyword.trim().toLowerCase()));

  return (
    <PageTransition>
      <AdminBackLink />
      <h1 className="section-title">Showcase 管理</h1>
      <p className="page-subtitle">四个子模块统一为“创建区 + 列表区 + 编辑弹窗”的管理路径。</p>

      <section className="card card-section">
        <h2 className="card-title">模块导航与筛选</h2>
        <div className="toolbar">
        {tabs.map((item) => (
          <button key={item.key} className={`btn ${tab === item.key ? "" : "secondary"}`} onClick={() => setTab(item.key)} type="button">
            {item.label}
          </button>
        ))}
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          <label>
            关键词
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="按当前子模块内容筛选" />
          </label>
        </div>
        <div className="toolbar">
          <button className="btn secondary" type="button" onClick={() => setKeyword("")}>重置</button>
          <button className="btn secondary" type="button" onClick={() => loadAll().catch((error) => setToast({ message: (error as Error).message, tone: "error" }))} disabled={loading}>
            {loading ? "刷新中..." : "刷新数据"}
          </button>
        </div>
      </section>

      {tab === "books" ? (
        <>
          <form className="card card-section" onSubmit={createBook}>
            <h2 className="card-title">创建书籍</h2>
            <div className="form-grid">
              <label>书名<input value={bookTitle} onChange={(e) => setBookTitle(e.target.value)} required /></label>
              <label>作者<input value={bookAuthor} onChange={(e) => setBookAuthor(e.target.value)} /></label>
              <label>封面 URL<input value={bookCoverUrl} onChange={(e) => setBookCoverUrl(e.target.value)} placeholder="https://..." /></label>
              <label>
                状态
                <select value={bookStatus} onChange={(e) => setBookStatus(e.target.value as "READING" | "FINISHED")}>
                  <option value="READING">阅读中</option>
                  <option value="FINISHED">已读完</option>
                </select>
              </label>
              <label>读后感/摘记<textarea value={bookReflection} onChange={(e) => setBookReflection(e.target.value)} rows={3} /></label>
            </div>
            <button className="btn" disabled={submitting}>{submitting ? "处理中..." : "新增书籍"}</button>
          </form>
          <section className="card card-section">
          <h2 className="card-title">书籍列表</h2>
          {loading ? <p className="admin-state-text">正在加载书籍数据...</p> : null}
          {!loading && filteredBooks.length === 0 ? <p className="admin-state-text">暂无匹配书籍。可以先新增书籍条目。</p> : null}
          <div className="grid">
            {filteredBooks.map((item) => (
              <article className="card card-inner" key={item.id}>
                {item.coverUrl ? <img src={resolveAssetUrl(item.coverUrl)} alt={item.title} className="admin-thumb" /> : null}
                <strong>{item.title}</strong>
                <p>{item.author ?? "未知作者"} · {item.status === "READING" ? "阅读中" : "已读完"}</p>
                {item.reflection ? <p>{item.reflection}</p> : null}
                <div className="toolbar">
                  <button className="btn" onClick={() => setEditing({ kind: "book", data: { id: item.id, title: item.title, author: item.author ?? "", coverUrl: item.coverUrl ?? "", reflection: item.reflection ?? "", status: item.status, displayOrder: item.displayOrder } })}>编辑</button>
                  <button className="btn secondary" onClick={() => setPendingDelete({ path: `/admin/books/${item.id}`, label: item.title })}>删除</button>
                </div>
              </article>
            ))}
          </div>
          </section>
        </>
      ) : null}

      {tab === "videos" ? (
        <>
          <form className="card card-section" onSubmit={createVideo}>
            <h2 className="card-title">创建视频</h2>
            <div className="form-grid">
              <label>标题<input value={videoTitle} onChange={(e) => setVideoTitle(e.target.value)} required /></label>
              <label>
                类型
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
              <label>缩略图 URL<input value={videoThumbnailUrl} onChange={(e) => setVideoThumbnailUrl(e.target.value)} placeholder="https://..." /></label>
            </div>
            <button className="btn" disabled={submitting}>{submitting ? "处理中..." : "新增视频"}</button>
          </form>
          <section className="card card-section">
          <h2 className="card-title">视频列表</h2>
          {loading ? <p className="admin-state-text">正在加载视频数据...</p> : null}
          {!loading && filteredVideos.length === 0 ? <p className="admin-state-text">暂无匹配视频。可以先新增视频条目。</p> : null}
          <div className="grid">
            {filteredVideos.map((item) => (
              <article className="card card-inner" key={item.id}>
                {item.thumbnailUrl ? <img src={resolveAssetUrl(item.thumbnailUrl)} alt={item.title} className="admin-thumb" /> : null}
                <strong>{item.title}</strong>
                <p>{item.type}</p>
                <div className="toolbar">
                  <button className="btn" onClick={() => setEditing({ kind: "video", data: { id: item.id, title: item.title, type: item.type, url: item.url, thumbnailUrl: item.thumbnailUrl ?? "", displayOrder: item.displayOrder } })}>编辑</button>
                  <button className="btn secondary" onClick={() => setPendingDelete({ path: `/admin/videos/${item.id}`, label: item.title })}>删除</button>
                </div>
              </article>
            ))}
          </div>
          </section>
        </>
      ) : null}

      {tab === "quotes" ? (
        <>
          <form className="card card-section" onSubmit={createQuote}>
            <h2 className="card-title">创建寄语</h2>
            <div className="form-grid">
              <label>日期<input type="date" value={quoteDate} onChange={(e) => setQuoteDate(e.target.value)} required /></label>
              <label>内容<textarea value={quoteContent} onChange={(e) => setQuoteContent(e.target.value)} required /></label>
            </div>
            <button className="btn" disabled={submitting}>{submitting ? "处理中..." : "新增寄语"}</button>
          </form>
          <section className="card card-section">
          <h2 className="card-title">寄语列表</h2>
          {loading ? <p className="admin-state-text">正在加载寄语数据...</p> : null}
          {!loading && filteredQuotes.length === 0 ? <p className="admin-state-text">暂无匹配寄语。可以先新增每日寄语。</p> : null}
          <div className="grid">
            {filteredQuotes.map((item) => (
              <article className="card card-inner" key={item.id}>
                <strong>{item.displayDate.slice(0, 10)}</strong>
                <p>{item.content}</p>
                <div className="toolbar">
                  <button className="btn" onClick={() => setEditing({ kind: "quote", data: { id: item.id, content: item.content, displayDate: item.displayDate.slice(0, 10) } })}>编辑</button>
                  <button className="btn secondary" onClick={() => setPendingDelete({ path: `/admin/daily-quotes/${item.id}`, label: item.content.slice(0, 20) })}>删除</button>
                </div>
              </article>
            ))}
          </div>
          </section>
        </>
      ) : null}

      {tab === "images" ? (
        <>
          <form className="card card-section" onSubmit={createImage}>
            <h2 className="card-title">创建精选图</h2>
            <div className="form-grid">
              <label>图片 URL（可选）<input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." /></label>
              <label>本地上传（可选）<input type="file" accept="image/*" onChange={(e: ChangeEvent<HTMLInputElement>) => setImageFile(e.target.files?.[0] ?? null)} /></label>
            </div>
            <button className="btn" disabled={submitting}>{submitting ? "处理中..." : "新增精选图"}</button>
          </form>
          <section className="card card-section">
          <h2 className="card-title">精选图列表</h2>
          {loading ? <p className="admin-state-text">正在加载图片数据...</p> : null}
          {!loading && filteredImages.length === 0 ? <p className="admin-state-text">暂无匹配图片。可以先新增一张精选图。</p> : null}
          <div className="grid grid-3">
            {filteredImages.map((item) => (
              <article className="card card-inner" key={item.id}>
                <img src={resolveAssetUrl(item.url)} alt="featured" style={{ width: "100%", borderRadius: 8 }} />
                <p>排序：{item.displayOrder}</p>
                <div className="toolbar">
                  <button className="btn" onClick={() => setEditing({ kind: "image", data: { id: item.id, url: item.url, displayOrder: item.displayOrder } })}>编辑</button>
                  <button className="btn secondary" onClick={() => setPendingDelete({ path: `/admin/featured-images/${item.id}`, label: `图片 #${item.id}` })}>删除</button>
                </div>
              </article>
            ))}
          </div>
          </section>
        </>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="确认删除这条内容？"
        description={pendingDelete ? `将删除：${pendingDelete.label}` : ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        loading={submitting}
      />

      <FormDialog
        open={Boolean(editing)}
        title="编辑内容"
        onCancel={() => setEditing(null)}
        onSubmit={submitEdit}
        submitting={submitting}
        submitText="保存"
      >
        {editing?.kind === "book" ? (
          <>
            <label>书名<input value={editing.data.title} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, title: e.target.value } })} required /></label>
            <label>作者<input value={editing.data.author} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, author: e.target.value } })} /></label>
            <label>封面 URL<input value={editing.data.coverUrl} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, coverUrl: e.target.value } })} /></label>
            <label>
              状态
              <select value={editing.data.status} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, status: e.target.value as "READING" | "FINISHED" } })}>
                <option value="READING">阅读中</option>
                <option value="FINISHED">已读完</option>
              </select>
            </label>
            <label>读后感/摘记<textarea value={editing.data.reflection} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, reflection: e.target.value } })} rows={3} /></label>
            <label>排序<input type="number" value={editing.data.displayOrder} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, displayOrder: Number(e.target.value) || 0 } })} /></label>
          </>
        ) : null}

        {editing?.kind === "video" ? (
          <>
            <label>标题<input value={editing.data.title} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, title: e.target.value } })} required /></label>
            <label>
              类型
              <select value={editing.data.type} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, type: e.target.value as "EMBED" | "UPLOAD" } })}>
                <option value="EMBED">嵌入</option>
                <option value="UPLOAD">上传</option>
              </select>
            </label>
            <label>URL<input value={editing.data.url} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, url: e.target.value } })} required /></label>
            <label>缩略图 URL<input value={editing.data.thumbnailUrl} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, thumbnailUrl: e.target.value } })} /></label>
            <label>排序<input type="number" value={editing.data.displayOrder} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, displayOrder: Number(e.target.value) || 0 } })} /></label>
          </>
        ) : null}

        {editing?.kind === "quote" ? (
          <>
            <label>日期<input type="date" value={editing.data.displayDate} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, displayDate: e.target.value } })} required /></label>
            <label>内容<textarea value={editing.data.content} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, content: e.target.value } })} required /></label>
          </>
        ) : null}

        {editing?.kind === "image" ? (
          <>
            <label>图片 URL<input value={editing.data.url} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, url: e.target.value } })} required /></label>
            <label>排序<input type="number" value={editing.data.displayOrder} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, displayOrder: Number(e.target.value) || 0 } })} /></label>
          </>
        ) : null}
      </FormDialog>

      {toast ? <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} /> : null}
    </PageTransition>
  );
}
