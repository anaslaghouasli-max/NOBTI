// Supabase Edge Function: send WhatsApp alert when a customer's turn starts.
// Required function secrets:
// WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_TEMPLATE_NAME
// Optional: WHATSAPP_LANGUAGE_CODE (defaults to ar), META_GRAPH_API_VERSION (defaults to v23.0)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization) return reply({ error: "Unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false },
    });

    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) return reply({ error: "Unauthorized" }, 401);

    const body = await req.json();
    const entryId = body?.entry_id;
    if (typeof entryId !== "string" || !entryId) return reply({ error: "entry_id is required" }, 400);

    const { data: entry, error: entryError } = await userClient
      .from("queue_entries")
      .select("id, shop_id, customer_name, phone, whatsapp_opt_in, status, shops!inner(owner_id,name)")
      .eq("id", entryId)
      .eq("status", "serving")
      .eq("shops.owner_id", userData.user.id)
      .maybeSingle();

    if (entryError) return reply({ error: entryError.message }, 400);
    if (!entry) return reply({ error: "Serving ticket not found or not owned by this account" }, 404);
    if (!entry.phone) return reply({ sent: false, reason: "no_phone" }, 200);
    if (!entry.whatsapp_opt_in) return reply({ sent: false, reason: "customer_not_opted_in" }, 200);

    const token = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
    const phoneNumberId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
    const templateName = Deno.env.get("WHATSAPP_TEMPLATE_NAME") || "nobti_turn_alert";
    const language = Deno.env.get("WHATSAPP_LANGUAGE_CODE") || "ar";
    const version = Deno.env.get("META_GRAPH_API_VERSION") || "v23.0";
    if (!token || !phoneNumberId) {
      return reply({ error: "WhatsApp Cloud API secrets are not configured" }, 503);
    }

    const phone = String(entry.phone).replace(/[^0-9]/g, "");
    if (phone.length < 10 || phone.length > 15) {
      return reply({ error: "Customer phone number is not in international format" }, 422);
    }

    const response = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: phone,
        type: "template",
        template: {
          name: templateName,
          language: { code: language },
          components: [{
            type: "body",
            parameters: [
              { type: "text", text: String(entry.customer_name || "زبوننا") },
              { type: "text", text: String(entry.shops.name || "المحل") },
            ],
          }],
        },
      }),
    });

    const result = await response.json();
    if (!response.ok) return reply({ error: "WhatsApp provider rejected the message", details: result }, 502);
    return reply({ sent: true, message_id: result?.messages?.[0]?.id || null }, 200);
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Unexpected error" }, 500);
  }
});

function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
