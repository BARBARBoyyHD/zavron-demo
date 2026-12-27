import { Bloom } from "./bloom";

const LEAF_ROUND =
  "M 0 0 C 0.16 -0.20 0.55 -0.25 1 0 C 0.55 0.25 0.16 0.20 0 0 Z";

type FloralDividerProps = {
  className?: string;
};

/** Symmetric rule: thin lines with leaves and a miniature rose at centre. */
export function FloralDivider({ className }: FloralDividerProps) {
  return (
    <svg viewBox="0 0 260 48" className={className} aria-hidden="true" focusable="false">
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(130 24) scale(${side} 1)`}>
          <path d="M 26 0 H 112" stroke="var(--inv-line)" strokeWidth="1" />
          <circle cx="118" cy="0" r="1.6" fill="var(--inv-accent)" />
          <path
            d={LEAF_ROUND}
            transform="translate(10 -3) rotate(-16) scale(26)"
            fill="url(#fx-leaf)"
            opacity="0.85"
          />
          <path
            d={LEAF_ROUND}
            transform="translate(10 3) rotate(166) scale(24)"
            fill="url(#fx-leaf-pale)"
            opacity="0.9"
          />
        </g>
      ))}
      <Bloom cx={130} cy={24} r={15} kind="rose" seed={9} />
    </svg>
  );
}
