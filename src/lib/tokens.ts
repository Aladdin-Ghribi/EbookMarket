import jwt from "jsonwebtoken";

const secret = process.env.NEXTAUTH_SECRET;

if (!secret) {
  throw new Error("Missing NEXTAUTH_SECRET environment variable");
}

export type DownloadTokenPayload = {
  orderId: string;
  productId: string;
  email: string;
};

export function createDownloadToken(payload: DownloadTokenPayload) {
  const token = jwt.sign(payload, secret, { expiresIn: "1h" });
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  return { token, expiresAt };
}

export function verifyDownloadToken(token: string) {
  return jwt.verify(token, secret) as DownloadTokenPayload;
}
