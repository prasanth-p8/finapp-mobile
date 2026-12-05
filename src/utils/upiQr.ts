// QR content looks like a real UPI link: upi://pay?pa=ravi@finapp&pn=Ravi
export const buildUpiQr = (upiId: string, name: string) =>
  `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name)}`;

// Returns the UPI ID found in a scanned QR, or null if it isn't a FinApp/UPI code
export function parseUpiQr(raw: string): string | null {
  const data = raw.trim();

  // Plain "name@finapp" text
  if (/^[a-z0-9._-]{2,}@[a-z0-9]{2,}$/i.test(data)) return data.toLowerCase();

  if (!/^upi:\/\/pay\?/i.test(data)) return null;
  const query = data.split("?")[1] ?? "";
  for (const part of query.split("&")) {
    const [key, value = ""] = part.split("=");
    if (key === "pa") {
      const pa = decodeURIComponent(value).trim().toLowerCase();
      return pa.includes("@") ? pa : null;
    }
  }
  return null;
}
