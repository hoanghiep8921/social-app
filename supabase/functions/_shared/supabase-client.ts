import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

export function createSupabaseAdmin() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

export function createSupabaseFromRequest(req: Request) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) throw new Error("Missing Authorization header");

  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    {
      global: { headers: { Authorization: authHeader } },
    },
  );
}

// Get user ID from JWT token using Supabase auth.getUser()
// This is more reliable than manual JWT parsing
export async function getUserIdFromRequest(req: Request): Promise<string | null> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    console.error("No Authorization header");
    return null;
  }

  const token = authHeader.replace("Bearer ", "");

  // Method 1: Use Supabase admin to verify the token
  try {
    const admin = createSupabaseAdmin();
    const { data, error } = await admin.auth.getUser(token);
    if (error) {
      console.error("Auth getUser error:", error.message);
      // Fallback: try manual JWT decode
      return decodeJwtSub(token);
    }
    return data.user?.id ?? null;
  } catch (err) {
    console.error("getUserId error:", err);
    return decodeJwtSub(token);
  }
}

function decodeJwtSub(token: string): string | null {
  try {
    // base64url decode the payload
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    let payload = parts[1];
    // Fix base64url to base64
    payload = payload.replace(/-/g, "+").replace(/_/g, "/");
    while (payload.length % 4) payload += "=";

    const decoded = JSON.parse(atob(payload));
    return decoded.sub ?? null;
  } catch {
    return null;
  }
}
