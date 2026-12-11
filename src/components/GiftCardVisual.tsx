import type { CardDesign } from "@/lib/submissions";

interface GiftCardVisualProps {
  design: CardDesign;
  amount?: number;
  className?: string;
  label?: string;
}

const DESIGN_META: Record<
  CardDesign,
  { className: string; name: string }
> = {
  obsidian: { className: "card-obsidian", name: "Obsidian" },
  silver: { className: "card-silver", name: "Silver" },
  graphite: { className: "card-graphite", name: "Graphite" },
  pearl: { className: "card-pearl", name: "Pearl" },
};

export function GiftCardVisual({
  design,
  amount,
  className = "",
  label,
}: GiftCardVisualProps) {
  const meta = DESIGN_META[design];

  return (
    <div
      className={`gift-card-visual ${meta.className} ${className}`.trim()}
      aria-label={label}
    >
      <div className="card-top-row">
        <svg
          width="20"
          height="24"
          viewBox="0 0 17 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M13.65 10.61c-.02-2.17 1.77-3.22 1.85-3.27-1.01-1.48-2.58-1.68-3.14-1.7-1.32-.14-2.6.79-3.28.79-.68 0-1.71-.77-2.82-.75-1.44.02-2.78.85-3.52 2.14-1.52 2.63-.39 6.51 1.07 8.64.73 1.04 1.58 2.2 2.7 2.16 1.09-.04 1.5-.7 2.82-.7 1.31 0 1.69.7 2.83.67 1.17-.02 1.91-1.05 2.62-2.1.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.3-.88-2.33-3.51zM11.5 4.22c.59-.72.99-1.71.88-2.71-.85.04-1.9.57-2.51 1.28-.54.63-1.02 1.65-.89 2.62.95.07 1.92-.48 2.52-1.19z" />
        </svg>
        <span>{meta.name}</span>
      </div>

      <div className="card-bottom-row">
        <span className="card-title-mark">Gift Card</span>
        {typeof amount === "number" && (
          <span className="card-amount-badge">${amount}</span>
        )}
      </div>
    </div>
  );
}
