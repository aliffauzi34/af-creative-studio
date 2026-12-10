import UsersManager from "@/components/admin/UsersManager";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await getCurrentAdmin();
  if (!admin) return null;

  const canListUsers =
    admin.user.role === "SUPER_ADMIN" || admin.user.role === "ADMIN";

  const rows = canListUsers
    ? await prisma.adminUser.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      })
    : [];

  return (
    <UsersManager
      currentUser={{ id: admin.user.id, role: admin.user.role }}
      initialUsers={rows.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        isActive: u.isActive,
        lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
        createdAt: u.createdAt.toISOString(),
      }))}
    />
  );
}
