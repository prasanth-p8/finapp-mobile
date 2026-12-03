import { useQuery } from "@tanstack/react-query";
import { getWallet } from "../api/wallet";

export const useWallet = () =>
  useQuery({ queryKey: ["wallet"], queryFn: getWallet });
