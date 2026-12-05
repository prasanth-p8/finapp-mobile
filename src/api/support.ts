import { useQuery } from "@tanstack/react-query";
import { api } from "./client";
import type { SupportInfo } from "../types";

// Shown until the server responds (or if it can't be reached)
export const FALLBACK_SUPPORT: SupportInfo = {
  contact: {
    whatsapp: "918610972489",
    phone: "+91 86109 72489",
    email: "support@finapp.com",
    address: "FinApp HQ, Chennai, Tamil Nadu, India",
  },
  dos: [
    "Keep your UPI PIN secret — memorise it, don't write it down",
    "Check the receiver's name before you pay",
    "Use only the official FinApp app to make payments",
  ],
  donts: [
    "Never share your PIN, password or OTP — not even with FinApp staff",
    "Don't enter your PIN to receive money — PIN is only for paying",
    "Don't click payment links from unknown SMS or WhatsApp messages",
  ],
};

export function useSupportInfo() {
  const { data } = useQuery({
    queryKey: ["support"],
    queryFn: () => api.get<SupportInfo>("/support").then((r) => r.data),
    staleTime: 60 * 60 * 1000,
  });
  return data ?? FALLBACK_SUPPORT;
}
