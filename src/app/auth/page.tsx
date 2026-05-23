"use client";

import { useState } from "react";
import { getSession, signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const handleChange = (key: keyof typeof form) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [key]: event.target.value }));
    };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "signup") {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            username: form.username,
            email: form.email,
            password: form.password,
          }),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error || "Registration failed");
        }
      }

      const result = await signIn("credentials", {
        redirect: false,
        email: form.email,
        password: form.password,
      });

      if (result?.error) {
        throw new Error("Invalid credentials");
      }

      const session = await getSession();
      if (session?.user?.role === "admin") {
        window.location.href = "/admin/dashboard";
        return;
      }

      window.location.href = "/profile";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-6 py-16">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-ink/50">
          Member access
        </p>
        <h1 className="text-3xl font-semibold text-ink">
          {mode === "login" ? "Sign in" : "Create your account"}
        </h1>
        <p className="mt-2 text-sm text-ink/60">
          {mode === "login"
            ? "Sign in to purchase and access your downloads."
            : "Create a profile to start collecting your ebook library."}
        </p>
      </div>
      <Card className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            type="button"
            variant={mode === "login" ? "primary" : "secondary"}
            onClick={() => setMode("login")}
          >
            Sign in
          </Button>
          <Button
            type="button"
            variant={mode === "signup" ? "primary" : "secondary"}
            onClick={() => setMode("signup")}
          >
            Sign up
          </Button>
        </div>
        <Button
          type="button"
          variant="ghost"
          onClick={() => signIn("google", { callbackUrl: "/auth/continue" })}
        >
          Continue with Google
        </Button>
        <div className="h-px w-full bg-ink/10" />
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === "signup" && (
            <>
              <div>
                <label className="mb-2 block text-sm font-semibold text-ink">
                  Full name
                </label>
                <Input
                  value={form.name}
                  onChange={handleChange("name")}
                  placeholder="Alex Rivera"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-ink">
                  Username
                </label>
                <Input
                  value={form.username}
                  onChange={handleChange("username")}
                  placeholder="alexrivera"
                  required
                />
              </div>
            </>
          )}
          <div>
            <label className="mb-2 block text-sm font-semibold text-ink">
              Email
            </label>
            <Input
              type="email"
              value={form.email}
              onChange={handleChange("email")}
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-ink">
              Password
            </label>
            <Input
              type="password"
              value={form.password}
              onChange={handleChange("password")}
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={loading}>
            {loading
              ? "Working..."
              : mode === "login"
              ? "Sign in"
              : "Create account"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
