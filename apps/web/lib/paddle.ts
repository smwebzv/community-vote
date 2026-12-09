import {
  initializePaddle,
  type PaddleEventData,
  type Paddle,
} from "@paddle/paddle-js";
import type { PaddleEnvironment } from "@community-vote/shared";

export type { PaddleEnvironment };

let instance: Promise<Paddle> | null = null;
let handler: ((event: PaddleEventData) => void) | undefined;

/**
 * Initialises Paddle.js once and reuses it. `environment` and `token` always
 * come from the server (backend env), never from code, and there is no default:
 * a missing value throws instead of silently picking an account.
 */
export function getPaddle(
  token: string | null | undefined,
  environment: PaddleEnvironment | null | undefined,
  onEvent?: (event: PaddleEventData) => void,
): Promise<Paddle> {
  if (!token || !environment) {
    return Promise.reject(new Error("Paddle is not configured."));
  }
  if (onEvent) handler = onEvent; // always call the latest handler

  instance ??= initializePaddle({
    environment,
    token,
    eventCallback: (event) => handler?.(event),
  }).then((paddle) => {
    if (!paddle) throw new Error("Paddle.js failed to load.");
    return paddle;
  });

  // A failed load must not be cached forever.
  instance.catch(() => {
    instance = null;
  });
  return instance;
}

/** One-page overlay checkout. Always redirects to /welcome when it succeeds. */
export const checkoutSettings = () => ({
  displayMode: "overlay" as const,
  variant: "one-page" as const,
  successUrl: `${window.location.origin}/welcome`,
});
