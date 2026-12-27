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
The existing Supabase project URL and public publishable key are configured as safe client defaults in `lib/supabase.ts`. Optional `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` values in `mobile/.env` can override them. Never put a service-role/secret key in the app. `.env` is ignored by Git.

## Run locally
From `mobile/`, install dependencies and run `npm run start`. Then run `npx expo install --check`, `npx expo-doctor` and `npm run typecheck` to validate the project.

## Remaining before release
1. Complete dependency compatibility and TypeScript checks in GitHub Actions.
2. Test existing business login, signup and shop creation against current Supabase Auth/RLS settings.
3. Verify the customer RPC flow against a real active shop and test inactive-shop rejection.
4. Add push notifications after device-token security is designed and tested.
5. Add final app icon and splash assets, then build an Android preview APK with `eas build --platform android --profile preview` and test it on real devices. The `eas.json` preview profile is configured; an Expo account login is still required to start the cloud build.
6. Prepare Google Play and Apple App Store privacy and listing requirements.

The app source is under active development; it is not yet a compiled APK/IPA or store-ready release.
