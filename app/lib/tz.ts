import { format, formatDistanceToNow, parseISO } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";

export const DEFAULT_TIMEZONE = "America/Los_Angeles";

/**
 * Format a UTC ISO string in a given timezone.
 * formatClassTime("2024-05-11T20:30:00Z", "America/Los_Angeles")
 * → "Sat, May 11 · 1:30 PM PDT"
 */
export function formatClassTime(
  isoString: string,
  timezone: string = DEFAULT_TIMEZONE
): string {
  return formatInTimeZone(
    parseISO(isoString),
    timezone,
    "EEE, MMM d · h:mm a zzz"
  );
}

/**
 * Format just the date portion.
 * "Mon, May 11"
 */
export function formatClassDate(
  isoString: string,
  timezone: string = DEFAULT_TIMEZONE
): string {
  return formatInTimeZone(parseISO(isoString), timezone, "EEE, MMM d");
}

/**
 * Format just the time portion.
 * "1:30 PM"
 */
export function formatClassTimeOnly(
  isoString: string,
  timezone: string = DEFAULT_TIMEZONE
): string {
  return formatInTimeZone(parseISO(isoString), timezone, "h:mm a");
}

/**
 * Format a date range (start → end time).
 * "1:30 – 3:00 PM PDT"
 */
export function formatClassTimeRange(
  startsAt: string,
  endsAt: string | null,
  timezone: string = DEFAULT_TIMEZONE
): string {
  const start = formatInTimeZone(parseISO(startsAt), timezone, "h:mm");
  if (!endsAt) return `${start} ${formatInTimeZone(parseISO(startsAt), timezone, "a zzz")}`;
  const end = formatInTimeZone(parseISO(endsAt), timezone, "h:mm a zzz");
  return `${start} – ${end}`;
}

/**
 * Relative time ("in 2 days", "3 hours ago").
 */
export function relativeTime(isoString: string): string {
  return formatDistanceToNow(parseISO(isoString), { addSuffix: true });
}

/**
 * Get the current year-month string for usage metering.
 * "2024-05"
 */
export function currentYearMonth(): string {
  return format(new Date(), "yyyy-MM");
}

/**
 * Check if a class is in the past.
 */
export function isClassPast(startsAt: string): boolean {
  return parseISO(startsAt) < new Date();
}

/**
 * Check if a class is within the cancellation window.
 */
export function isWithinCancellationWindow(
  startsAt: string,
  policyHours: number
): boolean {
  const classTime = parseISO(startsAt);
  const windowMs = policyHours * 60 * 60 * 1000;
  return classTime.getTime() - Date.now() < windowMs;
}

/**
 * List of common timezones for the instructor settings form.
 */
export const COMMON_TIMEZONES = [
  { value: "America/Los_Angeles", label: "Pacific Time (LA)" },
  { value: "America/Denver", label: "Mountain Time (Denver)" },
  { value: "America/Chicago", label: "Central Time (Chicago)" },
  { value: "America/New_York", label: "Eastern Time (NYC)" },
  { value: "America/Phoenix", label: "Arizona (no DST)" },
  { value: "America/Anchorage", label: "Alaska" },
  { value: "Pacific/Honolulu", label: "Hawaii" },
  { value: "America/Toronto", label: "Eastern Time (Toronto)" },
  { value: "America/Vancouver", label: "Pacific Time (Vancouver)" },
  { value: "Europe/London", label: "London" },
  { value: "Europe/Paris", label: "Paris / Madrid" },
  { value: "Europe/Berlin", label: "Berlin / Amsterdam" },
  { value: "Asia/Dubai", label: "Dubai" },
  { value: "Asia/Singapore", label: "Singapore" },
  { value: "Asia/Tokyo", label: "Tokyo" },
  { value: "Australia/Sydney", label: "Sydney" },
];
