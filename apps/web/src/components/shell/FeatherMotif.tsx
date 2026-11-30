import { useId, useMemo } from 'react';

/** Original ember-feather motif, generated geometry: a spine with curved barbs that thin toward the tip. */
export function FeatherMotif({ className }: { className?: string }) {
  const gid = useId();
  const { barbs, spine, embers } = useMemo(() => {
    const P0 = [180, 468], P1 = [166, 340], P2 = [222, 200], P3 = [204, 28];
    const pt = (t: number) => {
      const u = 1 - t;
      const x = u * u * u * P0[0]! + 3 * u * u * t * P1[0]! + 3 * u * t * t * P2[0]! + t * t * t * P3[0]!;
      const y = u * u * u * P0[1]! + 3 * u * u * t * P1[1]! + 3 * u * t * t * P2[1]! + t * t * t * P3[1]!;
      return [x, y] as const;
    };
    const N = 22;
    const list: { d: string; o: number; w: number }[] = [];
    for (let i = 1; i < N; i++) {
      const t = i / N;
      const [x, y] = pt(0.12 + t * 0.86);
      const len = 150 * Math.pow(Math.sin(Math.PI * (0.06 + 0.86 * t)), 0.85) * (1 - 0.1 * t);
      for (const side of [-1, 1]) {
        const ex = x + side * len;
        const ey = y - len * 0.62;
        const cx = x + side * len * 0.55;
        const cy = y - len * 0.02;
        list.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, o: 0.28 + 0.55 * t, w: 1.4 + (1 - t) * 0.8 });
      }
    }
    const s = `M${P0[0]} ${P0[1]} C${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]} ${P3[0]} ${P3[1]}`;
    const e = [
      { x: 84, y: 150, r: 2.4, d: 0 }, { x: 292, y: 120, r: 1.8, d: 1.2 }, { x: 250, y: 60, r: 2.2, d: 2.1 },
      { x: 120, y: 70, r: 1.6, d: 0.7 }, { x: 310, y: 230, r: 1.6, d: 1.8 }, { x: 60, y: 260, r: 1.8, d: 2.6 },
    ];
    return { barbs: list, spine: s, embers: e };
  }, []);

  return (
    <svg className={['phx-feather', className].filter(Boolean).join(' ')} viewBox="0 0 360 480" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="180" y1="470" x2="200" y2="20">
          <stop offset="0" style={{ stopColor: 'var(--phx-crimson)' }} />
          <stop offset="1" style={{ stopColor: 'var(--phx-flare)' }} />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${gid})`} strokeLinecap="round">
        {barbs.map((b, i) => (
          <path key={i} d={b.d} strokeWidth={b.w} opacity={b.o} />
        ))}
        <path d={spine} strokeWidth={3} />
      </g>
      {embers.map((e, i) => (
        <circle key={i} className="phx-feather__ember" cx={e.x} cy={e.y} r={e.r} style={{ animationDelay: `${e.d}s`, fill: 'var(--phx-ember)' }} />
      ))}
    </svg>
  );
}
