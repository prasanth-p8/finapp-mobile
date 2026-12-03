import { useQuery } from "@tanstack/react-query";
import { getTransactions } from "../api/wallet";

export const useRecentTransactions = (limit = 5) =>
  useQuery({
    queryKey: ["transactions", "recent", limit],
    queryFn: () => getTransactions({ limit }),
  });
