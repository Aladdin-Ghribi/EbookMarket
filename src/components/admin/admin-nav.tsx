import Link from "next/link";
import { AdminSignOut } from "@/components/admin/admin-signout";

export function AdminNav() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-6">
      <div className="flex items-center gap-6 text-sm font-semibold text-ink/70">
        <Link href="/admin/dashboard" className="hover:text-ink">
          Dashboard
        </Link>
        <Link href="/admin/products" className="hover:text-ink">
          Products
        </Link>
        <Link href="/admin/orders" className="hover:text-ink">
          Orders
        </Link>
      </div>
      <AdminSignOut />
    </div>
  );
}
