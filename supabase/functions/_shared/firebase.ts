// Push notification via Expo Push API (replaces Firebase FCM for demo)
// Expo Push API is free and works with Expo Go — no Firebase setup needed

interface PushMessage {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export async function sendFcmNotification(
  pushToken: string,
  message: PushMessage,
): Promise<boolean> {
  try {
    // Expo Push Token format: "ExponentPushToken[xxx]"
    if (!pushToken.startsWith("ExponentPushToken")) {
      console.log(`Skipping non-Expo token: ${pushToken.substring(0, 20)}...`);
      return false;
    }

    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Accept-Encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: pushToken,
        title: message.title,
        body: message.body,
        data: message.data ?? {},
        sound: "default",
        priority: "high",
        channelId: "guardian-alerts",
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`Expo Push API error: ${response.status} — ${errText}`);
      return false;
    }

    const result = await response.json();
    if (result.data?.status === "error") {
      console.error(`Push error: ${result.data.message}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Push send error:", error);
    return false;
  }
}

export async function sendPushToUser(
  supabaseAdmin: ReturnType<
    typeof import("https://esm.sh/@supabase/supabase-js@2.49.1").createClient
  >,
  userId: string,
  message: PushMessage,
): Promise<number> {
  // Lookup all devices for this user
  const { data: devices, error } = await supabaseAdmin
    .from("devices")
    .select("fcm_token")
    .eq("user_id", userId);

  if (error || !devices?.length) {
    console.log(`No devices found for user ${userId}`);
    return 0;
  }

  let sent = 0;
  for (const device of devices) {
    const ok = await sendFcmNotification(device.fcm_token, message);
    if (ok) sent++;
  }

  return sent;
}
