export const formatINR = (paise: number) =>
  "₹" +
  (paise / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// "123456789012" -> "1234 5678 9012"
export const groupDigits = (n: string) => n.replace(/(\d{4})(?=\d)/g, "$1 ");

// Keep only the last 4 digits visible: "XXXX XXXX 9012"
export const maskDigits = (n: string) =>
  groupDigits(n.slice(0, -4).replace(/\d/g, "X") + n.slice(-4));

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
