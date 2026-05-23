# Ebook Market

Full-stack ecommerce experience for selling ebooks and future digital products.

## Requirements
- Node.js 18+
- PostgreSQL or MySQL database
- Stripe account (test keys for development)

## Setup
1. Copy the environment file:
	- `copy .env.example .env`
2. Fill in values for database, NextAuth, Stripe, and email.
3. Install dependencies:
	- `npm install`
4. Run Prisma migrations:
	- `npx prisma migrate dev --name init`
5. Start the dev server:
	- `npm run dev`

## Admin access
- Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`.
- Visit `/admin` and sign in. The first successful login seeds the admin user.

## User authentication
- User sign in lives at `/auth`.
- For Google OAuth, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
- For email/password sign-up, users choose a username, email, and password.

## Stripe webhook testing
Use the Stripe CLI to forward events:
- `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
- Copy the displayed webhook secret into `STRIPE_WEBHOOK_SECRET`.

## File storage
- Cover images are saved to `public/covers` for easy CDN delivery.
- Ebook files are saved to `uploads/ebooks` and served through the secure download API.

## Switching database providers
- Edit `provider` in `prisma/schema.prisma` to `mysql` if needed.
- Update `DATABASE_URL` to match your database driver.

## Going live
- Replace Stripe test keys with live keys.
- Update `NEXTAUTH_URL` to your production domain.
- Use a production SMTP provider for `EMAIL_*` values.
- Confirm refund policy text in the Stripe Checkout settings.
