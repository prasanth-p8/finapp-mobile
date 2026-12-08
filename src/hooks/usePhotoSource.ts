import type { ImageSource } from "expo-image";
import { api } from "../api/client";
import { useAuthStore } from "../store/auth";

// Turns a photo link from the API (e.g. "/users/avatar/<id>?v=...") into an
// image source with the login header. The link changes when the photo
// changes, so it doubles as the cache key. null -> show the initial.
export function usePhotoSource(
  photoUrl: string | null | undefined,
): ImageSource | null {
  const token = useAuthStore((s) => s.token);
  if (!photoUrl || !token) return null;
  const base = (api.defaults.baseURL ?? "").replace(/\/+$/, "");
  return {
    uri: `${base}${photoUrl}`,
    headers: { Authorization: `Bearer ${token}` },
    cacheKey: photoUrl,
  };
}
