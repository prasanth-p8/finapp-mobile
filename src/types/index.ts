export type User = {
  id: string;
  name: string;
  phone: string;
  upiId: string;
  balance: number; // paise
  hasPin: boolean;
};

export type Wallet = {
  name: string;
  upiId: string;
  balance: number; // paise
};

export type Txn = {
  txnId: string;
  direction: "sent" | "received";
  status: "success" | "failed";
  failureReason: string | null;
  amount: number; // paise
  note: string;
  counterpartyName: string;
  counterpartyUpi: string;
  createdAt: string;
};

export type TxnPage = {
  page: number;
  limit: number;
  total: number;
  items: Txn[];
};
