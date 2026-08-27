import type { Badge } from "@/lib/types";

/**
 * 'rec' and 'tested' are shorthand for the two badges the shop uses most; any
 * other string renders as a plain badge, so /data can invent new ones freely.
 */
export function BadgeRow({ badges }: { badges: Badge[] }) {
  if (!badges.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {badges.map((b) => (
        <BadgeChip key={b} badge={b} />
      ))}
    </div>
  );
}

export function BadgeChip({ badge }: { badge: Badge }) {
  if (badge === "rec") {
    return <span className="badge badge-rec">Technician recommended</span>;
  }
  if (badge === "tested") {
    return <span className="badge badge-tested">Installed &amp; tested</span>;
  }
  return <span className="badge">{badge}</span>;
}
