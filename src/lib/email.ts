import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/**
 * Sends the post-registration welcome email. Fire-and-forget by design —
 * a missing/invalid Resend key should never block account creation, so
 * callers should not await this on the critical path for a 201 response.
 */
export async function sendWelcomeEmail(to: string, name: string) {
  if (!resend) {
    console.log(`[email:dev] Would send welcome email to ${to}`);
    return;
  }
  try {
    await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "CyberTwin <no-reply@cybertwin.app>",
      to,
      subject: "Welcome to CyberTwin",
      html: `<p>Hi ${name},</p><p>Your CyberTwin organization is ready. Sign in to start modeling your first attack scenario.</p>`,
    });
  } catch (err) {
    console.error("[email] failed to send welcome email:", err);
  }
}
