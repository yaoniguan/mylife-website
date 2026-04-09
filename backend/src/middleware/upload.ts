import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { env } from "../config/env.js";

const uploadDir = path.resolve(process.cwd(), env.UPLOAD_DIR);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const imageAllowed = new Set(["image/jpeg", "image/png", "image/webp"]);
const videoAllowed = new Set(["video/mp4", "video/webm", "video/quicktime"]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!imageAllowed.has(file.mimetype)) {
      cb(new Error("Only jpeg/png/webp images are allowed"));
      return;
    }
    cb(null, true);
  },
});

export const uploadVideo = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_VIDEO_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!videoAllowed.has(file.mimetype)) {
      cb(new Error("Only mp4/webm/mov videos are allowed"));
      return;
    }
    cb(null, true);
  },
});

export function getUploadDir(): string {
  return uploadDir;
}