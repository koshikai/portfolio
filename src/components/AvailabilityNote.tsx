import { profile } from "@/lib/profile";

/**
 * 就職・インターンの募集状況。profile.availability が null の間は何も描かない。
 * 古い募集文が残り続けないよう、いつ時点の情報かを必ず併記する。
 */
export function AvailabilityNote({ className = "" }: { className?: string }) {
  const availability = profile.availability;
  if (!availability) return null;

  return (
    <p className={`rdx-availability ${className}`.trim()}>
      <span aria-hidden="true" className="rdx-availability-dot" />
      <span>
        {availability.message}
        <span className="rdx-availability-date">as of {availability.asOf}</span>
      </span>
    </p>
  );
}
