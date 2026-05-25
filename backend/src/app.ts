import path from "node:path";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler, notFound } from "./middleware/error.js";
import adminRouter from "./routes/admin.js";
import authRouter from "./routes/auth.js";
import publicRouter from "./routes/public.js";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(
  "/uploads",
  express.static(path.resolve(process.cwd(), env.UPLOAD_DIR), {
    setHeaders: (res) => {
      // Allow frontend dev server (different origin/port) to render uploaded assets.
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    },
  }),
);

app.use("/api", publicRouter);
app.use("/api/auth", authRouter);
app.use("/api/admin", requireAuth, adminRouter);

app.use(notFound);
app.use(errorHandler);
