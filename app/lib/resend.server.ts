import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY ?? "re_placeholder");

const FROM = process.env.EMAIL_FROM || "Roster <hello@bookonroster.com>";

// ── Email templates ────────────────────────────────────────────────────────────

/**
 * Send booking confirmation to student.
 */
export async function sendBookingConfirmation({
  to,
  studentName,
  className,
  instructorName,
  startsAt,
  locationName,
  cancelUrl,
}: {
  to: string;
  studentName: string;
  className: string;
  instructorName: string;
  startsAt: string;
  locationName: string | null;
  cancelUrl: string;
}) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: `You're on the roster — ${className}`,
    html: bookingConfirmationHtml({
      studentName,
      className,
      instructorName,
      startsAt,
      locationName,
      cancelUrl,
    }),
  });
}

/**
 * Notify instructor of a new booking.
 */
export async function sendInstructorNewBooking({
  to,
  instructorName,
  studentName,
  className,
  startsAt,
  dashboardUrl,
}: {
  to: string;
  instructorName: string;
  studentName: string;
  className: string;
  startsAt: string;
  dashboardUrl: string;
}) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: `New booking — ${studentName} for ${className}`,
    html: instructorNewBookingHtml({
      instructorName,
      studentName,
      className,
      startsAt,
      dashboardUrl,
    }),
  });
}

/**
 * Send 24h reminder to student.
 */
export async function sendClassReminder({
  to,
  studentName,
  className,
  instructorName,
  startsAt,
  locationName,
  locationUrl,
}: {
  to: string;
  studentName: string;
  className: string;
  instructorName: string;
  startsAt: string;
  locationName: string | null;
  locationUrl: string | null;
}) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: `See you tomorrow — ${className}`,
    html: reminderHtml({
      studentName,
      className,
      instructorName,
      startsAt,
      locationName,
      locationUrl,
    }),
  });
}

// ── HTML templates (inline styles for email client compatibility) ──────────────

function emailWrapper(content: string) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Roster</title>
</head>
<body style="margin:0;padding:0;background:#F7F3EC;font-family:'Inter Tight',Inter,system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F3EC;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">
          <!-- Logo -->
          <tr>
            <td style="padding-bottom:32px;">
              <span style="font-family:Georgia,serif;font-size:20px;font-weight:400;letter-spacing:-0.02em;color:#0E0D0B;">Roster</span>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="background:#FFFFFF;border-radius:16px;border:1px solid #E8E1D4;padding:40px;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding-top:24px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#A09890;">
                Roster · <a href="https://bookonroster.com" style="color:#A09890;">bookonroster.com</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function bookingConfirmationHtml({
  studentName,
  className,
  instructorName,
  startsAt,
  locationName,
  cancelUrl,
}: {
  studentName: string;
  className: string;
  instructorName: string;
  startsAt: string;
  locationName: string | null;
  cancelUrl: string;
}) {
  return emailWrapper(`
    <h1 style="margin:0 0 8px;font-family:Georgia,serif;font-size:28px;font-weight:400;letter-spacing:-0.02em;color:#0E0D0B;">You're on the roster.</h1>
    <p style="margin:0 0 32px;font-size:15px;color:#6B655B;">Hi ${studentName}, your spot is confirmed.</p>
    
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F3EC;border-radius:10px;padding:20px;margin-bottom:32px;">
      <tr><td style="padding-bottom:12px;">
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">Class</p>
        <p style="margin:4px 0 0;font-size:16px;font-weight:500;color:#0E0D0B;">${className}</p>
      </td></tr>
      <tr><td style="padding-bottom:12px;">
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">Instructor</p>
        <p style="margin:4px 0 0;font-size:15px;color:#0E0D0B;">${instructorName}</p>
      </td></tr>
      <tr><td style="padding-bottom:12px;">
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">When</p>
        <p style="margin:4px 0 0;font-size:15px;color:#0E0D0B;">${startsAt}</p>
      </td></tr>
      ${locationName ? `<tr><td>
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">Where</p>
        <p style="margin:4px 0 0;font-size:15px;color:#0E0D0B;">${locationName}</p>
      </td></tr>` : ""}
    </table>
    
    <p style="margin:0 0 24px;font-size:14px;color:#6B655B;">Need to cancel? You can do so up to 12 hours before class.</p>
    <a href="${cancelUrl}" style="font-size:13px;color:#A09890;text-decoration:underline;">Cancel my spot</a>
  `);
}

