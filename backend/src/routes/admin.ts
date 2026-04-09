import { Router } from "express";
import { BookStatus, NoteCategory, NoteStatus, RepeatType, VideoType } from "@prisma/client";
import { z } from "zod";
import { ok, parseOptionalArray, toDateOnly } from "../lib/http.js";
import { prisma } from "../lib/prisma.js";
import { upload, uploadVideo } from "../middleware/upload.js";
import { saveImageWithThumbnail, saveVideoFile } from "../services/storage.js";

const router = Router();

const noteSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  category: z.nativeEnum(NoteCategory),
  tags: z.union([z.string(), z.array(z.string())]).optional(),
  coverImage: z.string().optional().nullable(),
  status: z.nativeEnum(NoteStatus),
  viewPassword: z.string().optional().nullable(),
});

const albumSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  viewPassword: z.string().optional().nullable(),
});

const todoSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  category: z.nativeEnum(NoteCategory),
  dueDate: z.string().min(1),
  dueTime: z.string().optional().nullable(),
  repeatType: z.nativeEnum(RepeatType).default(RepeatType.NONE),
  parentId: z.number().optional().nullable(),
  isCompleted: z.boolean().optional(),
});

const bookSchema = z.object({
  title: z.string().min(1),
  author: z.string().optional().nullable(),
  coverUrl: z.string().optional().nullable(),
  status: z.nativeEnum(BookStatus).default(BookStatus.READING),
  reflection: z.string().optional().nullable(),
  displayOrder: z.coerce.number().int().default(0),
});

const videoSchema = z.object({
  title: z.string().min(1),
  url: z.string().min(1),
  type: z.nativeEnum(VideoType).default(VideoType.EMBED),
  thumbnailUrl: z.string().optional().nullable(),
  displayOrder: z.coerce.number().int().default(0),
});

const dailyQuoteSchema = z.object({
  content: z.string().min(1),
  displayDate: z.string().min(1),
});

const featuredImageSchema = z.object({
  url: z.string().min(1),
  displayOrder: z.coerce.number().int().default(0),
});

router.get("/notes", async (_req, res, next) => {
  try {
    const notes = await prisma.note.findMany({ orderBy: { updatedAt: "desc" } });
    ok(res, notes);
  } catch (error) {
    next(error);
  }
});

router.post("/notes", async (req, res, next) => {
  try {
    const body = noteSchema.parse(req.body);
    const created = await prisma.note.create({
      data: {
        title: body.title,
        content: body.content,
        category: body.category,
        tags: JSON.stringify(parseOptionalArray(body.tags)),
        coverImage: body.coverImage || null,
        status: body.status,
        viewPassword: body.viewPassword || null,
        publishedAt: body.status === NoteStatus.PUBLISHED ? new Date() : null,
      },
    });

    ok(res, created, "Note created");
  } catch (error) {
    next(error);
  }
});

router.put("/notes/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = noteSchema.partial().parse(req.body);
    const updated = await prisma.note.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.content !== undefined ? { content: body.content } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.tags !== undefined ? { tags: JSON.stringify(parseOptionalArray(body.tags)) } : {}),
        ...(body.coverImage !== undefined ? { coverImage: body.coverImage } : {}),
        ...(body.status !== undefined
          ? {
              status: body.status,
              publishedAt: body.status === NoteStatus.PUBLISHED ? new Date() : null,
            }
          : {}),
        ...(body.viewPassword !== undefined ? { viewPassword: body.viewPassword } : {}),
      },
    });

    ok(res, updated, "Note updated");
  } catch (error) {
    next(error);
  }
});

router.delete("/notes/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.note.delete({ where: { id } });
    ok(res, { id }, "Note deleted");
  } catch (error) {
    next(error);
  }
});

router.get("/albums", async (_req, res, next) => {
  try {
    const albums = await prisma.album.findMany({ include: { photos: true }, orderBy: { createdAt: "desc" } });
    ok(res, albums);
  } catch (error) {
    next(error);
  }
});

router.post("/albums", async (req, res, next) => {
  try {
    const body = albumSchema.parse(req.body);
    const created = await prisma.album.create({ data: body });
    ok(res, created, "Album created");
  } catch (error) {
    next(error);
  }
});

router.put("/albums/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = albumSchema.partial().parse(req.body);
    const updated = await prisma.album.update({ where: { id }, data: body });
    ok(res, updated, "Album updated");
  } catch (error) {
    next(error);
  }
});

router.delete("/albums/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.album.delete({ where: { id } });
    ok(res, { id }, "Album deleted");
  } catch (error) {
    next(error);
  }
});

router.post("/albums/:id/photos", upload.single("file"), async (req, res, next) => {
  try {
    const albumId = Number(req.params.id);
    if (!req.file) {
      throw new Error("Image file is required (field: file)");
    }

    const image = await saveImageWithThumbnail(req.file);
    const photo = await prisma.photo.create({
      data: {
        albumId,
        url: image.url,
        thumbnailUrl: image.thumbnailUrl,
        description: typeof req.body.description === "string" ? req.body.description : null,
        takenAt: typeof req.body.takenAt === "string" ? new Date(req.body.takenAt) : null,
      },
    });

    ok(res, photo, "Photo uploaded");
  } catch (error) {
    next(error);
  }
});

