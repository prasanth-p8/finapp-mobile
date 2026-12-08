<p align="center">
  <img src="assets/images/icon.png" alt="FinApp logo" width="96" height="96" />
</p>

<h1 align="center">FinApp</h1>

<p align="center">
  A UPI-style mobile banking demo app built with Expo and React Native.<br />
  Send money by mobile number, UPI ID or QR code, with MPIN, fingerprint and
  OTP security like a real bank app.
</p>

<p align="center">
  <a href="https://github.com/prasanth-p8/finapp-mobile/releases/latest/download/FinApp.apk"><b>⬇️ Download FinApp.apk (Android)</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/prasanth-p8/finapp-mobile/releases">All releases</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/prasanth-p8/finapp-api">Backend API</a>
</p>

> **Demo app.** FinApp uses demo money only. No real bank, card network or
> UPI payment is involved, and the debit card is for display only.

---

## Download and install (Android)

1. On your Android phone, open
   **[FinApp.apk](https://github.com/prasanth-p8/finapp-mobile/releases/latest/download/FinApp.apk)**.
   The link always points to the newest version.
2. Open the downloaded file. If Android asks, allow **Install unknown apps**
   for your browser or file manager.
3. Open **FinApp**, then sign up with your name, mobile number, email and a
   password.

Installing a newer `FinApp.apk` over the old one keeps you logged in.

> The API runs on Render's free plan, which sleeps when idle. The first
> request after a quiet spell can take up to a minute while it wakes up.

## Features

### Login and security
- **Sign up and log in** with mobile number and password.
- **6-digit MPIN login**: after the first password login, the app asks only
  for your MPIN on that phone, like real bank apps.
- **Fingerprint / face login** on the MPIN screen.
- **New phone check**: logging in on a new phone asks for your existing MPIN
  (it is never reset silently).
- **Biometric app lock** when the app is opened.
- **Screenshots and screen recording are blocked** on every screen, and the
  app is hidden in the recent-apps list.
- **Forgot password** with an OTP sent to your registered email.
- Too many wrong MPINs un-register your phones; a password reset signs out
  every phone.

### Payments
- **Send money** by **mobile number** or **UPI ID**, with the receiver's name
  and photo shown before you pay.
- **Pick from your phone contacts** to fill in the mobile number.
- **Scan & Pay**: scan a UPI QR code, pay by mobile number, or show **My QR**
  to receive money.
- **Recent contacts** ("Pay again") with profile photos for one-tap payments.
- **4-digit UPI PIN** approves every payment.
- **UPI PIN lock**: 3 wrong PINs lock it for 15 minutes. The lock and minutes
  left show on Home, Send money, Scan & Pay, the amount and PIN screens,
  recent contacts, passbook, account and transaction details, with a
  shortcut to reset the PIN.
- Success and failure screens with the receiver's photo and transaction ID.

### Account
- **Home**: hidden-by-default balance, account number, UPI ID and quick
  actions.
- **e-Passbook**: full history with search and Sent / Received filters.
- **Transaction details** with the other person's photo and status.
- **Virtual debit card** with a show/hide card number.
- **Account details** and **profile photo** (add, change or remove).

### Profile > Security
- **Change password**, **reset UPI PIN** and **reset MPIN**, each confirmed
  with your password **and an OTP emailed to you**.
- **Fingerprint login** and **app lock** switches.
- **Deactivate account** (with email OTP). Your data is kept; a deactivated
  account can't log in until it is re-activated at a branch.
- **About**: company details and app version.

Every important action ends with a clear success pop-up, and confirmations
(log out, deactivate) ask before acting.

## Tech stack

| Area | Used |
|---|---|
| App | [Expo SDK 58](https://docs.expo.dev/), React Native, TypeScript |
| Navigation | [Expo Router](https://docs.expo.dev/router/introduction/) (file-based, protected routes) |
| Data | TanStack Query, axios |
| State | zustand |
| Device | expo-secure-store, expo-local-authentication, expo-camera, expo-contacts, expo-image-picker, expo-screen-capture |
| UI | react-native-svg, react-native-qrcode-svg, expo-image |
| Builds | EAS Build (Android APK) |
| Backend | [finapp-api](https://github.com/prasanth-p8/finapp-api): Node.js, Express, MongoDB, JWT, deployed on Render |

## Project structure

```
src/
  app/          Screens (Expo Router). (auth) = sign up / login,
                (tabs) = Home, Debit Card, Scan & Pay, Profile,
                send/ = payment flow, security/ = password / PIN / MPIN
  components/   Shared UI (dialogs, cards, banners, PIN pad, avatars)
  hooks/        Data and status hooks (account, transactions, PIN lock)
  api/          API client and endpoints
  store/        Session and app-lock state
  utils/        Biometrics, contacts, QR, storage, formatting
```

## Run locally

Requirements: Node.js 20+, and the [finapp-api](https://github.com/prasanth-p8/finapp-api)
backend running locally or on a server.

1. Install dependencies:

   ```bash
   npm install --legacy-peer-deps=false
   ```

   The flag keeps `package-lock.json` complete for EAS cloud builds.

2. Point the app at your API in `.env`:

   ```bash
   EXPO_PUBLIC_API_URL=http://<your-computer-ip>:5000
   ```

3. Start the app:

   ```bash
   npx expo start
   ```

Fingerprint login, the contact picker and screenshot blocking need a
[development build](https://docs.expo.dev/develop/development-builds/introduction/)
(`npx expo run:android`); they don't work in Expo Go or on web.

Before committing, run:

```bash
npx tsc --noEmit
npx expo lint
```

## Build and release

The APK is built in the cloud with [EAS Build](https://docs.expo.dev/build/introduction/).
The `preview` profile in `eas.json` builds an installable APK that uses the
Render API.

```bash
npx eas-cli@latest build --platform android --profile preview
```

To publish a new version, download the built APK, rename it to
`FinApp.apk`, and attach it to a new
[GitHub release](https://github.com/prasanth-p8/finapp-mobile/releases/new)
(for example tag `v1.0.1`). The download link above then serves the new
version automatically.

## License

[MIT](LICENSE)