function instructorNewBookingHtml({
  instructorName,
  studentName,
  className,
  startsAt,
  dashboardUrl,
}: {
  instructorName: string;
  studentName: string;
  className: string;
  startsAt: string;
  dashboardUrl: string;
}) {
  return emailWrapper(`
    <h1 style="margin:0 0 8px;font-family:Georgia,serif;font-size:28px;font-weight:400;letter-spacing:-0.02em;color:#0E0D0B;">New booking.</h1>
    <p style="margin:0 0 32px;font-size:15px;color:#6B655B;">Hi ${instructorName}, someone just joined your class.</p>
    
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F3EC;border-radius:10px;padding:20px;margin-bottom:32px;">
      <tr><td style="padding-bottom:12px;">
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">Student</p>
        <p style="margin:4px 0 0;font-size:16px;font-weight:500;color:#0E0D0B;">${studentName}</p>
      </td></tr>
      <tr><td style="padding-bottom:12px;">
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">Class</p>
        <p style="margin:4px 0 0;font-size:15px;color:#0E0D0B;">${className}</p>
      </td></tr>
      <tr><td>
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">When</p>
        <p style="margin:4px 0 0;font-size:15px;color:#0E0D0B;">${startsAt}</p>
      </td></tr>
    </table>
    
    <a href="${dashboardUrl}" style="display:inline-block;background:#0E0D0B;color:#F7F3EC;text-decoration:none;padding:12px 24px;border-radius:10px;font-size:14px;font-weight:500;">View roster</a>
  `);
}

function reminderHtml({
  studentName,
  className,
  instructorName,
  startsAt,
  locationName,
  locationUrl,
}: {
  studentName: string;
  className: string;
  instructorName: string;
  startsAt: string;
  locationName: string | null;
  locationUrl: string | null;
}) {
  return emailWrapper(`
    <h1 style="margin:0 0 8px;font-family:Georgia,serif;font-size:28px;font-weight:400;letter-spacing:-0.02em;color:#0E0D0B;">See you tomorrow.</h1>
    <p style="margin:0 0 32px;font-size:15px;color:#6B655B;">Hi ${studentName}, just a reminder about your class.</p>
    
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F3EC;border-radius:10px;padding:20px;margin-bottom:32px;">
      <tr><td style="padding-bottom:12px;">
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">Class</p>
        <p style="margin:4px 0 0;font-size:16px;font-weight:500;color:#0E0D0B;">${className}</p>
      </td></tr>
      <tr><td style="padding-bottom:12px;">
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">Instructor</p>
        <p style="margin:4px 0 0;font-size:15px;color:#0E0D0B;">${instructorName}</p>
      </td></tr>
      <tr><td style="padding-bottom:12px;">
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">When</p>
        <p style="margin:4px 0 0;font-size:15px;color:#0E0D0B;">${startsAt}</p>
      </td></tr>
      ${locationName ? `<tr><td>
        <p style="margin:0;font-size:11px;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:#A09890;">Where</p>
        <p style="margin:4px 0 0;font-size:15px;color:#0E0D0B;">${locationName}</p>
        ${locationUrl ? `<a href="${locationUrl}" style="font-size:13px;color:#6B655B;text-decoration:underline;">Get directions</a>` : ""}
      </td></tr>` : ""}
    </table>
  `);
}
