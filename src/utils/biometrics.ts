import * as LocalAuthentication from "expo-local-authentication";

export async function biometricsAvailable() {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return hasHardware && enrolled;
}

export async function authenticate(message = "Unlock FinApp") {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: message,
    fallbackLabel: "Use passcode",
  });
  return result.success;
}
