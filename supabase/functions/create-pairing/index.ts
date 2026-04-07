// SRV-004: Edge Function — Create a pairing token (any user can create)
// POST { } → { token, expires_at }

import { corsHeaders, handleCors } from "../_shared/cors.ts";
import {
  createSupabaseAdmin,
  getUserIdFromRequest,
} from "../_shared/supabase-client.ts";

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

    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createSupabaseAdmin();

    // Generate a short pairing code (6 chars, easy to type)
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate any existing unused tokens for this user
    await admin
      .from("pairing_tokens")
      .update({ used: true })
      .eq("elder_id", userId)
      .eq("used", false);

    // Insert new token
    const { data, error } = await admin
      .from("pairing_tokens")
      .insert({
        elder_id: userId,
        token: code,
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return new Response(
      JSON.stringify({
        token: data.token,
        user_id: userId,
        expires_at: data.expires_at,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("create-pairing error:", error);
    return new Response(
      JSON.stringify({ error: "Không thể tạo mã kết nối" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
