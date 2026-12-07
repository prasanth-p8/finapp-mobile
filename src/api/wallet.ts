import { api } from "./client";
import type { Wallet, TxnPage, Txn, AccountDetails } from "../types";

export const getWallet = () =>
  api.get<Wallet>("/users/wallet").then((r) => r.data);

export const getAccount = () =>
  api.get<AccountDetails>("/users/account").then((r) => r.data);

export const setAvatar = (avatar: string) =>
  api
    .put<{ avatar: string }>("/users/avatar", { avatar }, { timeout: 30000 })
    .then((r) => r.data);

export const removeAvatar = () =>
  api.delete<{ avatar: null }>("/users/avatar").then((r) => r.data);

export const getTransactions = (params?: {
  type?: "sent" | "received";
  search?: string;
  page?: number;
  limit?: number;
}) => api.get<TxnPage>("/transactions", { params }).then((r) => r.data);

export const lookupUpi = (upi: string) =>
  api
    .get<{ name: string; upiId: string }>("/users/lookup", { params: { upi } })
    .then((r) => r.data);

export const sendMoney = (body: {
  toUpi: string;
  amount: number; // rupees
  note: string;
  pin: string;
}) =>
  api
    .post<{
      transaction: { txnId: string };
      balance: number;
    }>("/transactions/send", body)
    .then((r) => r.data);

export const getTransaction = (txnId: string) =>
  api
    .get<{ transaction: Txn }>(`/transactions/${txnId}`)
    .then((r) => r.data.transaction);
