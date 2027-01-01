// Only what the app calls. Importing the package itself lazily keeps all of it, session replay and feedback included.
export {
  addBreadcrumb,
  captureConsoleIntegration,
  captureException,
  captureMessage,
  init,
  metrics,
  setTag,
  setUser,
  withScope,
} from "@sentry/react";
