import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { ensureUniqueSlug, slugify } from "./slug";

const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;
const adminEmails = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

function isAdminEmail(email: string) {
  const normalized = email.toLowerCase().trim();
  return (
    (adminEmail && normalized === adminEmail.toLowerCase().trim()) ||
    adminEmails.includes(normalized)
  );
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email?.toLowerCase().trim();
        const password = credentials?.password || "";

        if (!email || !password) {
          return null;
        }

        let user = await prisma.user.findUnique({ where: { email } });

        if (!user && adminPassword && isAdminEmail(email)) {
          if (password !== adminPassword) {
            return null;
          }
          const passwordHash = await bcrypt.hash(adminPassword, 12);
          user = await prisma.user.create({
            data: {
              email,
              passwordHash,
              role: "admin",
              username: "admin",
            },
          });
        }

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name,
          username: user.username,
        };
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" && user.email) {
        const email = user.email.toLowerCase().trim();
        const name = user.name || (profile as { name?: string })?.name || null;
        const image =
          user.image || (profile as { picture?: string })?.picture || null;

        const existing = await prisma.user.findUnique({ where: { email } });
        const isAdmin = isAdminEmail(email);

        if (!existing) {
          const base = slugify(name || email.split("@")[0]);
          const username = await ensureUniqueSlug(base || "user", async (value) => {
            const match = await prisma.user.findUnique({
              where: { username: value },
              select: { id: true },
            });
            return !match;
          });

          await prisma.user.create({
            data: {
              email,
              name,
              image,
              username,
              role: isAdmin ? "admin" : "user",
            },
          });
        } else {
          await prisma.user.update({
            where: { email },
            data: {
              name: existing.name || name,
              image: existing.image || image,
              role: isAdmin ? "admin" : existing.role,
            },
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
        });
        token.id = dbUser?.id || (user as { id?: string }).id;
        token.role = dbUser?.role || (user as { role?: string }).role || "user";
        token.name = dbUser?.name || user.name;
        token.username = dbUser?.username || (user as { username?: string }).username;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.name = (token.name as string) || session.user.name;
        session.user.username = token.username as string | undefined;
      }
      return session;
    },
  },
};

export async function requireAdminSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return null;
  }
  return session;
}
