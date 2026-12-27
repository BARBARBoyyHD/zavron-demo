/**
 * Shared SVG paint servers + filters for the floral kit. Rendered once inside
 * the themed wrapper — every floral SVG on the page references these ids, and
 * colours resolve from the `--floral-*` / `--leaf-*` CSS variables, so the
 * whole illustration recolours with `data-inv-theme`.
 */
export function FloralDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="fx-bloom-outer" x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor="var(--floral-2)" />
          <stop offset="0.55" stopColor="var(--floral-3)" />
          <stop offset="1" stopColor="var(--floral-4)" />
        </linearGradient>
        <linearGradient id="fx-bloom-mid" x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor="var(--floral-1)" />
          <stop offset="0.55" stopColor="var(--floral-2)" />
          <stop offset="1" stopColor="var(--floral-3)" />
        </linearGradient>
        <linearGradient id="fx-bloom-inner" x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor="color-mix(in srgb, var(--floral-1) 82%, #000)" />
          <stop offset="1" stopColor="var(--floral-2)" />
        </linearGradient>
        <linearGradient id="fx-bud" x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor="var(--floral-1)" />
          <stop offset="1" stopColor="var(--floral-3)" />
        </linearGradient>
        <linearGradient id="fx-leaf" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--leaf-1)" />
          <stop offset="1" stopColor="var(--leaf-2)" />
        </linearGradient>
        <linearGradient id="fx-leaf-pale" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--leaf-2)" />
          <stop offset="1" stopColor="var(--leaf-3)" />
        </linearGradient>

        <radialGradient id="fx-halo">
          <stop offset="0.35" stopColor="var(--floral-3)" stopOpacity="0.55" />
          <stop offset="0.72" stopColor="var(--floral-3)" stopOpacity="0.28" />
          <stop offset="1" stopColor="var(--floral-3)" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}
