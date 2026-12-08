import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useAccount } from "./useAccount";

// UPI PIN lock status (locked for a while after 3 wrong PINs), from the
// account details. Refreshes whenever the screen comes into view and ticks
// every 30s while locked, so the minutes left stay current.
export function usePinLock() {
  const account = useAccount();
  const refetch = account.refetch;
  const [now, setNow] = useState(() => Date.now());

  useFocusEffect(
    useCallback(() => {
      setNow(Date.now());
      refetch();
    }, [refetch]),
  );

  const until = account.data?.pinLockedUntil
    ? Date.parse(account.data.pinLockedUntil)
    : 0;
  const locked = until > now;

  useEffect(() => {
    if (!locked) return;
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, [locked]);

  return {
    locked,
    minsLeft: Math.max(1, Math.ceil((until - now) / 60000)),
  };
}
