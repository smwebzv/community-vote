/**
 * The voting window as it arrives from the election form: real instants (ISO),
 * never naive local strings. An "open now" election starts at the moment the
 * server receives it, not at the time the form was opened.
 */
export function readWindow(formData: FormData) {
  const opensNow = formData.get("startMode") === "now";
  const startDate = opensNow
    ? new Date().toISOString()
    : String(formData.get("startDate") ?? "");

  // The quick form sends a length ("open for 3 days") instead of dates, so the
  // end is counted from the moment the server receives it, not from when the
  // form was opened. Capped at a year so a typo cannot open a vote for decades.
  const length = Number(formData.get("duration"));
  const useLength =
    opensNow && Number.isFinite(length) && length > 0;
  const endDate = useLength
    ? new Date(
        Date.parse(startDate) + Math.min(length, 365 * 24 * 3_600_000),
      ).toISOString()
    : String(formData.get("endDate") ?? "");

  return { startDate, endDate };
}

/** Field errors for an unusable window, or null when it is fine. */
export function windowErrors(
  startDate: string,
  endDate: string,
  copy: { invalidStart: string; invalidEnd: string; endAfterStart: string },
) {
  const start = Date.parse(startDate);
  const end = Date.parse(endDate);
  if (Number.isNaN(start)) return { startDate: [copy.invalidStart] };
  if (Number.isNaN(end)) return { endDate: [copy.invalidEnd] };
  if (end <= start) {
    return { endDate: [copy.endAfterStart] };
  }
  return null;
}
