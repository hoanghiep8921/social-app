// SRV-005: Edge Function — Analyze content with Gemini AI
// POST { type, content, deviceId } → { analysis, risk_event?, alerts_created }

import { corsHeaders, handleCors } from "../_shared/cors.ts";
import {
  createSupabaseAdmin,
  getUserIdFromRequest,
} from "../_shared/supabase-client.ts";
import { analyzeWithGemini } from "../_shared/gemini.ts";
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

    const userId = await getUserIdFromRequest(req);
    const { type, content, deviceId } = await req.json();

    // Validate input
    const validTypes = ["sms_scam", "phishing_url", "suspicious_content"];
    if (!validTypes.includes(type)) {
      return new Response(
        JSON.stringify({ error: "Loại sự kiện không hợp lệ", valid_types: validTypes }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (!content || typeof content !== "string" || content.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Nội dung không được để trống" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // 1. Analyze with Gemini AI (always works, no auth needed)
    const analysis = await analyzeWithGemini(type, content);

    // 2. If user is authenticated, save to DB and create alerts
    let riskEvent = null;
    let alertsCreated = 0;

    if (userId) {
      const admin = createSupabaseAdmin();

      // Idempotency check
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
      const { data: existing } = await admin
        .from("risk_events")
        .select("id, risk_level, ai_analysis")
        .eq("user_id", userId)
        .eq("content", content)
        .gte("created_at", fiveMinutesAgo)
        .limit(1)
        .single();

      if (existing) {
        return new Response(
          JSON.stringify({
            risk_event: existing,
            duplicate: true,
            alerts_created: 0,
            analysis: {
              risk_level: analysis.riskLevel,
              confidence: analysis.confidence,
              explanation: analysis.explanation,
            },
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      // Insert risk event
      const { data: event, error: eventError } = await admin
        .from("risk_events")
        .insert({
          user_id: userId,
          type,
          content,
          risk_level: analysis.riskLevel,
          ai_analysis: {
            summary: analysis.explanation,
            confidence: analysis.confidence,
            indicators: [analysis.category],
            recommendation: analysis.riskLevel === "safe"
              ? "Nội dung an toàn"
              : "Cần cảnh giác, không chia sẻ thông tin cá nhân",
          },
          device_id: deviceId ?? null,
        })
        .select()
        .single();

      if (!eventError && event) {
        riskEvent = event;

        // Create alerts if risk >= medium
        const mediumOrAbove = ["medium", "high", "critical"];
        if (mediumOrAbove.includes(analysis.riskLevel)) {
          const { data: pairs } = await admin
            .from("guardian_pairs")
            .select("caregiver_id")
            .eq("elder_id", userId)
            .eq("status", "active");

          if (pairs?.length) {
            const { data: elderProfile } = await admin
              .from("profiles")
              .select("name")
              .eq("id", userId)
              .single();

            const elderName = elderProfile?.name || "Người thân";
            const riskLabels: Record<string, string> = {
              sms_scam: "SMS lừa đảo",
              phishing_url: "Link lừa đảo",
              suspicious_content: "Nội dung đáng ngờ",
            };

            for (const pair of pairs) {
              const { data: alert, error: alertError } = await admin
                .from("alerts")
                .insert({
                  risk_event_id: event.id,
                  elder_id: userId,
                  caregiver_id: pair.caregiver_id,
                  status: "sent",
                })
                .select()
                .single();

              if (!alertError && alert) {
                alertsCreated++;
                await sendPushToUser(admin, pair.caregiver_id, {
                  title: `⚠️ Cảnh báo: ${elderName}`,
                  body: `Phát hiện ${riskLabels[type] ?? type} — ${analysis.explanation}`,
                  data: {
                    alertId: alert.id,
                    type: "risk_alert",
                    elderId: userId,
                    riskLevel: analysis.riskLevel,
                  },
                });
              }
            }
          }
        }
      }
    }

    return new Response(
      JSON.stringify({
        risk_event: riskEvent,
        alerts_created: alertsCreated,
        analysis: {
          risk_level: analysis.riskLevel,
          confidence: analysis.confidence,
          explanation: analysis.explanation,
        },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("analyze-risk error:", error);
    return new Response(
      JSON.stringify({ error: "Không thể phân tích sự kiện" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
