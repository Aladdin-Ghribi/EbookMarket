import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email?: string | null;
      role?: string | null;
      name?: string | null;
      username?: string | null;
    };
  }

  interface User {
    id: string;
    role?: string | null;
    username?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: string | null;
    name?: string | null;
    username?: string | null;
  }
}
