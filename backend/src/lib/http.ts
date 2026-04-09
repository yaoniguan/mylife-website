import { Request, Response } from "express";

export function ok<T>(res: Response, data: T, message?: string): void {
  res.json({ success: true, message, data });
}

export function fail(res: Response, status: number, message: string): void {
  res.status(status).json({ success: false, message });
}

export function parseOptionalArray(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      return value.split(",").map((item) => item.trim()).filter(Boolean);
    }
  }
  return [];
}

export function toDateOnly(value: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date");
  }
  return date;
}

export function getBearerToken(req: Request): string | null {
  const auth = req.header("authorization");
  if (!auth) return null;
  const [type, token] = auth.split(" ");
  if (type !== "Bearer" || !token) return null;
  return token;
}
