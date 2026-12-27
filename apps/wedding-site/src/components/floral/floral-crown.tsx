import { Bloom, Blossom, Bud } from "./bloom";
import { LeafSprig } from "./foliage";

type FloralCrownProps = {
  className?: string;
};

const BERRIES = [
  { x: 60, y: 96, r: 2.8 },
  { x: 356, y: 94, r: 2.8 },
  { x: 186, y: 22, r: 2.4 },
  { x: 244, y: 24, r: 2.4 },
  { x: 122, y: 60, r: 2.4 },
  { x: 300, y: 58, r: 2.4 },
];

/** Asymmetric flower cluster that sits on top of an arch, 420×160 box. */
export function FloralCrown({ className }: FloralCrownProps) {
  return (
    <svg viewBox="0 0 420 160" className={className} aria-hidden="true" focusable="false">
      <g>
        <g transform="translate(210 96)">
          <LeafSprig x={-16} y={0} length={156} angle={196} curve={16} leaves={8} tone="deep" />
          <LeafSprig x={-22} y={8} length={122} angle={168} curve={10} leaves={7} tone="pale" />
          <g transform="scale(-1 1)">
            <LeafSprig x={-16} y={0} length={156} angle={196} curve={16} leaves={8} tone="deep" />
            <LeafSprig x={-22} y={8} length={122} angle={168} curve={10} leaves={7} tone="pale" />
          </g>
        </g>

        <Bloom cx={140} cy={88} r={33} kind="peony" seed={8} rotate={18} />
        <Bloom cx={252} cy={86} r={36} kind="peony" seed={6} rotate={-20} />
        <Bloom cx={96} cy={102} r={22} kind="rose" seed={10} rotate={-10} />
        <Bloom cx={314} cy={100} r={24} kind="rose" seed={12} rotate={16} />
        <Bloom cx={196} cy={78} r={46} kind="rose" seed={4} rotate={8} />

        <Blossom cx={62} cy={116} r={13} />
        <Blossom cx={352} cy={114} r={13} rotate={24} />
        <Blossom cx={170} cy={36} r={11} rotate={10} />
        <Blossom cx={272} cy={40} r={11} rotate={36} />
        <Blossom cx={222} cy={34} r={12} rotate={18} />

        <Bud cx={196} cy={22} r={11} rotate={-16} />
        <Bud cx={238} cy={26} r={10} rotate={18} />
        <Bud cx={44} cy={124} r={11} rotate={-60} />
        <Bud cx={372} cy={122} r={11} rotate={60} />

        {BERRIES.map((berry) => (
          <circle key={`${berry.x}-${berry.y}`} cx={berry.x} cy={berry.y} r={berry.r} fill="var(--floral-2)" />
        ))}
      </g>
    </svg>
  );
}
