# NOBTI Mobile

One NOBTI app for customers and business owners, built with Expo / React Native.

## Product decisions
- One app for Android and iOS.
- Existing identity: forest green `#102a22`, lime `#d7ff70`, warm neutral backgrounds.
- Two role spaces: Customer and Business.
- Customers can scan a shop QR code or enter its link/slug without creating an account.
- The current website and Supabase project remain active during migration.

## Current scaffold
- Expo Router navigation and role-selection home screen.
- Customer QR scanning using Expo Camera. Scanned shop QR links open the existing customer queue page inside an in-app WebView, preserving the current ticket flow while a fully native customer flow is developed.
- Business login/sign-up uses the existing `username@nobti.local` Supabase Auth convention.
- New business accounts can create a shop.
- Business queue dashboard reads existing `shops` and `queue_entries` tables, supports next-customer progression and pull-to-refresh. Realtime updates work when the Supabase Realtime publication includes `queue_entries`.

## Environment
Create `mobile/.env` from `mobile/.env.example` and fill in the existing Supabase project URL and public publishable key. Never put a service-role/secret key in the app. `.env` is ignored by Git.

## Run locally
From `mobile/`, install dependencies and run `npm run start`. Then run `npx expo install --fix` and `npx expo-doctor` to validate installed dependency compatibility.

## Next steps
1. Test existing business account login and new signup against current Supabase Auth settings.
2. Verify shop creation and queue-management RLS policies with a real owner account.
3. Replace the embedded customer web flow with native ticket creation/tracking after verifying the exact RPC response contract.
4. Add push notifications after device-token security is designed and tested.
5. Test on real Android and iOS devices before store submission.

The scaffold is not yet a production build or store-ready app.
