import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/app/sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");

  const org = await prisma.organization.findUnique({ where: { id: session.user.organizationId } });

  return (
    <div className="flex min-h-screen">
      <Sidebar orgName={org?.name ?? "Organization"} />
      <main className="flex-1 overflow-y-auto">
        <div className="container max-w-6xl py-10">{children}</div>
      </main>
    </div>
  );
}
