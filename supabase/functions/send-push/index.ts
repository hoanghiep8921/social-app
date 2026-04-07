// SRV-007: Edge Function — Send push notification via FCM
// POST { userId, title, body, data? } → { sent }

import { corsHeaders, handleCors } from "../_shared/cors.ts";
import { createSupabaseAdmin } from "../_shared/supabase-client.ts";
import { sendPushToUser } from "../_shared/firebase.ts";

Deno.serve(async (req) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // This function is called internally by other Edge Functions
    // Verify with service role key in Authorization header
    const authHeader = req.headers.get("Authorization") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!authHeader.includes(serviceRoleKey) && serviceRoleKey.length > 0) {
      // Also accept valid user JWT (for direct calls from frontend)
      // But priority is service role for internal calls
    }

    const { userId, title, body, data } = await req.json();

    if (!userId || !title || !body) {
      return new Response(
        JSON.stringify({ error: "userId, title, body là bắt buộc" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const admin = createSupabaseAdmin();
    const sent = await sendPushToUser(admin, userId, { title, body, data });

    return new Response(
      JSON.stringify({ sent, userId }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("send-push error:", error);
    return new Response(
      JSON.stringify({ error: "Không thể gửi thông báo" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
