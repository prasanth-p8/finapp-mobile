import axios from "axios";
import { api } from "./client";
import { useAuthStore, TOKEN_KEY } from "../store/auth";
import { storage } from "../utils/storage";
import type { User } from "../types";
import { useLockStore } from "../store/lock";

type AuthResponse = { token: string; user: User };

export const login = (phone: string, password: string) =>
  api
    .post<AuthResponse>("/auth/login", { phone, password })
    .then((r) => r.data);

export const register = (name: string, phone: string, password: string) =>
  api
    .post<AuthResponse>("/auth/register", { name, phone, password })
    .then((r) => r.data);

export const setPin = (pin: string) =>
  api.post<{ user: User }>("/auth/set-pin", { pin }).then((r) => r.data);

// Runs once on app start: restores a saved login
export async function bootstrapSession() {
  try {
    await useLockStore.getState().load();
    const token = await storage.get(TOKEN_KEY);
    if (token) {
      try {
        const { data } = await api.get<{ user: User }>("/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        useAuthStore.setState({ token, user: data.user });
      } catch (e) {
        const status = axios.isAxiosError(e) ? e.response?.status : undefined;
        if (status === 401 || status === 404) await storage.remove(TOKEN_KEY);
      }
    }
  } finally {
    useAuthStore.setState({ hydrated: true });
  }
}
