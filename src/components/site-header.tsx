import Link from "next/link";
import { AuthStatus } from "@/components/auth-status";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-ink/10 bg-paper/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper font-display text-lg">
            E
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-ink/60">Ebook Market</p>
            <p className="text-lg font-semibold text-ink">Studio Library</p>
          </div>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-semibold text-ink/80">
          <Link
            className="transition hover:-translate-y-0.5 hover:text-ink"
            href="/"
          >
            Home
          </Link>
          <Link
            className="transition hover:-translate-y-0.5 hover:text-ink"
            href="/store"
          >
            Store
          </Link>
          <Link
            className="transition hover:-translate-y-0.5 hover:text-ink"
            href="/purchases"
          >
            My Purchases
          </Link>
          <AuthStatus />
        </nav>
      </div>
    </header>
  );
}
