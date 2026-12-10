import readline from "readline";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/auth";

const prisma = new PrismaClient();

function ask(rl: readline.Interface, prompt: string): Promise<string> {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

async function main() {
  let email = process.env.ADMIN_INIT_EMAIL?.trim().toLowerCase() || "";
  let name = process.env.ADMIN_INIT_NAME?.trim() || "";
  let password = process.env.ADMIN_INIT_PASSWORD || "";

  if (!email || !name || !password) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    try {
      if (!name) name = (await ask(rl, "Admin full name: ")).trim();
      if (!email) email = (await ask(rl, "Admin email: ")).trim().toLowerCase();
      if (!password) password = await ask(rl, "Admin password (min 10 chars): ");
    } finally {
      rl.close();
    }
  }

  if (!email || !email.includes("@")) {
    throw new Error("A valid email address is required.");
  }
  if (!name || name.length < 2) {
    throw new Error("Name must be at least 2 characters.");
  }
  if (!password || password.length < 10) {
    throw new Error("Password must be at least 10 characters.");
  }

  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    throw new Error(`An admin user with email ${email} already exists.`);
  }

  const user = await prisma.adminUser.create({
    data: {
      email,
      name,
      passwordHash: hashPassword(password),
      role: "SUPER_ADMIN",
      isActive: true,
    },
    select: { id: true, email: true, name: true, role: true },
  });

  console.log("Created SUPER_ADMIN account:", user);
}

main()
  .catch((err) => {
    console.error("Admin bootstrap failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
