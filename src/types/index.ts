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

export type Wallet = {
  name: string;
  upiId: string;
  balance: number; // paise
};
