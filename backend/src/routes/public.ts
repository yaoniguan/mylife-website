import { Router } from "express";
import { z } from "zod";
import { NoteCategory, NoteStatus, RepeatType, TodoPriority } from "@prisma/client";
import { ok, fail } from "../lib/http.js";
import { prisma } from "../lib/prisma.js";

const router = Router();
const HOME_SECTION_LIMIT = 12;

const passwordSchema = z.object({ password: z.string().min(1) });
const noteQuerySchema = z.object({
  category: z.enum(["LIFE", "STUDY"]).optional(),
  tag: z.string().optional(),
  sortBy: z.enum(["publishedAt", "updatedAt", "createdAt"]).optional().default("publishedAt"),
  order: z.enum(["asc", "desc"]).optional().default("desc"),
});
const todoQuerySchema = z.object({
  status: z.enum(["open", "done", "all"]).optional().default("all"),
  priority: z.nativeEnum(TodoPriority).optional(),
  tag: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  sortBy: z.enum(["dueDate", "priority", "createdAt"]).optional().default("dueDate"),
  order: z.enum(["asc", "desc"]).optional().default("asc"),
});

type AlbumCardInput = {
  id: number;
  name: string;
  description: string | null;
  coverUrl: string | null;
  viewPassword: string | null;
  createdAt: Date;
  photos: Array<{ id: number; url: string; thumbnailUrl: string | null }>;
  _count?: { photos: number };
};

function resolveAlbumCoverUrl(album: AlbumCardInput): string | null {
  if (album.coverUrl) return album.coverUrl;
  const firstPhoto = album.photos[0];
  if (!firstPhoto) return null;
  return firstPhoto.thumbnailUrl ?? firstPhoto.url;
}

function toAlbumCard(album: AlbumCardInput) {
  return {
    id: album.id,
    name: album.name,
    description: album.description,
    createdAt: album.createdAt,
    hasPassword: Boolean(album.viewPassword),
    photoCount: album._count?.photos ?? album.photos.length,
    coverUrl: album.coverUrl,
    coverPhoto: album.photos[0] ?? null,
    displayCoverUrl: resolveAlbumCoverUrl(album),
  };
}

function parseTags(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item)).filter(Boolean);
    }
  } catch {
    // backward-compatible fallback for legacy plain string tags
  }
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function toStartOfDay(value: string): Date {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function toEndOfDay(value: string): Date {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
}

function toPublicNoteDetail(note: {
  id: number;
  title: string;
  summary: string | null;
  content: string;
  category: NoteCategory;
  tags: string | null;
  status: NoteStatus;
  viewPassword: string | null;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
}) {
  return {
    ...note,
    tags: parseTags(note.tags),
    hasPassword: Boolean(note.viewPassword),
    viewPassword: undefined,
  };
}

router.get("/health", (_req, res) => {
  ok(res, { status: "ok", timestamp: new Date().toISOString() });
});

router.get("/home/summary", async (_req, res, next) => {
  try {
    const [notes, albums, todos] = await Promise.all([
      prisma.note.findMany({ where: { status: NoteStatus.PUBLISHED }, orderBy: { publishedAt: "desc" }, take: HOME_SECTION_LIMIT }),
      prisma.album.findMany({
        orderBy: { createdAt: "desc" },
        take: HOME_SECTION_LIMIT,
        include: {
          photos: { orderBy: { createdAt: "asc" }, take: 1 },
          _count: { select: { photos: true } },
        },
      }),
      prisma.todo.findMany({ where: { isCompleted: false }, orderBy: { dueDate: "asc" }, take: HOME_SECTION_LIMIT }),
    ]);

    ok(res, {
      notes,
      albums: albums.map((item) => toAlbumCard(item)),
      todos,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/notes", async (_req, res, next) => {
  try {
    const query = noteQuerySchema.parse(_req.query);
    const notes = await prisma.note.findMany({
      where: {
        status: NoteStatus.PUBLISHED,
        ...(query.category ? { category: query.category } : {}),
      },
      orderBy: { [query.sortBy]: query.order },
      select: {
        id: true,
        title: true,
        summary: true,
        category: true,
        tags: true,
        createdAt: true,
        updatedAt: true,
        publishedAt: true,
        viewPassword: true,
      },
    });

    const sanitized = notes
      .map((item) => ({
        ...item,
        tags: parseTags(item.tags),
        hasPassword: Boolean(item.viewPassword),
        viewPassword: undefined,
      }))
      .filter((item) => (query.tag ? item.tags.includes(query.tag) : true));
    ok(res, sanitized);
  } catch (error) {
    next(error);
  }
});

router.get("/notes/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const note = await prisma.note.findFirst({ where: { id, status: NoteStatus.PUBLISHED } });
    if (!note) {
      fail(res, 404, "Note not found");
      return;
    }

    if (note.viewPassword) {
      fail(res, 403, "Password required");
      return;
    }

    ok(res, toPublicNoteDetail(note));
  } catch (error) {
    next(error);
  }
});

router.post("/notes/:id/verify-password", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = passwordSchema.parse(req.body);
    const note = await prisma.note.findFirst({ where: { id, status: NoteStatus.PUBLISHED } });
    if (!note) {
      fail(res, 404, "Note not found");
      return;
    }

    if (!note.viewPassword) {
      ok(res, toPublicNoteDetail(note));
      return;
    }

    if (note.viewPassword !== body.password) {
      fail(res, 403, "Invalid password");
      return;
    }

    ok(res, toPublicNoteDetail(note));
  } catch (error) {
    next(error);
  }
});

