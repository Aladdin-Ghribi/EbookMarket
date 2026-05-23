import nodemailer from "nodemailer";

const host = process.env.EMAIL_HOST;
const user = process.env.EMAIL_USER;
const pass = process.env.EMAIL_PASS;
const port = process.env.EMAIL_PORT
  ? Number(process.env.EMAIL_PORT)
  : 587;
const secure = process.env.EMAIL_SECURE === "true";

if (!host || !user || !pass) {
  throw new Error("Missing EMAIL_HOST, EMAIL_USER, or EMAIL_PASS environment variable");
}

const transporter = nodemailer.createTransport({
  host,
  port,
  secure,
  auth: {
    user,
    pass,
  },
});

export async function sendOrderEmail(params: {
  to: string;
  productTitle: string;
  downloadUrl: string;
  expiresAt: Date;
}) {
  const { to, productTitle, downloadUrl, expiresAt } = params;
  const expiryText = expiresAt.toLocaleString();

  await transporter.sendMail({
    from: `Ebook Market <${user}>`,
    to,
    subject: `Your download for ${productTitle}`,
    text: `Thanks for your purchase. Your download link (valid until ${expiryText}) is: ${downloadUrl}`,
    html: `
      <div style="font-family:Arial, sans-serif; line-height:1.6; color:#111;">
        <h2 style="margin:0 0 12px;">Thanks for your purchase</h2>
        <p>Your download link for <strong>${productTitle}</strong> is ready.</p>
        <p><a href="${downloadUrl}" style="color:#1a56db;">Download your ebook</a></p>
        <p style="margin-top:16px; font-size:12px; color:#555;">Link expires on ${expiryText}.</p>
      </div>
    `,
  });
}