router.delete("/photos/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.photo.delete({ where: { id } });
    ok(res, { id }, "Photo deleted");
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

router.post("/todos", async (req, res, next) => {
  try {
    const body = todoSchema.parse(req.body);
    const created = await prisma.todo.create({
      data: {
        title: body.title,
        description: body.description ?? null,
        category: body.category,
        dueDate: toDateOnly(body.dueDate),
        dueTime: body.dueTime ? new Date(body.dueTime) : null,
        repeatType: body.repeatType,
        parentId: body.parentId ?? null,
        isCompleted: body.isCompleted ?? false,
        completedAt: body.isCompleted ? new Date() : null,
      },
    });
    ok(res, created, "Todo created");
  } catch (error) {
    next(error);
  }
});

router.put("/todos/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = todoSchema.partial().parse(req.body);
    const updated = await prisma.todo.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.dueDate !== undefined ? { dueDate: toDateOnly(body.dueDate) } : {}),
        ...(body.dueTime !== undefined ? { dueTime: body.dueTime ? new Date(body.dueTime) : null } : {}),
        ...(body.repeatType !== undefined ? { repeatType: body.repeatType } : {}),
        ...(body.parentId !== undefined ? { parentId: body.parentId } : {}),
        ...(body.isCompleted !== undefined
          ? {
              isCompleted: body.isCompleted,
              completedAt: body.isCompleted ? new Date() : null,
            }
          : {}),
      },
    });

    ok(res, updated, "Todo updated");
  } catch (error) {
    next(error);
  }
});

router.delete("/todos/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.todo.delete({ where: { id } });
    ok(res, { id }, "Todo deleted");
  } catch (error) {
    next(error);
  }
});

router.get("/books", async (_req, res, next) => {
  try {
    const books = await prisma.book.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] });
    ok(res, books);
  } catch (error) {
    next(error);
  }
});

router.post("/books", async (req, res, next) => {
  try {
    const body = bookSchema.parse(req.body);
    const created = await prisma.book.create({ data: body });
    ok(res, created, "Book created");
  } catch (error) {
    next(error);
  }
});

router.put("/books/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = bookSchema.partial().parse(req.body);
    const updated = await prisma.book.update({ where: { id }, data: body });
    ok(res, updated, "Book updated");
  } catch (error) {
    next(error);
  }
});

router.delete("/books/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.book.delete({ where: { id } });
    ok(res, { id }, "Book deleted");
  } catch (error) {
    next(error);
  }
});

router.get("/videos", async (_req, res, next) => {
  try {
    const videos = await prisma.video.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] });
    ok(res, videos);
  } catch (error) {
    next(error);
  }
});

router.post("/videos/upload", uploadVideo.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new Error("Video file is required (field: file)");
    }

    const file = await saveVideoFile(req.file);
    ok(res, file, "Video uploaded");
  } catch (error) {
    next(error);
  }
});

router.post("/videos", async (req, res, next) => {
  try {
    const body = videoSchema.parse(req.body);
    const created = await prisma.video.create({ data: body });
    ok(res, created, "Video created");
  } catch (error) {
    next(error);
  }
});

router.put("/videos/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = videoSchema.partial().parse(req.body);
    const updated = await prisma.video.update({ where: { id }, data: body });
    ok(res, updated, "Video updated");
  } catch (error) {
    next(error);
  }
});

router.delete("/videos/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.video.delete({ where: { id } });
    ok(res, { id }, "Video deleted");
  } catch (error) {
    next(error);
  }
});

router.get("/daily-quotes", async (_req, res, next) => {
  try {
    const quotes = await prisma.dailyQuote.findMany({ orderBy: { displayDate: "desc" } });
    ok(res, quotes);
  } catch (error) {
    next(error);
  }
});

router.post("/daily-quotes", async (req, res, next) => {
  try {
    const body = dailyQuoteSchema.parse(req.body);
    const created = await prisma.dailyQuote.create({
      data: {
        content: body.content,
        displayDate: toDateOnly(body.displayDate),
      },
    });
    ok(res, created, "Daily quote created");
  } catch (error) {
    next(error);
  }
});

router.put("/daily-quotes/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = dailyQuoteSchema.partial().parse(req.body);
    const updated = await prisma.dailyQuote.update({
      where: { id },
      data: {
        ...(body.content !== undefined ? { content: body.content } : {}),
        ...(body.displayDate !== undefined ? { displayDate: toDateOnly(body.displayDate) } : {}),
      },
    });
    ok(res, updated, "Daily quote updated");
  } catch (error) {
    next(error);
  }
});

router.delete("/daily-quotes/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.dailyQuote.delete({ where: { id } });
    ok(res, { id }, "Daily quote deleted");
  } catch (error) {
    next(error);
  }
});

router.get("/featured-images", async (_req, res, next) => {
  try {
    const images = await prisma.featuredImage.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] });
    ok(res, images);
  } catch (error) {
    next(error);
  }
});

router.post("/featured-images/upload", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new Error("Image file is required (field: file)");
    }

    const image = await saveImageWithThumbnail(req.file);
    ok(res, { url: image.url, thumbnailUrl: image.thumbnailUrl }, "Featured image uploaded");
  } catch (error) {
    next(error);
  }
});

router.post("/featured-images", async (req, res, next) => {
  try {
    const body = featuredImageSchema.parse(req.body);
    const created = await prisma.featuredImage.create({ data: body });
    ok(res, created, "Featured image created");
  } catch (error) {
    next(error);
  }
});

router.put("/featured-images/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = featuredImageSchema.partial().parse(req.body);
    const updated = await prisma.featuredImage.update({ where: { id }, data: body });
    ok(res, updated, "Featured image updated");
  } catch (error) {
    next(error);
  }
});

router.delete("/featured-images/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.featuredImage.delete({ where: { id } });
    ok(res, { id }, "Featured image deleted");
  } catch (error) {
    next(error);
  }
});

export default router;