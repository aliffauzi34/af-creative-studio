import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assertSameOrigin, getClientIp } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { contactMessageSchema } from "@/lib/validation";
import { sendAdminNotification } from "@/lib/email";
import {
  ensureDbConfigured,
  formatZodError,
  parseJsonBody,
} from "@/lib/api-helpers";

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  const dbErr = ensureDbConfigured();
  if (dbErr) return dbErr;

  const ip = await getClientIp(req);
  const rl = await checkRateLimit(`contact:${ip}`, 8, 900);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait before sending another." },
      { status: 429 }
    );
  }

  const body = await parseJsonBody(req);
  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 }
    );
  }

  try {
    const created = await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        subject: parsed.data.subject,
        category: parsed.data.category,
        message: parsed.data.message,
      },
      select: { id: true, createdAt: true },
    });

    await sendAdminNotification({
      subject: `[AF Creative Studio] Contact Inquiry (${parsed.data.category}): ${parsed.data.subject}`,
      text: [
        `From: ${parsed.data.name} <${parsed.data.email}>`,
        `Category: ${parsed.data.category}`,
        `Subject: ${parsed.data.subject}`,
        "",
        parsed.data.message,
      ].join("\n"),
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("Failed to save contact message:", err);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try again later." },
      { status: 500 }
    );
  }
}
