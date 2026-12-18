# Client Work Log

## Database setup

1. Run `npm ci` from the folder containing `package.json`. This also generates the Prisma client.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your Neon development branch's pooled connection string. Keep the TLS parameters supplied by Neon.
3. Optionally set `DIRECT_URL` to the direct connection string for the same branch and database. Prisma CLI commands fall back to `DATABASE_URL`. Keep both values server-side.
4. Run `npx prisma validate`. Verify the target is an empty development database before running `npx prisma migrate deploy` for the first time. Check the result with `npx prisma migrate status`.

## First sign-in

Use Node 24. Set a private `AUTH_SECRET` in `.env` for local development and a separate value in each deployment. To generate one, run `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep the value stable to preserve sessions.

Run `npm run setup:account` in an interactive terminal after migrating the database. Enter your name, email and password when prompted. Password input is hidden. Use at least 8 characters and at most 72 UTF-8 bytes. Setup refuses to overwrite an existing account.

To replace the single account's sign-in details, run `npm run setup:account -- --replace` from a trusted terminal with database access. Enter the current email, then the desired name, email and new password. You can reuse the same email. The account ID, business profile, clients, entries and reports are preserved. Existing sessions and reset links become invalid. This administrative command uses database access and does not require the old password.

Run `npm run dev` and open [Sign in](http://localhost:3000/login). Sessions last up to 12 hours between renewals. Sign out from Home.

## Business profile

Sign in and open Settings to edit the report contact details. Changing the email changes the login address and requires the current password.

For logos, create a private Vercel Blob store and set its server-side `BLOB_READ_WRITE_TOKEN` in `.env` and the deployment environment. Restart the dev server after configuration. Contact details work independently of storage.

## Password recovery

Set APP_URL to the canonical application origin, EMAIL_FROM to a verified Resend sender and RESEND_API_KEY to a server-only API key. Use HTTPS in production. For local testing use http://localhost:3000. Restart the server after changing these values. Disable click tracking on the sending domain so reset links are delivered directly.

Open /login/forgot to request a link. Links expire after 30 minutes. Each account can request one email per minute. Changing the password invalidates prior sessions and pending links. If email is unconfigured the request returns a service-unavailable message.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