router.get("/albums", async (_req, res, next) => {
  try {
    const albums = await prisma.album.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        photos: { orderBy: { createdAt: "asc" }, take: 1 },
        _count: { select: { photos: true } },
      },
    });

    ok(res, albums.map((item) => toAlbumCard(item)));
  } catch (error) {
    next(error);
  }
});

router.get("/albums/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const album = await prisma.album.findUnique({ where: { id }, include: { photos: { orderBy: { createdAt: "desc" } } } });
    if (!album) {
      fail(res, 404, "Album not found");
      return;
    }

    if (album.viewPassword) {
      fail(res, 403, "Password required");
      return;
    }

    ok(res, album);
  } catch (error) {
    next(error);
  }
});

router.post("/albums/:id/verify-password", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = passwordSchema.parse(req.body);
    const album = await prisma.album.findUnique({ where: { id }, include: { photos: { orderBy: { createdAt: "desc" } } } });
    if (!album) {
      fail(res, 404, "Album not found");
      return;
    }

    if (!album.viewPassword || album.viewPassword === body.password) {
      ok(res, album);
      return;
    }

    fail(res, 403, "Invalid password");
  } catch (error) {
    next(error);
  }
});

router.get("/todos", async (_req, res, next) => {
  try {
    const query = todoQuerySchema.parse(_req.query);
    const rangeStart = query.from ? toStartOfDay(query.from) : null;
    const rangeEnd = query.to ? toEndOfDay(query.to) : null;

    const rangeWhere = rangeEnd
      ? {
          OR: [
            {
              repeatType: RepeatType.NONE,
              dueDate: {
                ...(rangeStart ? { gte: rangeStart } : {}),
                lte: rangeEnd,
              },
            },
            {
              repeatType: { not: RepeatType.NONE },
              dueDate: { lte: rangeEnd },
            },
          ],
        }
      : rangeStart
        ? {
            OR: [
              { repeatType: RepeatType.NONE, dueDate: { gte: rangeStart } },
              { repeatType: { not: RepeatType.NONE } },
            ],
          }
        : {};

    const todos = await prisma.todo.findMany({
      where: {
        ...(query.status === "open" ? { isCompleted: false } : {}),
        ...(query.status === "done" ? { isCompleted: true } : {}),
        ...(query.priority ? { priority: query.priority } : {}),
        ...rangeWhere,
      },
      orderBy: { [query.sortBy]: query.order },
      include: {
        subtasks: true,
      },
    });
    const withTags = todos
      .map((item) => ({ ...item, tags: parseTags(item.tags), subtasks: item.subtasks.map((sub) => ({ ...sub, tags: parseTags(sub.tags) })) }))
      .filter((item) => (query.tag ? item.tags.includes(query.tag) : true));
    ok(res, withTags);
  } catch (error) {
    next(error);
  }
});

router.get("/showcase", async (_req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [featuredImages, books, videos, todayQuote, latestQuote] = await Promise.all([
      prisma.featuredImage.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }], take: HOME_SECTION_LIMIT }),
      prisma.book.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }], take: HOME_SECTION_LIMIT }),
      prisma.video.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }], take: HOME_SECTION_LIMIT }),
      prisma.dailyQuote.findFirst({ where: { displayDate: today }, orderBy: { createdAt: "desc" } }),
      prisma.dailyQuote.findFirst({ orderBy: { displayDate: "desc" } }),
    ]);

    ok(res, {
      featuredImages,
      books,
      dailyQuote: todayQuote ?? latestQuote,
      videos,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
