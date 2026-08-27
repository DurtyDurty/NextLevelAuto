/** "$1,795" — whole dollars, the way the prototype prints them. */
export function money(n: number): string {
  return "$" + n.toLocaleString("en-US");
}

/** "07:00" -> "7:00", "13:00" -> "1:00". The shop says it without the 24h. */
export function slotLabel(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")}`;
}

/** "07:00" -> "7:00 AM". Used where AM/PM actually matters (emails, invites). */
export function slotLabelWithMeridiem(time: string): string {
  const [h] = time.split(":").map(Number);
  return `${slotLabel(time)} ${h < 12 ? "AM" : "PM"}`;
}

/** Local Date -> "YYYY-MM-DD", without the UTC shift `toISOString()` causes. */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** "2026-09-14" -> a Date at local midnight (not UTC midnight). */
export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** "2026-09-14" -> "Monday, September 14, 2026". */
export function longDate(iso: string): string {
  return fromISODate(iso).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** "2026-09-14" -> "Mon, Sep 14". */
export function shortDate(iso: string): string {
  return fromISODate(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}
