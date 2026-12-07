export type User = {
  id: string;
  name: string;
  phone: string;
  email: string | null; // null for accounts created before email was added
  upiId: string;
  accountNumber: string | null;
  balance: number; // paise
  hasPin: boolean;
};

export type Wallet = {
  name: string;
  upiId: string;
  accountNumber: string;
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

export type AccountDetails = {
  name: string;
  accountNumber: string;
  accountType: string;
  ifsc: string;
  branch: string;
  upiId: string;
  phone: string;
  email: string | null;
  openedAt: string;
  avatar: string | null; // data URI; null shows the name initial
  balance: number; // paise
  debitCard: { number: string; expiry: string; holder: string };
};

export type SupportInfo = {
  contact: {
    whatsapp: string; // digits with country code, e.g. 919876543210
    phone: string;
    email: string;
    address: string;
  };
  dos: string[];
  donts: string[];
};

export type TxnPage = {
  page: number;
  limit: number;
  total: number;
  items: Txn[];
};
