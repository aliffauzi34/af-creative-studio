import NavigationManager from "@/components/admin/NavigationManager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminNavigationPage() {
  const items = await prisma.navigationItem.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  return <NavigationManager initialItems={items} />;
}
