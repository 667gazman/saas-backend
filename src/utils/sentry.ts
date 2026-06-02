import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";
import { env } from "../env";

/**
 * Initializes Sentry for production error tracking and performance monitoring
 */
export const initSentry = () => {
  if (!env.SENTRY_DSN) {
    console.warn("Sentry DSN not found, skipping initialization");
    return;
  }

  Sentry.init({
    dsn: env.SENTRY_DSN,
    environment: env.SENTRY_ENVIRONMENT,
    integrations: [
      nodeProfilingIntegration(),
    ],
    tracesSampleRate: 1.0,
    profilesSampleRate: 1.0,
  });

  console.log("Sentry initialized successfully");
};