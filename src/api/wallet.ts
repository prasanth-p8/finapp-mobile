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

export type RecentContact = {
  name: string;
  upiId: string;
  lastAt: string;
  photoUrl: string | null; // path on the API, e.g. /users/avatar/<id>?v=...
};

// People you recently paid or received money from
export const getRecentContacts = () =>
  api
    .get<{ contacts: RecentContact[] }>("/transactions/recent-contacts")
    .then((r) => r.data.contacts);

// Who you're about to pay; photoUrl is null when they have no photo
export type Receiver = { name: string; upiId: string; photoUrl: string | null };

export const lookupUpi = (upi: string) =>
  api
    .get<Receiver>("/users/lookup", { params: { upi } })
    .then((r) => r.data);

// Find a receiver by their registered mobile number
export const lookupPhone = (phone: string) =>
  api
    .get<Receiver>("/users/lookup", {
      params: { phone },
    })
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
