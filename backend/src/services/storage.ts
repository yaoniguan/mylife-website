import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getUploadDir } from "../middleware/upload.js";

function extFromMime(mime: string): string {
  if (mime.includes("png")) return "png";
  if (mime.includes("webp")) return "webp";
  if (mime.includes("quicktime")) return "mov";
  if (mime.includes("webm")) return "webm";
  return mime.includes("video") ? "mp4" : "jpg";
}

function randomName(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

async function ensureDir(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true });
}

export async function saveImageWithThumbnail(file: Express.Multer.File): Promise<{ url: string; thumbnailUrl: string }> {
  const ext = extFromMime(file.mimetype);
  const name = randomName();
  const fullName = `${name}.${ext}`;
  const thumbName = `${name}-thumb.${ext}`;

  const root = getUploadDir();
  const originalPath = path.join(root, fullName);
  const thumbPath = path.join(root, thumbName);

  await fs.writeFile(originalPath, file.buffer);
  await sharp(file.buffer).resize(480).toFile(thumbPath);

  return {
    url: `/uploads/${fullName}`,
    thumbnailUrl: `/uploads/${thumbName}`,
  };
}

export async function saveVideoFile(file: Express.Multer.File): Promise<{ url: string }> {
  const ext = extFromMime(file.mimetype);
  const folder = path.join(getUploadDir(), "videos");
  await ensureDir(folder);

  const fileName = `${randomName()}.${ext}`;
  const fullPath = path.join(folder, fileName);
  await fs.writeFile(fullPath, file.buffer);

  return { url: `/uploads/videos/${fileName}` };
}