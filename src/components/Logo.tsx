// BrewHood mark: a steaming cup on a brand-gradient tile. Inline SVG so it
// costs no extra request and scales crisply at any size.
export default function Logo({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center text-white shadow-md ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.3),
        background: "var(--brand-grad)",
      }}
      aria-hidden
    >
      <svg
        width={Math.round(size * 0.58)}
        height={Math.round(size * 0.58)}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 9h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9Z" />
        <path d="M16 10h1.2a2.4 2.4 0 0 1 0 4.8H16" />
        <path d="M8.5 3.5c-.9 1 .9 1.6 0 3M12 3.5c-.9 1 .9 1.6 0 3" />
      </svg>
    </span>
  );
}
