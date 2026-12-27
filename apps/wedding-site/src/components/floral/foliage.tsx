import type { ReactElement } from "react";

const LEAF_ROUND =
  "M 0 0 C 0.16 -0.20 0.55 -0.25 1 0 C 0.55 0.25 0.16 0.20 0 0 Z";
const LEAF_SLIM =
  "M 0 0 C 0.20 -0.13 0.60 -0.18 1 0 C 0.60 0.18 0.20 0.13 0 0 Z";
/** Shaded lower half of each leaf — gives the flat leaf a two-tone fold. */
const SHADE_ROUND = "M 0 0 C 0.16 0.20 0.55 0.25 1 0 C 0.62 0.12 0.26 0.07 0 0 Z";
const SHADE_SLIM = "M 0 0 C 0.20 0.13 0.60 0.18 1 0 C 0.64 0.08 0.24 0.04 0 0 Z";
const LEAF_VEIN = "M 0.05 0 C 0.30 -0.02 0.62 -0.02 0.92 0";

type LeafSprigProps = {
  x: number;
  y: number;
  length: number;
  angle: number;
  /** Bow of the stem in px; positive curves toward the local top. */
  curve?: number;
  leaves?: number;
  tone?: "deep" | "pale";
};

/**
 * A curved stem with alternating leaves. Positions are sampled along a
 * quadratic Bézier, so one sprig definition fans naturally at any angle.
 */
export function LeafSprig({
  x,
  y,
  length,
  angle,
  curve = 16,
  leaves = 8,
  tone = "deep",
}: LeafSprigProps) {
  const ctrlX = length / 2;
  const ctrlY = -curve;
  const leafFill = tone === "deep" ? "url(#fx-leaf)" : "url(#fx-leaf-pale)";
  const items: ReactElement[] = [];

  for (let i = 0; i < leaves; i += 1) {
    const t = leaves === 1 ? 0.5 : 0.2 + (i / (leaves - 1)) * 0.74;
    const px = 2 * (1 - t) * t * ctrlX + t * t * length;
    const py = 2 * (1 - t) * t * ctrlY;
    const tangent = (Math.atan2(2 * ctrlY * (1 - 2 * t), length) * 180) / Math.PI;
    const side = i % 2 === 0 ? 1 : -1;
    const leafAngle = tangent + side * (48 + ((i * 37) % 15));
    const leafLength = length * (0.3 - 0.12 * t);
    const shape = i % 2 === 0 ? LEAF_ROUND : LEAF_SLIM;
    const shade = i % 2 === 0 ? SHADE_ROUND : SHADE_SLIM;

    items.push(
      <g
        key={i}
        transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${leafAngle.toFixed(2)}) scale(${leafLength.toFixed(2)})`}
      >
        <path d={shape} fill={leafFill} opacity={0.92} />
        <path d={shade} fill="var(--leaf-1)" opacity={0.28} />
        <path d={LEAF_VEIN} fill="none" stroke="var(--leaf-3)" strokeWidth={0.035} opacity={0.55} />
      </g>
    );
  }

  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path
        d={`M 0 0 Q ${ctrlX} ${ctrlY} ${length} 0`}
        fill="none"
        stroke="var(--leaf-1)"
        strokeWidth={1.5}
        strokeLinecap="round"
        opacity={0.7}
      />
      {items}
    </g>
  );
}
