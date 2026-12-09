# MEG Market Android app

Native Android application built with React Native and Expo. It shares the existing MEG Market backend and Supabase project; it does not create a second database.

## Configuration

Copy `.env.example` to `.env` and set:

- `EXPO_PUBLIC_API_BASE_URL`: deployed MEG Market web/API origin.
- `EXPO_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: public publishable key only. Never put a service-role or secret key in the app.

## Run locally

```bash
cd mobile
npm install
npx expo start
```

Open the QR code with Expo Go during development. Native release builds are created with EAS Build.

## Store release

1. Create an Expo/EAS project and replace the placeholder EAS project ID in `app.json`.
2. Configure the three public environment variables in EAS.
3. Run `eas build --platform android --profile production` to create an Android App Bundle (AAB).
4. Submit the AAB to Google Play Console after store listing, privacy policy, content rating, screenshots, and developer account setup are complete.

## Current MVP scope

- Persian RTL mobile-first UI.
- Public product feed and search.
- Categories.
- Product detail.
- Supabase email/password sign-in with secure device storage.
- Authenticated listing creation through the existing API.

Wallet and real payments are intentionally not implemented or connected in this mobile foundation. Email sign-up/OTP onboarding, image picker/upload, messaging, push notifications, localization beyond Persian, and release-store compliance are follow-up milestones. The app requires the backend to accept authenticated native requests without browser Origin headers; the companion server change in this branch permits origin-less mutations only when a Bearer access token is present.
