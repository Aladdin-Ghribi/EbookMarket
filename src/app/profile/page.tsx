import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { Card } from "@/components/ui/card";
import { authOptions } from "@/lib/auth";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/auth");
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-16">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
          Your profile
        </p>
        <h1 className="text-3xl font-semibold text-ink">Welcome back</h1>
      </div>
      <Card className="flex flex-col gap-3">
        <p className="text-sm text-ink/60">Signed in as</p>
        <p className="text-lg font-semibold text-ink">
          {session.user.name || session.user.username || session.user.email}
        </p>
        <p className="text-sm text-ink/60">{session.user.email}</p>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-sm text-ink/60">Downloads</p>
          <p className="mt-2 text-lg font-semibold text-ink">Your library</p>
          <Link className="mt-4 inline-flex text-sm font-semibold text-ink" href="/purchases">
            View purchases
          </Link>
        </Card>
        <Card>
          <p className="text-sm text-ink/60">Explore</p>
          <p className="mt-2 text-lg font-semibold text-ink">Browse new releases</p>
          <Link className="mt-4 inline-flex text-sm font-semibold text-ink" href="/store">
            Go to store
          </Link>
        </Card>
      </div>
    </div>
  );
}
