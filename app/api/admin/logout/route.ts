import { NextResponse } from "next/server";
import {
  assertSameOrigin,
  clearSessionCookie,
  destroyCurrentSession,
} from "@/lib/auth";

export async function POST(req: Request) {
  const originErr = assertSameOrigin(req);
  if (originErr) return originErr;

  await destroyCurrentSession();
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
