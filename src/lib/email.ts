
import "server-only";
import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

if (!apiKey) {
  throw new Error("Missing RESEND_API_KEY environment variable.");
}

const resend = new Resend(apiKey);

export async function sendSavingsAlertConfirmation(
  email: string
) {
  const { data, error } = await resend.emails.send({
    from: "TokenWise <onboarding@resend.dev>",
    to: [email],
    subject: "Welcome to TokenWise Savings Alerts!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2 style="color: #7c3aed;">Welcome to TokenWise!</h2>
        <p>Thank you for subscribing to our savings alerts.</p>
        <p>We'll keep you informed about LLM cost optimization insights and opportunities.</p>
        <p>Happy optimizing!</p>
        <strong>Team TokenWise</strong>
      </div>
    `,
  });

  if (error) {
    console.error("Email sending failed:", error);
    throw new Error("Unable to send confirmation email.");
  }

  return data;
}
