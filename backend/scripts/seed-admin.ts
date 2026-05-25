import bcrypt from "bcryptjs";
import { BookStatus, VideoType } from "@prisma/client";
import { env } from "../src/config/env.js";
import { prisma } from "../src/lib/prisma.js";

async function seedAdmin(): Promise<void> {
  const exists = await prisma.user.findUnique({ where: { username: env.ADMIN_USERNAME } });
  if (exists) {
    console.log(`Admin already exists: ${env.ADMIN_USERNAME}`);
    return;
  }

  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
  await prisma.user.create({
    data: {
      username: env.ADMIN_USERNAME,
      passwordHash,
      email: env.ADMIN_EMAIL,
    },
  });

  console.log(`Admin created: ${env.ADMIN_USERNAME}`);
}

async function seedShowcase(): Promise<void> {
  const [bookCount, videoCount, quoteCount, imageCount] = await Promise.all([
    prisma.book.count(),
    prisma.video.count(),
    prisma.dailyQuote.count(),
    prisma.featuredImage.count(),
  ]);

  if (bookCount === 0) {
    await prisma.book.createMany({
      data: [
        {
          title: "设计中的设计",
          author: "原研哉",
          coverUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800",
          status: BookStatus.FINISHED,
          reflection: "在信息噪音中重新理解设计的本质。",
          displayOrder: 1,
        },
        {
          title: "人类简史",
          author: "尤瓦尔·赫拉利",
          coverUrl: "https://images.unsplash.com/photo-1526243741027-444d633d7365?w=800",
          status: BookStatus.READING,
          reflection: "阅读中，持续记录关键观点与思考。",
          displayOrder: 2,
        },
      ],
    });
    console.log("Seeded books");
  }

  if (videoCount === 0) {
    await prisma.video.createMany({
      data: [
        {
          title: "MyLife Trailer",
          url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
          type: VideoType.EMBED,
          thumbnailUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200",
          displayOrder: 1,
        },
      ],
    });
    console.log("Seeded videos");
  }

  if (quoteCount === 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await prisma.dailyQuote.create({
      data: {
        content: "日日自新，步履不停。",
        displayDate: today,
      },
    });
    console.log("Seeded daily quote");
  }

  if (imageCount === 0) {
    await prisma.featuredImage.createMany({
      data: [
        { url: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=1200", displayOrder: 1 },
        { url: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200", displayOrder: 2 },
      ],
    });
    console.log("Seeded featured images");
  }
}

async function main(): Promise<void> {
  await seedAdmin();
  await seedShowcase();
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
