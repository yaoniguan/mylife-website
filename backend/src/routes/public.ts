import { Router } from "express";
import { z } from "zod";
import { NoteStatus } from "@prisma/client";
import { ok, fail } from "../lib/http.js";
import { prisma } from "../lib/prisma.js";

const router = Router();

const passwordSchema = z.object({ password: z.string().min(1) });

router.get("/health", (_req, res) => {
  ok(res, { status: "ok", timestamp: new Date().toISOString() });
});

router.get("/home/summary", async (_req, res, next) => {
  try {
    const [notes, photos, todos] = await Promise.all([
      prisma.note.findMany({ where: { status: NoteStatus.PUBLISHED }, orderBy: { publishedAt: "desc" }, take: 5 }),
      prisma.photo.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { album: true } }),
      prisma.todo.findMany({ where: { isCompleted: false }, orderBy: { dueDate: "asc" }, take: 8 }),
    ]);

    ok(res, { notes, photos, todos });
  } catch (error) {
    next(error);
  }
});

router.get("/notes", async (_req, res, next) => {
  try {
    const notes = await prisma.note.findMany({
      where: { status: NoteStatus.PUBLISHED },
      orderBy: { publishedAt: "desc" },
      select: {
        id: true,
        title: true,
        category: true,
        tags: true,
        coverImage: true,
        createdAt: true,
        publishedAt: true,
        viewPassword: true,
      },
    });

    const sanitized = notes.map((item) => ({ ...item, hasPassword: Boolean(item.viewPassword), viewPassword: undefined }));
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

    ok(res, note);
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
      ok(res, note);
      return;
    }

    if (note.viewPassword !== body.password) {
      fail(res, 403, "Invalid password");
      return;
    }

    ok(res, note);
  } catch (error) {
    next(error);
  }
});

router.get("/albums", async (_req, res, next) => {
  try {
    const albums = await prisma.album.findMany({
      orderBy: { createdAt: "desc" },
      include: { photos: { orderBy: { createdAt: "asc" }, take: 1 } },
    });

    const transformed = albums.map((album) => ({
      id: album.id,
      name: album.name,
      description: album.description,
      createdAt: album.createdAt,
      hasPassword: Boolean(album.viewPassword),
      coverPhoto: album.photos[0] ?? null,
    }));

    ok(res, transformed);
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
    const todos = await prisma.todo.findMany({ orderBy: { dueDate: "asc" } });
    ok(res, todos);
  } catch (error) {
    next(error);
  }
});

router.get("/showcase", async (_req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [featuredImages, books, videos, todayQuote, latestQuote] = await Promise.all([
      prisma.featuredImage.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.book.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.video.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] }),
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