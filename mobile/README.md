# NOBTI Mobile

A single NOBTI app for customers and business owners, built with Expo / React Native.

## Product decisions
- One app for Android and iOS.
- Shared NOBTI identity: forest green `#102a22`, lime `#d7ff70`, warm neutral backgrounds.
- Two role spaces: Customer and Business.
- Customers can continue through a shop QR link without creating an account.
- Existing website and Supabase project remain active during the migration.

## Current scaffold
- Expo Router navigation.
- Role-selection home screen.
- Customer and Business entry screens (UI placeholders only).

## Next implementation steps
1. Connect the existing Supabase project with a public publishable key via app configuration (never embed a service-role key).
2. Build business sign-in/sign-up using the existing username convention and preserve existing accounts.
3. Implement customer QR scanning and deep links to the existing `client.html?shop=<slug>` shop flow, then replace the web view with native queue registration/tracking.
4. Implement the business queue screen against the existing `shops` and `queue_entries` schema and existing RLS policies.
5. Add push notifications only after the queue state flow and device-token security are designed and tested.
6. Test on real Android and iOS devices before store submission.

## Run locally
From this directory, install dependencies, then run `npm run start`.

The scaffold is not yet connected to Supabase and is not a production build.
