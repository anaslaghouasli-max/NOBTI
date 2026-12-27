# NOBTI queue position + normal WhatsApp setup

## WhatsApp (regular app, no Business API)
NOBTI uses a click-to-chat flow with the regular WhatsApp app. There is no Meta Cloud API, Business account, access token, phone-number ID, or approved template requirement.

1. The customer enters a phone number in international format (Morocco: +212...) and explicitly checks the WhatsApp consent box.
2. When the owner advances the queue and that customer becomes **serving**, the owner dashboard displays **فتح WhatsApp وإرسال رسالة** for that ticket.
3. Tapping the link opens a regular WhatsApp chat with the customer's number and a pre-filled message. The owner reviews it and taps **Send**.

WhatsApp does not permit a website to silently send a message from a personal account. The final Send tap is required. If the customer did not provide a phone number or did not consent, no WhatsApp link is shown.

## Queue position
The customer page uses the token-only `get_ticket_position` RPC to show people ahead and estimated waiting time. The estimate uses `shops.settings.avg_service_minutes`, defaulting to 10 minutes per person ahead. It is an estimate, not a guaranteed appointment time.

## Deployment
The frontend changes are deployed through the repository's Vercel integration. Supabase database migrations remain separate and are already applied to the connected project. No WhatsApp Business secrets are needed for this regular-WhatsApp flow.
