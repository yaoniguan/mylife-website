import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { ok, fail } from "../lib/http.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

router.post("/login", async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { username: body.username } });
    if (!user) {
      fail(res, 401, "Invalid username or password");
      return;
    }

    const matched = await bcrypt.compare(body.password, user.passwordHash);
    if (!matched) {
      fail(res, 401, "Invalid username or password");
      return;
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"] }
    );

    await prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } });

    ok(res, { token, user: { id: user.id, username: user.username, role: user.role } }, "Login success");
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const auth = req.auth!;
    const user = await prisma.user.findUnique({
      where: { id: auth.userId },
      select: { id: true, username: true, role: true, email: true, lastLogin: true },
    });

    if (!user) {
      fail(res, 404, "User not found");
      return;
    }

    ok(res, user);
  } catch (error) {
    next(error);
  }
});

export default router;