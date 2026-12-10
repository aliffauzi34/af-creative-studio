import MessagesManager from "@/components/admin/MessagesManager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const rows = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  const messages = rows.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    subject: m.subject,
    category: m.category,
    message: m.message,
    isRead: m.isRead,
    isArchived: m.isArchived,
    internalNotes: m.internalNotes,
    createdAt: m.createdAt.toISOString(),
  }));

  return <MessagesManager initialMessages={messages} />;
}
