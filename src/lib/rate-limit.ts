
import "server-only";
import { createHash } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";

const MAX_REQUESTS = 5;
const WINDOW_SECONDS = 60;

export async function checkRateLimit(
  identifier: string
): Promise<{
  allowed: boolean;
  remaining: number;
}> {
  if (!identifier || identifier === "unknown") {
    throw new Error("A valid rate-limit identifier is required.");
  }

  // Hash the identifier instead of storing the raw IP address.
  const hashedIdentifier = createHash("sha256")
    .update(identifier)
    .digest("hex");

  const { data, error } = await supabaseAdmin.rpc(
    "check_api_rate_limit",
    {
      p_identifier: hashedIdentifier,
      p_max_requests: MAX_REQUESTS,
      p_window_seconds: WINDOW_SECONDS,
    }
  );

  if (error) {
    console.error("Rate limit database error:", error);
    throw new Error("Unable to verify rate limit.");
  }

  const result = Array.isArray(data) ? data[0] : data;

  if (
    !result ||
    typeof result.allowed !== "boolean" ||
    typeof result.remaining !== "number"
  ) {
    throw new Error("Invalid rate limit response.");
  }

  return {
    allowed: result.allowed,
    remaining: result.remaining,
  };
}
