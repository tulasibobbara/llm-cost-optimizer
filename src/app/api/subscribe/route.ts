
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendSavingsAlertConfirmation } from "@/lib/email";

const MAX_BODY_SIZE = 10 * 1024;

async function readRequestBody(request: Request) {
  const contentLength = Number(
    request.headers.get("content-length") || 0
  );

  if (contentLength > MAX_BODY_SIZE) {
    throw new Error("Request body too large.");
  }

  const body = await request.text();

  if (new TextEncoder().encode(body).length > MAX_BODY_SIZE) {
    throw new Error("Request body too large.");
  }

  return JSON.parse(body);
}

export async function POST(request: Request) {
  try {
    // Rate limiting
    const forwardedFor = request.headers.get("x-forwarded-for");

    const identifier =
      forwardedFor?.split(",")[0]?.trim() || "unknown";

    const rateLimit = await checkRateLimit(`subscribe:${identifier}`);
    console.log("Subscribe rate limit:", {
  allowed: rateLimit.allowed,
  remaining: rateLimit.remaining,
});

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429 }
      );
    }

    // Read and validate request
    const body = await readRequestBody(request);

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Save subscriber
    const { error } = await supabaseAdmin
      .from("savings_alert_subscribers")
      .insert({ email });

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { message: "You're already subscribed!" },
          { status: 200 }
        );
      }

      console.error("Subscription error:", error);

      return NextResponse.json(
        { error: "Unable to save your subscription." },
        { status: 500 }
      );
    }

    // Send confirmation email
    let emailSent = true;

    try {
      await sendSavingsAlertConfirmation(email);
    } catch (emailError) {
      emailSent = false;
      console.error("Confirmation email failed:", emailError);
    }

    return NextResponse.json(
      {
        message: emailSent
          ? "Successfully subscribed! Check your inbox for confirmation."
          : "Your subscription was saved, but the confirmation email could not be sent.",
        emailSent,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error &&
        error.message === "Request body too large.") {
      return NextResponse.json(
        { error: "Request body too large. Maximum size is 10 KB." },
        { status: 413 }
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON request." },
        { status: 400 }
      );
    }

    console.error("Subscription API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
