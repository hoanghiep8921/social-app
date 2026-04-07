// SRV-010: Edge Function — Weekly summary of risk events (triggered by pg_cron)
// POST {} → { summaries_sent }

import { corsHeaders, handleCors } from "../_shared/cors.ts";
import { createSupabaseAdmin } from "../_shared/supabase-client.ts";
import { sendPushToUser } from "../_shared/firebase.ts";

Deno.serve(async (req) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const admin = createSupabaseAdmin();
    const oneWeekAgo = new Date(
      Date.now() - 7 * 24 * 60 * 60 * 1000,
    ).toISOString();

    // Get all active pairs
    const { data: pairs, error: pairsError } = await admin
      .from("guardian_pairs")
      .select("elder_id, caregiver_id")
      .eq("status", "active");

    if (pairsError || !pairs?.length) {
      return new Response(
        JSON.stringify({ summaries_sent: 0, message: "Không có cặp nào" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    // Group by caregiver → elders
    const caregiverElders = new Map<string, string[]>();
    for (const pair of pairs) {
      const elders = caregiverElders.get(pair.caregiver_id) ?? [];
      elders.push(pair.elder_id);
      caregiverElders.set(pair.caregiver_id, elders);
    }

    let summariesSent = 0;

    for (const [caregiverId, elderIds] of caregiverElders) {
      for (const elderId of elderIds) {
        // Get risk events for this elder in the past week
        const { data: events } = await admin
          .from("risk_events")
          .select("type, risk_level")
          .eq("user_id", elderId)
          .gte("created_at", oneWeekAgo);

        if (!events?.length) continue; // Skip if no events

        // Aggregate stats
        const byType: Record<string, number> = {};
        const bySeverity: Record<string, number> = {};
        for (const e of events) {
          byType[e.type] = (byType[e.type] ?? 0) + 1;
          bySeverity[e.risk_level] = (bySeverity[e.risk_level] ?? 0) + 1;
        }

        // Get elder name
        const { data: elderProfile } = await admin
          .from("profiles")
          .select("name")
          .eq("id", elderId)
          .single();

        const elderName = elderProfile?.name || "Người thân";

        // Build summary message
        const typeLabels: Record<string, string> = {
          sms_scam: "SMS lừa đảo",
          phishing_url: "Link lừa đảo",
          suspicious_content: "Nội dung đáng ngờ",
        };

        const parts = Object.entries(byType)
          .map(([t, c]) => `${typeLabels[t] ?? t}: ${c}`)
          .join(", ");

        const highRisk =
          (bySeverity["high"] ?? 0) + (bySeverity["critical"] ?? 0);

        // Send push notification
        await sendPushToUser(admin, caregiverId, {
          title: `📊 Báo cáo tuần: ${elderName}`,
          body: `${events.length} cảnh báo (${highRisk} nghiêm trọng). ${parts}`,
          data: {
            type: "weekly_summary",
            elderId,
            total: String(events.length),
          },
        });

        summariesSent++;
      }
    }

    return new Response(
      JSON.stringify({ summaries_sent: summariesSent }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("weekly-summary error:", error);
    return new Response(
      JSON.stringify({ error: "Không thể tạo báo cáo tuần" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
