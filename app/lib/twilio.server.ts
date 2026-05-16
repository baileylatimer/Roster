/**
 * Twilio SMS — post-MVP, feature-flagged.
 * 
 * This module is a stub. SMS reminders are not active in v1.
 * To enable: set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER
 * and flip the SMS_ENABLED flag in your Netlify env vars.
 * 
 * The interface is intentionally identical to what the real implementation
 * will use, so callers don't need to change when we enable it.
 */

const SMS_ENABLED =
  !!process.env.TWILIO_ACCOUNT_SID &&
  !!process.env.TWILIO_AUTH_TOKEN &&
  !!process.env.TWILIO_FROM_NUMBER;

export async function sendSMS({
  to,
  body,
}: {
  to: string;
  body: string;
}): Promise<{ success: boolean; sid?: string }> {
  if (!SMS_ENABLED) {
    console.log(`[SMS stub] Would send to ${to}: ${body}`);
    return { success: false };
  }

  // Real implementation — only runs when env vars are set
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const twilio = await import("twilio" as any);
  const client = twilio.default(
    process.env.TWILIO_ACCOUNT_SID!,
    process.env.TWILIO_AUTH_TOKEN!
  );

  const message = await client.messages.create({
    body,
    from: process.env.TWILIO_FROM_NUMBER!,
    to,
  });

  return { success: true, sid: message.sid };
}

export async function sendClassReminderSMS({
  to,
  studentName,
  className,
  startsAt,
  locationName,
}: {
  to: string;
  studentName: string;
  className: string;
  startsAt: string;
  locationName: string | null;
}) {
  const location = locationName ? ` at ${locationName}` : "";
  return sendSMS({
    to,
    body: `Hi ${studentName}! Reminder: ${className} is tomorrow${location} at ${startsAt}. See you there! — Roster`,
  });
}
