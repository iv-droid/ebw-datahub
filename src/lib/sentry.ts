import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://4eaaabe24a8f76ea18ee50b86851f743@o4510852875550720.ingest.us.sentry.io/4510852886560768",
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration(),
  ],
  // Performance monitoring
  tracesSampleRate: 0.3, // 30% of transactions
  // Session Replay
  replaysSessionSampleRate: 0.1, // 10% of sessions
  replaysOnErrorSampleRate: 1.0, // 100% of sessions with errors
  // Environment
  environment: import.meta.env.MODE,
});

export { Sentry };
