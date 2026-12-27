# NOBTI Mobile

One NOBTI app for customers and business owners, built with Expo / React Native.

## Product decisions
- One app for Android and iOS.
- Existing identity: forest green `#102a22`, lime `#d7ff70`, warm neutral backgrounds.
- Two role spaces: Customer and Business.
- Customers can continue through a shop QR link without creating an account.
- Existing website and Supabase project remain active during migration.

## Current scaffold
- Expo Router navigation and role-selection home screen.
- Customer entry screen (QR/search UI is still a placeholder).
- Business login/sign-up uses the existing `username@nobti.local` Supabase Auth convention.
- Business queue dashboard reads existing `shops` and `queue_entries` tables, supports next-customer progression, pull-to-refresh and realtime updates when enabled.

## Environment
Create `mobile/.env` from `mobile/.env.example` and fill in the existing Supabase project URL and public publishable key. Never put a service-role/secret key in the app.

## Run locally
From `mobile/`, install dependencies and run `npm run start`.

## Next steps
1. Test login and signup against current Supabase Auth settings.
2. Implement shop creation for new business accounts.
3. Build customer QR scanning, deep links and native ticket tracking.
4. Add push notifications after device-token security is designed and tested.
5. Test on real Android and iOS devices before store submission.

The mobile scaffold is not yet a production build or store-ready app.
