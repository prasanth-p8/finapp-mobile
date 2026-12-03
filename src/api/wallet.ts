import { api } from "./client";
import type { Wallet, TxnPage } from "../types";

export const getWallet = () =>
  api.get<Wallet>("/users/wallet").then((r) => r.data);

export const getTransactions = (params?: {
  type?: "sent" | "received";
  search?: string;
  page?: number;
  limit?: number;
}) => api.get<TxnPage>("/transactions", { params }).then((r) => r.data);
