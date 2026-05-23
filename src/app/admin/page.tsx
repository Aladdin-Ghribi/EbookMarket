import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth";

export default async function AdminEntryPage() {
  const session = await requireAdminSession();
  if (session) {
    redirect("/admin/dashboard");
  }

  redirect("/auth");
}
