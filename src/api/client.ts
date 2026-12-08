import { create, isAxiosError } from "axios";
import { useAuthStore } from "../store/auth";
import { useLockStore } from "../store/lock";
import { showMessage } from "../components/Dialog";

export const api = create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  // Render's free plan sleeps when idle and can take ~1 min to wake up
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let deactivatedShown = false;

// Account was deactivated (possibly from another phone) while logged in:
// forget this phone and show the branch message once
api.interceptors.response.use(undefined, async (err) => {
  if (
    isAxiosError(err) &&
    err.response?.status === 403 &&
    err.response.data?.code === "ACCOUNT_DEACTIVATED" &&
    useAuthStore.getState().token &&
    !deactivatedShown
  ) {
    deactivatedShown = true;
    showMessage("Account deactivated", err.response.data.message, {
      danger: true,
      icon: "lock-closed",
    }).then(() => (deactivatedShown = false));
    await useLockStore.getState().disable();
    await useAuthStore.getState().forgetDevice();
  }
  return Promise.reject(err);
});

// Session expired while the app was open: drop the session (the device
// stays registered), so the app shows the MPIN screen again
api.interceptors.response.use(undefined, (err) => {
  if (
    isAxiosError(err) &&
    err.response?.status === 401 &&
    err.response.data?.code === "TOKEN_INVALID" &&
    useAuthStore.getState().token
  ) {
    useAuthStore.getState().signOut();
  }
  return Promise.reject(err);
});

export function getErrorMessage(err: unknown): string {
  if (isAxiosError(err)) {
    if (!err.response) return "Cannot reach the server. Check your network.";
    return err.response.data?.message ?? "Something went wrong";
  }
  return "Something went wrong";
}
