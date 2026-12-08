import { useQuery } from "@tanstack/react-query";
import { getTransactions, getRecentContacts } from "../api/wallet";

export const useRecentTransactions = (limit = 5) =>
  useQuery({
    queryKey: ["transactions", "recent", limit],
    queryFn: () => getTransactions({ limit }),
  });

// Key starts with "transactions" so it refreshes after every payment
export const useRecentContacts = () =>
  useQuery({
    queryKey: ["transactions", "recent-contacts"],
    queryFn: getRecentContacts,
  });
