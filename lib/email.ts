import nodemailer from "nodemailer";

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      (process.env.ADMIN_NOTIFICATION_EMAIL || process.env.SMTP_USER)
  );
}

function getTransporter() {
  if (!isEmailConfigured()) return null;

  const port = Number(process.env.SMTP_PORT || "587");
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendAdminNotification(params: {
  subject: string;
  text: string;
  html?: string;
}): Promise<boolean> {
  const transporter = getTransporter();
  if (!transporter) return false;

  const to =
    process.env.ADMIN_NOTIFICATION_EMAIL || process.env.SMTP_USER || "";
  const from =
    process.env.SMTP_FROM ||
    `AF Creative Studio <${process.env.SMTP_USER || "no-reply@afcreative.my.id"}>`;

  if (!to) return false;

  try {
    await transporter.sendMail({
      from,
      to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    return true;
  } catch (error) {
    console.error("Failed to send admin notification email:", error);
    return false;
  }
}
