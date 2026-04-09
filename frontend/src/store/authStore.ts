import { create } from "zustand";
import { api } from "../lib/api";
import type { User } from "../types";

type AuthState = {
  token: string | null;
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem("mylife_token"),
  user: null,
  login: async (username, password) => {
    const data = await api.post<{ token: string; user: User }>("/auth/login", { username, password });
    localStorage.setItem("mylife_token", data.token);
    set({ token: data.token, user: data.user });
  },
  logout: () => {
    localStorage.removeItem("mylife_token");
    set({ token: null, user: null });
  },
}));

export async function ensureAuthUser(): Promise<void> {
  const { token } = useAuthStore.getState();
  if (!token) return;
  try {
    const user = await api.get<User>("/auth/me", token);
    useAuthStore.setState({ user });
  } catch {
    useAuthStore.getState().logout();
  }
}