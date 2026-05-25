import {
  BookStatus,
  NoteCategory,
  NoteStatus,
  RepeatType,
  TodoPriority,
  VideoType,
} from "@prisma/client";
import { prisma } from "../src/lib/prisma.js";

const IMAGE_POOL = [
  "https://images.unsplash.com/photo-1490730141103-6cac27aaab94",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b",
  "https://images.unsplash.com/photo-1519817650390-64a93db51149",
  "https://images.unsplash.com/photo-1493244040629-496f6d136cc3",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e",
  "https://images.unsplash.com/photo-1473447198193-1d245f4f03f4",
  "https://images.unsplash.com/photo-1521292270410-a8c4d716d518",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
  "https://images.unsplash.com/photo-1518623489648-a173ef7824f3",
  "https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f",
];

const VIDEO_POOL = [
  { title: "Silent Morning Desk", url: "https://www.youtube.com/embed/2Vv-BfVoq4g" },
  { title: "Weekly Reflection", url: "https://www.youtube.com/embed/kXYiU_JCYtU" },
  { title: "Focus Ambient Session", url: "https://www.youtube.com/embed/fLexgOxsZu0" },
  { title: "Weekend Travel Clip", url: "https://www.youtube.com/embed/oRdxUFDoQe0" },
];

const QUOTE_POOL = [
  "Small progress still counts as progress.",
  "Build gently, but keep building every day.",
  "Clarity comes after action, not before it.",
  "Protect your energy, then protect your focus.",
  "Done is better than perfect when shipping.",
  "Take notes. Patterns appear over time.",
  "A calm day is also a successful day.",
];

function buildRunId(): string {
  return new Date().toISOString().replace(/\D/g, "").slice(0, 14);
}

function withImage(base: string, width: number): string {
  return `${base}?auto=format&fit=crop&w=${width}&q=80`;
}

function plusDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

async function seedNotes(runId: string): Promise<number> {
  const tags = [
    ["demo", runId, "life", "journal"],
    ["demo", runId, "study", "notes"],
    ["demo", runId, "planning", "weekly"],
    ["demo", runId, "reflection"],
  ];

  const count = 12;
  for (let i = 0; i < count; i += 1) {
    const isPublished = i % 4 !== 0;
    const category = i % 2 === 0 ? NoteCategory.LIFE : NoteCategory.STUDY;
    const password = i % 5 === 0 ? "123456" : null;

    await prisma.note.create({
      data: {
        title: `[DEMO-${runId}] Note ${i + 1}`,
        summary: `Demo summary ${i + 1}: short preview text for list cards.`,
        content: [
          `# Demo Note ${i + 1}`,
          "",
          "This is generated demo content for local preview.",
          "",
          `- run: ${runId}`,
          `- category: ${category}`,
          "",
          "## Highlights",
          "- Keep the frontend rich for browsing.",
          "- This entry is safe to delete later.",
        ].join("\n"),
        category,
        tags: JSON.stringify(tags[i % tags.length]),
        status: isPublished ? NoteStatus.PUBLISHED : NoteStatus.DRAFT,
        viewPassword: password,
        publishedAt: isPublished ? plusDays(new Date(), -i) : null,
      },
    });
  }

  return count;
}

async function seedAlbumsAndPhotos(runId: string): Promise<{ albums: number; photos: number }> {
  const albumCount = 6;
  const photosPerAlbum = 5;
  let photoCount = 0;

  for (let i = 0; i < albumCount; i += 1) {
    const coverBase = IMAGE_POOL[i % IMAGE_POOL.length];
    const album = await prisma.album.create({
      data: {
        name: `[DEMO-${runId}] Album ${i + 1}`,
        description: `Demo album ${i + 1} for homepage and album listing.`,
        coverUrl: withImage(coverBase, 1280),
      },
    });

    const photos = Array.from({ length: photosPerAlbum }).map((_, p) => {
      const imageBase = IMAGE_POOL[(i * photosPerAlbum + p) % IMAGE_POOL.length];
      return {
        albumId: album.id,
        url: withImage(imageBase, 1280),
        thumbnailUrl: withImage(imageBase, 640),
        description: `Demo photo ${p + 1} in album ${i + 1}`,
        takenAt: plusDays(new Date(), -(i * 3 + p)),
      };
    });

    await prisma.photo.createMany({ data: photos });
    photoCount += photos.length;
  }

  return { albums: albumCount, photos: photoCount };
}

