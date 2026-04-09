import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { fail, getBearerToken } from "../lib/http.js";
import { AuthTokenPayload } from "../types/api.js";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthTokenPayload;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    fail(res, 401, "Unauthorized");
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
    req.auth = payload;
    next();
  } catch {
    fail(res, 401, "Invalid or expired token");
  }
}
