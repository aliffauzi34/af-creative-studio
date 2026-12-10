import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { isDatabaseConfigured } from "@/lib/prisma";

export function dbUnavailableResponse() {
  return NextResponse.json(
    {
      error:
        "Database is not configured. Please set DATABASE_URL and run migrations before continuing.",
    },
    { status: 503 }
  );
}

export function ensureDbConfigured(): NextResponse | null {
  if (!isDatabaseConfigured()) {
    return dbUnavailableResponse();
  }
  return null;
}

export function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

export function formatZodError(error: ZodError): string {
  const first = error.issues[0];
  if (!first) return "Invalid request data";
  const path = first.path.length ? `${first.path.join(".")}: ` : "";
  return `${path}${first.message}`;
}

export async function parseJsonBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
