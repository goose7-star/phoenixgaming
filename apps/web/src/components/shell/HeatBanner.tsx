import { useMemo } from 'react';
import { hashString, seeded } from '../../lib/hash';

/** Atmospheric banner derived deterministically from the username. Brand tokens only. */
export function HeatBanner({ seed, label }: { seed: string; label: string }) {
  const style = useMemo(() => {
    const rnd = seeded(hashString(seed.toLowerCase()));
    const pos = (min: number, max: number) => `${Math.round(min + rnd() * (max - min))}%`;
    return {
      ['--hx1' as string]: pos(5, 45), ['--hy1' as string]: pos(60, 120),
      ['--hx2' as string]: pos(50, 95), ['--hy2' as string]: pos(10, 90),
      ['--hx3' as string]: pos(30, 70), ['--hy3' as string]: pos(-20, 30),
      ['--hr1' as string]: `${Math.round(280 + rnd() * 260)}px`,
      ['--hr2' as string]: `${Math.round(200 + rnd() * 240)}px`,
      ['--hang' as string]: `${Math.round(100 + rnd() * 60)}deg`,
      ['--hgap' as string]: `${Math.round(14 + rnd() * 18)}px`,
    } as React.CSSProperties;
  }, [seed]);
  return <div className="phx-banner" style={style} role="img" aria-label={label} />;
}
