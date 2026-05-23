import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdminSession } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12">
      <div>
        <p className="text-xs uppercase tracking-[0.4em] text-ink/50">
          Admin console
        </p>
        <h1 className="text-3xl font-semibold text-ink">Ebook Market</h1>
      </div>
      <AdminNav />
      {children}
    </div>
  );
}
