import { isAxiosError } from "axios";
import { api } from "./client";
import {
  useAuthStore,
  LEGACY_TOKEN_KEY,
  DEVICE_KEY,
  type Device,
} from "../store/auth";
import { storage } from "../utils/storage";
import type { User } from "../types";
import { useLockStore } from "../store/lock";

type AuthResponse = { token: string; user: User };

export const login = (phone: string, password: string) =>
  api
    .post<AuthResponse>("/auth/login", { phone, password })
    .then((r) => r.data);

export const register = (
  name: string,
  phone: string,
  email: string,
  password: string,
) =>
  api
    .post<AuthResponse>("/auth/register", { name, phone, email, password })
    .then((r) => r.data);

export const setPin = (pin: string) =>
  api.post<{ user: User }>("/auth/set-pin", { pin }).then((r) => r.data);

export const forgotPassword = (phone: string) =>
  api
    .post<{
      message: string;
      resendAfter: number; // seconds
      devOtp?: string;
    }>("/auth/forgot-password", {
      phone,
    })
    .then((r) => r.data);

export const resetPassword = (phone: string, otp: string, password: string) =>
  api
    .post<{ message: string }>("/auth/reset-password", {
      phone,
      otp,
      password,
    })
    .then((r) => r.data);

export const resetPin = (phone: string, password: string, pin: string) =>
  api
    .post<{ message: string }>("/auth/reset-pin", { phone, password, pin })
    .then((r) => r.data);

// Registers this device with a 6-digit login MPIN (needs a session)
export const setMpin = (mpin: string) =>
  api
    .post<{ deviceToken: string; user: User }>("/auth/mpin", { mpin })
    .then((r) => r.data);

// New phone, account already has an MPIN: confirm it to register the phone
export const verifyMpin = (mpin: string) =>
  api
    .post<{ deviceToken: string; user: User }>("/auth/mpin/verify", { mpin })
    .then((r) => r.data);

// Quick login on a registered device
export const mpinLogin = (deviceToken: string, mpin: string) =>
  api
    .post<AuthResponse>("/auth/mpin-login", { deviceToken, mpin })
    .then((r) => r.data);

// Un-registers this device on the server (best effort) and locally
export async function forgetThisDevice() {
  const device = useAuthStore.getState().device;
  if (device) {
    await api
      .post("/auth/device/forget", { deviceToken: device.token })
      .catch(() => {}); // still forget it locally if offline
  }
  await useLockStore.getState().disable();
  await useAuthStore.getState().forgetDevice();
}

// Server error code from a failed request, e.g. "WRONG_MPIN"
export const errorCode = (e: unknown): string | undefined =>
  isAxiosError(e) ? e.response?.data?.code : undefined;

// Runs once on app start: loads the registered device (if any). The session
// itself is never restored; the user unlocks with their MPIN each launch.
export async function bootstrapSession() {
  try {
    await useLockStore.getState().load();
    await storage.remove(LEGACY_TOKEN_KEY);
    const raw = await storage.get(DEVICE_KEY);
    if (raw) {
      try {
        const device = JSON.parse(raw) as Device;
        if (device?.token) useAuthStore.setState({ device });
      } catch {
        await storage.remove(DEVICE_KEY);
      }
    }
  } finally {
    useAuthStore.setState({ hydrated: true });
  }
}

// Deactivates the account (data is kept; re-activation happens at a branch)
export const deactivateAccount = (password: string, otp: string) =>
  api
    .post<{ message: string }>("/users/deactivate", { password, otp })
    .then((r) => r.data);

// Profile > Security. Each change needs the current password, then an OTP
// emailed by requestSecurityOtp.
type Changed = { message: string; user: User };
export type SecurityPurpose = "password" | "pin" | "mpin" | "deactivate";

export const requestSecurityOtp = (
  purpose: SecurityPurpose,
  password: string,
) =>
  api
    .post<{
      message: string;
      sentTo: string; // masked email (or phone), e.g. "pr****@gmail.com"
      resendAfter: number; // seconds
      devOtp?: string;
    }>("/auth/security-otp", { purpose, password })
    .then((r) => r.data);

export const changePassword = (
  currentPassword: string,
  newPassword: string,
  otp: string,
) =>
  api
    .post<{ message: string }>("/auth/change-password", {
      currentPassword,
      newPassword,
      otp,
    })
    .then((r) => r.data);

export const changePin = (password: string, pin: string, otp: string) =>
  api
    .post<Changed>("/auth/change-pin", { password, pin, otp })
    .then((r) => r.data);

export const changeMpin = (password: string, mpin: string, otp: string) =>
  api
    .post<Changed>("/auth/change-mpin", { password, mpin, otp })
    .then((r) => r.data);
