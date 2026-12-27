# NOBTI Mobile

One NOBTI app for customers and business owners, built with Expo / React Native.

## Product decisions
- One app for Android and iOS.
- Existing identity: forest green `#102a22`, lime `#d7ff70`, warm neutral backgrounds.
- Two role spaces: Customer and Business.
- Customers scan a shop QR code or enter its slug; they do not need an account.
- Existing website and Supabase project remain active during migration.

## Implemented scaffold
- Expo Router navigation and role-selection home screen.
- Customer QR scanning using Expo Camera.
- Native customer ticket registration uses the existing `create_ticket` RPC; ticket status, number ahead and estimated wait use `get_ticket_position`. Ticket tokens are stored locally to restore the active ticket on reopen.
- Optional phone number and WhatsApp contact consent use the existing `set_ticket_whatsapp_optin` RPC.
- Business login/sign-up uses the existing `username@nobti.local` Supabase Auth convention.
- New business accounts can create a shop.
- Business queue dashboard reads existing `shops` and `queue_entries` tables, supports next-customer progression and pull-to-refresh. Realtime updates work when the Supabase Realtime publication includes `queue_entries`.

## Environment
Create `mobile/.env` from `mobile/.env.example` and fill in the existing Supabase project URL and public publishable key. Never put a service-role/secret key in the app. `.env` is ignored by Git.

## Run locally
From `mobile/`, install dependencies and run `npm run start`. Then run `npx expo install --check`, `npx expo-doctor` and `npm run typecheck` to validate the project.

## Remaining before release
1. Run dependency install, Expo Doctor and TypeScript checks.
2. Test existing business login, signup and shop creation against current Supabase Auth/RLS settings.
3. Verify the customer RPC flow against a real active shop and test inactive-shop rejection.
4. Add push notifications after device-token security is designed and tested.
5. Add app icons, splash screen, EAS build configuration, and test Android/iOS builds on real devices.
6. Prepare Google Play and Apple App Store privacy and listing requirements.

The app source is under active development; it is not yet a compiled APK/IPA or store-ready release.
