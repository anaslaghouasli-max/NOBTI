# NOBTI queue position + WhatsApp alert setup

## What this change adds
- A token-only RPC that returns the customer's own ticket status, number of people ahead, and an estimated wait.
- A secured Supabase Edge Function that allows an authenticated shop owner to send a WhatsApp template message only for a ticket currently marked `serving` and owned by that account.
- Owner dashboard calls the Edge Function when it advances the queue.

## Required Supabase migration
Run `supabase/migrations/202612270001_queue_position.sql` in the Supabase SQL Editor. The migration assumes the existing `shops` and `queue_entries` tables and `public_token` column already exist.

Optional per-shop estimate: set `shops.settings.avg_service_minutes` to a number. Default is 10 minutes per person ahead. This is an estimate, not a guaranteed appointment time.

## Required Edge Function deployment
Deploy `supabase/functions/send-turn-whatsapp/index.ts` as a Supabase Edge Function named `send-turn-whatsapp`.

Configure these function secrets in Supabase:
- `WHATSAPP_ACCESS_TOKEN`: Meta WhatsApp Cloud API access token.
- `WHATSAPP_PHONE_NUMBER_ID`: the sending WhatsApp Business phone-number ID.
- `WHATSAPP_TEMPLATE_NAME`: approved template name (default `nobti_turn_alert`).
- `WHATSAPP_LANGUAGE_CODE`: approved template language code (default `ar`).
- `META_GRAPH_API_VERSION`: supported Graph API version (default `v23.0`).

The approved WhatsApp template must have two body variables, in order:
1. Customer name
2. Shop name

Suggested Arabic template:
`مرحبا {{1}}، وصل دورك الآن في {{2}}. المرجو التوجه للمحل.`

The customer must provide an international phone number (Morocco: +212...). The customer must tick the WhatsApp consent checkbox on the ticket form. Consent is stored against the unguessable ticket token; the Edge Function will not send if consent is absent. Do not send free-form business-initiated messages; use an approved template.

## Important deployment boundary
GitHub/Vercel deployment does not deploy Supabase SQL migrations or Edge Functions. Those two Supabase steps and Meta credentials must be configured in the Supabase/Meta dashboards before real WhatsApp delivery can work. Never put the WhatsApp access token or Supabase service-role key in frontend code.