async function seedTodos(runId: string): Promise<number> {
  const parentCount = 12;
  const parents: Array<{ id: number; index: number }> = [];

  for (let i = 0; i < parentCount; i += 1) {
    const repeat =
      i % 5 === 0
        ? RepeatType.WEEKLY
        : i % 4 === 0
          ? RepeatType.MONTHLY
          : i % 3 === 0
            ? RepeatType.DAILY
            : RepeatType.NONE;

    const created = await prisma.todo.create({
      data: {
        title: `[DEMO-${runId}] Task ${i + 1}`,
        description: "Generated demo todo item for calendar/list preview.",
        category: NoteCategory.LIFE,
        priority: (["P1", "P2", "P3", "P4"][i % 4] as TodoPriority),
        tags: JSON.stringify(["demo", runId, i % 2 === 0 ? "home" : "work"]),
        dueDate: plusDays(new Date(), i - 6),
        repeatType: repeat,
        isCompleted: i % 5 === 0,
        completedAt: i % 5 === 0 ? plusDays(new Date(), -(i % 3)) : null,
      },
    });

    parents.push({ id: created.id, index: i });
  }

  const subtasksData = parents.slice(0, 6).flatMap((parent, idx) => {
    return Array.from({ length: 2 }).map((_, j) => ({
      title: `[DEMO-${runId}] Subtask ${idx + 1}-${j + 1}`,
      description: "Generated child task.",
      category: NoteCategory.LIFE,
      priority: (["P2", "P3", "P4"][(idx + j) % 3] as TodoPriority),
      tags: JSON.stringify(["demo", runId, "subtask"]),
      dueDate: plusDays(new Date(), idx + j),
      repeatType: RepeatType.NONE,
      parentId: parent.id,
      isCompleted: j === 1 && parent.index % 2 === 0,
      completedAt: j === 1 && parent.index % 2 === 0 ? new Date() : null,
    }));
  });

  await prisma.todo.createMany({ data: subtasksData });
  return parentCount + subtasksData.length;
}

async function seedShowcase(runId: string): Promise<{
  books: number;
  videos: number;
  quotes: number;
  featuredImages: number;
}> {
  const books = Array.from({ length: 6 }).map((_, i) => ({
    title: `[DEMO-${runId}] Book ${i + 1}`,
    author: `Author ${i + 1}`,
    coverUrl: withImage(IMAGE_POOL[(i + 2) % IMAGE_POOL.length], 900),
    status: i % 2 === 0 ? BookStatus.READING : BookStatus.FINISHED,
    reflection: `Reflection ${i + 1}: demo content for showcase cards.`,
    displayOrder: i + 1,
  }));

  const videos = VIDEO_POOL.map((item, i) => ({
    title: `[DEMO-${runId}] ${item.title}`,
    url: item.url,
    type: VideoType.EMBED,
    thumbnailUrl: withImage(IMAGE_POOL[(i + 4) % IMAGE_POOL.length], 1200),
    displayOrder: i + 1,
  }));

  const images = Array.from({ length: 8 }).map((_, i) => ({
    url: withImage(IMAGE_POOL[(i + 6) % IMAGE_POOL.length], 1400),
    displayOrder: i + 1,
  }));

  await prisma.book.createMany({ data: books });
  await prisma.video.createMany({ data: videos });
  await prisma.featuredImage.createMany({ data: images });

  const quoteBase = new Date();
  quoteBase.setHours(0, 0, 0, 0);

  let cursor = plusDays(quoteBase, 1);
  for (let i = 0; i < QUOTE_POOL.length; i += 1) {
    let created = false;
    while (!created) {
      try {
        await prisma.dailyQuote.create({
          data: {
            content: `[DEMO-${runId}] ${QUOTE_POOL[i]}`,
            displayDate: cursor,
          },
        });
        created = true;
        cursor = plusDays(cursor, 1);
      } catch (error) {
        if ((error as { code?: string }).code === "P2002") {
          cursor = plusDays(cursor, 1);
          continue;
        }
        throw error;
      }
    }
  }

  return {
    books: books.length,
    videos: videos.length,
    quotes: QUOTE_POOL.length,
    featuredImages: images.length,
  };
}

async function main(): Promise<void> {
  const runId = buildRunId();
  console.log(`\n[seed-demo] start run ${runId}`);

  const notes = await seedNotes(runId);
  const albumResult = await seedAlbumsAndPhotos(runId);
  const todos = await seedTodos(runId);
  const showcaseResult = await seedShowcase(runId);

  console.log("[seed-demo] done");
  console.log(
    JSON.stringify(
      {
        runId,
        notes,
        albums: albumResult.albums,
        photos: albumResult.photos,
        todos,
        books: showcaseResult.books,
        videos: showcaseResult.videos,
        quotes: showcaseResult.quotes,
        featuredImages: showcaseResult.featuredImages,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error("[seed-demo] failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
