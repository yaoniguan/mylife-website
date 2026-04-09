export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export type User = { id: number; username: string; role: "ADMIN" };

export type Note = {
  id: number;
  title: string;
  content: string;
  category: "LIFE" | "STUDY";
  tags: string | null;
  coverImage: string | null;
  status: "DRAFT" | "PUBLISHED";
  hasPassword?: boolean;
  createdAt: string;
  publishedAt?: string | null;
};

export type Photo = {
  id: number;
  url: string;
  thumbnailUrl: string | null;
  description: string | null;
  takenAt: string | null;
  createdAt: string;
};

export type Album = {
  id: number;
  name: string;
  description: string | null;
  hasPassword?: boolean;
  createdAt: string;
  photos?: Photo[];
  coverPhoto?: Photo | null;
};

export type Todo = {
  id: number;
  title: string;
  description: string | null;
  category: "LIFE" | "STUDY";
  isCompleted: boolean;
  dueDate: string;
  repeatType: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";
};

export type Book = {
  id: number;
  title: string;
  author: string | null;
  coverUrl: string | null;
  status: "READING" | "FINISHED";
  reflection: string | null;
  displayOrder: number;
  createdAt: string;
};

export type Video = {
  id: number;
  title: string;
  url: string;
  type: "EMBED" | "UPLOAD";
  thumbnailUrl: string | null;
  displayOrder: number;
  createdAt: string;
};

export type DailyQuote = {
  id: number;
  content: string;
  displayDate: string;
  createdAt: string;
};

export type FeaturedImage = {
  id: number;
  url: string;
  displayOrder: number;
  createdAt: string;
};

export type ShowcasePayload = {
  featuredImages: FeaturedImage[];
  books: Book[];
  dailyQuote: DailyQuote | null;
  videos: Video[];
};