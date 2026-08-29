import * as Sentry from "@sentry/nextjs";

// Only initialize when a DSN is actually configured, so local development
// and CI don't need a Sentry account to run the app.
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 0.2,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
  });
}
