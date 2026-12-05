import { useInfiniteQuery } from "@tanstack/react-query";
import { getTransactions } from "../api/wallet";

export const useTransactionHistory = (
  type: "sent" | "received" | undefined,
  search: string,
) =>
  useInfiniteQuery({
    queryKey: ["transactions", "history", type ?? "all", search],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getTransactions({
        type,
        search: search || undefined,
        page: pageParam,
        limit: 20,
      }),
    getNextPageParam: (last) =>
      last.page * last.limit < last.total ? last.page + 1 : undefined,
  });
