import { useSyncExternalStore } from "react";

const KEY = "cv_consent";
const EVENT = "cv-consent-change";

/** "unknown" = server render / not yet read; "unset" = visitor has not chosen. */
export type Consent = "granted" | "denied" | "unset" | "unknown";

function read(): Consent {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : "unset";
  } catch {
    // Storage blocked: behave as "not granted" and keep asking.
    return "unset";
  }
}

export function setConsent(value: "granted" | "denied" | "unset") {
  try {
    if (value === "unset") window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, value);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useConsent(): Consent {
  return useSyncExternalStore(subscribe, read, () => "unknown" as Consent);
}
