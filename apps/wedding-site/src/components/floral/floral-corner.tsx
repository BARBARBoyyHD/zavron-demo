import { Bloom, Blossom, Bud } from "./bloom";
import { LeafSprig } from "./foliage";

type CornerPosition = "tl" | "tr" | "bl" | "br";

type FloralCornerProps = {
  corner?: CornerPosition;
  className?: string;
};

type Berry = { x: number; y: number; r: number; pale?: boolean };

const BERRIES: readonly Berry[] = [
  { x: 206, y: 126, r: 3.2 },
  { x: 222, y: 76, r: 2.6, pale: true },
  { x: 124, y: 208, r: 3 },
  { x: 268, y: 58, r: 2.6, pale: true },
  { x: 238, y: 170, r: 2.8 },
];

/** Bouquet radiating out of the top-left corner of a 340×340 box. */
function CornerBouquet() {
  return (
    <g>
      <LeafSprig x={10} y={10} length={252} angle={14} curve={26} leaves={9} tone="deep" />
      <LeafSprig x={10} y={10} length={214} angle={36} curve={20} leaves={8} tone="pale" />
      <LeafSprig x={8} y={22} length={178} angle={58} curve={14} leaves={7} tone="deep" />
      <LeafSprig x={22} y={8} length={160} angle={4} curve={14} leaves={6} tone="pale" />
      <LeafSprig x={16} y={110} length={176} angle={78} curve={-18} leaves={7} tone="pale" />

      <Bloom cx={92} cy={92} r={64} kind="rose" seed={3} rotate={14} />
      <Bloom cx={180} cy={64} r={44} kind="peony" seed={5} rotate={-18} />
      <Bloom cx={62} cy={184} r={48} kind="peony" seed={7} rotate={28} />
      <Bloom cx={148} cy={148} r={34} kind="rose" seed={11} rotate={-6} />

      <Blossom cx={232} cy={104} r={17} rotate={10} />
      <Blossom cx={112} cy={240} r={15} rotate={30} />
      <Blossom cx={246} cy={44} r={13} rotate={0} />
      <Blossom cx={188} cy={196} r={13} rotate={20} />

      <Bud cx={262} cy={140} r={13} rotate={50} />
      <Bud cx={52} cy={262} r={13} rotate={120} />
      <Bud cx={172} cy={254} r={12} rotate={70} />
      <Bud cx={282} cy={84} r={12} rotate={30} />

      {BERRIES.map((berry) => (
        <circle
          key={`${berry.x}-${berry.y}`}
          cx={berry.x}
          cy={berry.y}
          r={berry.r}
          fill={berry.pale ? "var(--floral-3)" : "var(--floral-2)"}
        />
      ))}
    </g>
  );
}

export function FloralCorner({ corner = "tl", className }: FloralCornerProps) {
  const flipX = corner === "tr" || corner === "br";
  const flipY = corner === "bl" || corner === "br";
  const transforms = [
    flipX ? "translate(340 0) scale(-1 1)" : "",
    flipY ? "translate(0 340) scale(1 -1)" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <svg viewBox="0 0 340 340" className={className} aria-hidden="true" focusable="false">
      <g transform={transforms || undefined}>
        <CornerBouquet />
      </g>
    </svg>
  );
}
