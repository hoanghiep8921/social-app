// SRV-004: Edge Function — Accept pairing with a code
// POST { token } → { pair }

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

    const { token } = await req.json();
    if (!token) {
      return new Response(
        JSON.stringify({ error: "Thiếu mã kết nối" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const admin = createSupabaseAdmin();

    // Lookup and validate token (case-insensitive)
    const { data: pairingToken } = await admin
      .from("pairing_tokens")
      .select("*")
      .ilike("token", token.trim())
      .eq("used", false)
      .single();

    if (!pairingToken) {
      return new Response(
        JSON.stringify({ error: "Mã kết nối không hợp lệ hoặc đã sử dụng" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Check expiry
    if (new Date(pairingToken.expires_at) < new Date()) {
      return new Response(
        JSON.stringify({ error: "Mã kết nối đã hết hạn" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Cannot pair with yourself
    if (pairingToken.elder_id === userId) {
      return new Response(
        JSON.stringify({ error: "Không thể kết nối với chính mình" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Check if already paired
    const { data: existingPair } = await admin
      .from("guardian_pairs")
      .select("id, status")
      .eq("elder_id", pairingToken.elder_id)
      .eq("caregiver_id", userId)
      .single();

    if (existingPair?.status === "active") {
      return new Response(
        JSON.stringify({ error: "Đã kết nối với người này rồi" }),
        {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Mark token as used
    await admin
      .from("pairing_tokens")
      .update({ used: true })
      .eq("id", pairingToken.id);

    // Create or reactivate pair
    let pair;
    if (existingPair) {
      const { data, error } = await admin
        .from("guardian_pairs")
        .update({ status: "active", paired_at: new Date().toISOString() })
        .eq("id", existingPair.id)
        .select()
        .single();
      if (error) throw error;
      pair = data;
    } else {
      const { data, error } = await admin
        .from("guardian_pairs")
        .insert({
          elder_id: pairingToken.elder_id,
          caregiver_id: userId,
          status: "active",
          paired_at: new Date().toISOString(),
        })
        .select()
        .single();
      if (error) throw error;
      pair = data;
    }

    // Get paired person's profile
    const { data: pairedProfile } = await admin
      .from("profiles")
      .select("id, name, role")
      .eq("id", pairingToken.elder_id)
      .single();

    return new Response(
      JSON.stringify({
        pair,
        paired_with: pairedProfile,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("accept-pairing error:", error);
    return new Response(
      JSON.stringify({ error: "Không thể kết nối" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
