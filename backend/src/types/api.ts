export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type AuthTokenPayload = {
  userId: number;
  username: string;
  role: "ADMIN";
};
