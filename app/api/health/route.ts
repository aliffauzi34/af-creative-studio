import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { isCloudStorageConfigured, isLocalDevFallbackAllowed } from "@/lib/storage";
import { isEmailConfigured } from "@/lib/email";
import { isAuthConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbConnected = false;
  if (isDatabaseConfigured()) {
    try {
      await prisma.$runCommandRaw({ ping: 1 });
      dbConnected = true;
    } catch {
      dbConnected = false;
    }
  }

  return NextResponse.json({
    ok: dbConnected,
    databaseProvider: "mongodb",
    databaseConfigured: isDatabaseConfigured(),
    databaseConnected: dbConnected,
    cloudStorageConfigured: isCloudStorageConfigured(),
    localDevStorageActive: isLocalDevFallbackAllowed(),
    emailConfigured: isEmailConfigured(),
    authConfigured: isAuthConfigured(),
  });
}
