// Pick a phone number from the phone's contacts (opens the system contact
// picker, so the app only sees the one contact the user chooses).
import { Platform } from "react-native";
import { Contact, requestPermissionsAsync } from "expo-contacts";
import { choose, showMessage } from "../components/Dialog";

export const contactsSupported = Platform.OS !== "web";

// "+91 98765-43210" -> "9876543210"; null if it isn't an Indian mobile
export function toTenDigits(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^\d{10}$/.test(d) ? d : null;
}

export type PickedContact = { name: string; phone: string };

// Resolves the chosen contact's 10-digit number, or null if cancelled
export async function pickContactPhone(): Promise<PickedContact | null> {
  if (!contactsSupported) return null;

  // Android needs the contacts permission to read the picked contact's
  // numbers; iOS shares the picked contact without it
  if (Platform.OS === "android") {
    const { granted } = await requestPermissionsAsync();
    if (!granted) {
      await showMessage(
        "Contacts permission needed",
        "Allow FinApp to access contacts in your phone settings to pick a number.",
        { icon: "people" },
      );
      return null;
    }
  }

  let contact: Contact | null;
  try {
    contact = await Contact.presentPicker();
  } catch {
    await showMessage("Could not open contacts", "Please type the number.", {
      danger: true,
    });
    return null;
  }
  if (!contact) return null; // cancelled

  const [name, phones] = await Promise.all([
    contact.getFullName().catch(() => ""),
    contact.getPhones().catch(() => []),
  ]);

  // Unique valid 10-digit numbers, keeping each one's label (mobile, work…)
  const numbers = new Map<string, string>();
  for (const p of phones) {
    const ten = p.number ? toTenDigits(p.number) : null;
    if (ten && !numbers.has(ten)) numbers.set(ten, p.label ?? "");
  }

  if (numbers.size === 0) {
    await showMessage(
      "No mobile number",
      `${name || "This contact"} doesn't have a 10-digit mobile number.`,
      { icon: "call" },
    );
    return null;
  }

  if (numbers.size === 1) {
    return { name, phone: [...numbers.keys()][0] };
  }

  // Several numbers: let the user choose one
  const picked = await choose(
    name || "Choose a number",
    [
      ...[...numbers].map(([num, label]) => ({
        key: num,
        text: label ? `${num}  ·  ${label}` : num,
      })),
      { key: "cancel", text: "Cancel", style: "cancel" as const },
    ],
    { message: "Which number do you want to pay?", icon: "call" },
  );
  return picked && picked !== "cancel" ? { name, phone: picked } : null;
}
