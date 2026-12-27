import type { ReactElement } from "react";

type BloomKind = "rose" | "peony";

type BloomProps = {
  cx: number;
  cy: number;
  r: number;
  rotate?: number;
  kind?: BloomKind;
  seed?: number;
};

/** Unit petal, base at origin, tip at (0, -1). Scaled per ring. */
const PETAL =
  "M 0 0 C -0.30 -0.08 -0.58 -0.30 -0.62 -0.62 C -0.66 -0.86 -0.44 -1.00 -0.18 -0.97 C -0.06 -0.955 0.06 -0.955 0.18 -0.97 C 0.44 -1.00 0.66 -0.86 0.62 -0.62 C 0.58 -0.30 0.30 -0.08 0 0 Z";

type Ring = {
  count: number;
  scale: number;
  width: number;
  offset: number;
  fill: string;
  opacity: number;
};

const ROSE_RINGS: readonly Ring[] = [
  { count: 9, scale: 1.0, width: 1.0, offset: 0, fill: "url(#fx-bloom-outer)", opacity: 0.96 },
  { count: 7, scale: 0.8, width: 0.94, offset: 23, fill: "url(#fx-bloom-mid)", opacity: 0.97 },
  { count: 5, scale: 0.58, width: 0.86, offset: 51, fill: "url(#fx-bloom-inner)", opacity: 0.98 },
  { count: 4, scale: 0.37, width: 0.8, offset: 12, fill: "url(#fx-bloom-inner)", opacity: 0.95 },
];

const PEONY_RINGS: readonly Ring[] = [
  { count: 11, scale: 1.02, width: 1.0, offset: 0, fill: "url(#fx-bloom-outer)", opacity: 0.95 },
  { count: 9, scale: 0.84, width: 0.96, offset: 17, fill: "url(#fx-bloom-mid)", opacity: 0.96 },
  { count: 7, scale: 0.64, width: 0.9, offset: 33, fill: "url(#fx-bloom-mid)", opacity: 0.97 },
  { count: 5, scale: 0.44, width: 0.84, offset: 8, fill: "url(#fx-bloom-inner)", opacity: 0.97 },
  { count: 4, scale: 0.27, width: 0.78, offset: 40, fill: "url(#fx-bloom-outer)", opacity: 0.95 },
];

/** Deterministic 0..1 hash so SSR and client render identical petals. */
function noise(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

export function Bloom({ cx, cy, r, rotate = 0, kind = "rose", seed = 1 }: BloomProps) {
  const rings = kind === "peony" ? PEONY_RINGS : ROSE_RINGS;

  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotate})`}>
      <circle r={r * 1.22} fill="url(#fx-halo)" />
      {rings.map((ring, ringIndex) => {
        const ringStart = rings
          .slice(0, ringIndex)
          .reduce((total, previous) => total + previous.count, 0);
        const petals: ReactElement[] = [];
        for (let i = 0; i < ring.count; i += 1) {
          const petalIndex = ringStart + i + 1;
          const j = noise(seed * 31 + petalIndex * 7);
          const angle = ring.offset + (360 / ring.count) * i + (j - 0.5) * 10;
          const scale = r * ring.scale * (0.94 + noise(seed + petalIndex) * 0.12);
          petals.push(
            <path
              key={`${ringIndex}-${i}`}
              d={PETAL}
              transform={`rotate(${angle.toFixed(1)}) scale(${scale.toFixed(2)}) scale(${ring.width} 1)`}
              fill={ring.fill}
              opacity={ring.opacity}
            />
          );
        }
        return <g key={ringIndex}>{petals}</g>;
      })}
      <circle r={r * 0.16} fill="var(--floral-1)" opacity={0.55} />
      <circle r={r * 0.05} fill="var(--floral-4)" opacity={0.6} />
    </g>
  );
}

type BlossomProps = {
  cx: number;
  cy: number;
  r: number;
  rotate?: number;
};

const BLOSSOM_ANGLES = [0, 72, 144, 216, 288];

export function Blossom({ cx, cy, r, rotate = 0 }: BlossomProps) {
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotate})`}>
      {BLOSSOM_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cx={0}
          cy={-r * 0.58}
          rx={r * 0.36}
          ry={r * 0.46}
          transform={`rotate(${angle})`}
          fill="var(--floral-4)"
          opacity={0.95}
        />
      ))}
      <circle r={r * 0.24} fill="var(--inv-accent)" />
      <circle r={r * 0.12} fill="var(--floral-2)" opacity={0.6} />
    </g>
  );
}

type BudProps = {
  cx: number;
  cy: number;
  r: number;
  rotate?: number;
};

export function Bud({ cx, cy, r, rotate = 0 }: BudProps) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${r}) rotate(${rotate})`}>
      <path
        d="M 0 0 C -0.58 -0.34 -0.5 -1.02 0 -1.18 C 0.5 -1.02 0.58 -0.34 0 0 Z"
        fill="url(#fx-bud)"
      />
      <path
        d="M 0 -1.1 C 0.3 -1.05 0.5 -0.7 0.46 -0.34 C 0.28 -0.62 0.12 -0.88 0 -1.1 Z"
        fill="var(--floral-4)"
        opacity={0.5}
      />
      <path
        d="M 0 0.12 C -0.34 0.1 -0.56 -0.12 -0.52 -0.36 C -0.28 -0.34 -0.08 -0.18 0 0.12 Z"
        fill="url(#fx-leaf)"
      />
    </g>
  );
}
