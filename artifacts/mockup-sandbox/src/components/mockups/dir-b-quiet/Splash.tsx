import React from 'react';

const T = {
  bg: '#0B0E12',
  ink: '#E8ECEF',
  inkDim: '#7B848D',
  rule: '#1E242C',
  accent: '#FFC003',
  purple: '#9B72E8',
  font: "'Inter', system-ui, sans-serif",
};

const W = 390, H = 844;

export default function Splash() {
  const r = 62;
  const c = 2 * Math.PI * r;
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: 24, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ position: 'relative', width: 132, height: 132, marginBottom: 28 }}>
          <svg width={132} height={132}>
            {/* outer ring — purple */}
            <circle cx={66} cy={66} r={r} fill="none" stroke={T.rule} strokeWidth={1} />
            <circle cx={66} cy={66} r={r} fill="none" stroke={T.purple} strokeWidth={1}
              strokeDasharray={`${0.3 * c} ${c}`} strokeLinecap="round"
              transform="rotate(-90 66 66)" opacity={0.6} />
            {/* inner ring — yellow */}
            <circle cx={66} cy={66} r={42} fill="none" stroke={T.rule} strokeWidth={1} />
            <circle cx={66} cy={66} r={42} fill="none" stroke={T.accent} strokeWidth={2}
              strokeDasharray={`${0.18 * 2 * Math.PI * 42} ${2 * Math.PI * 42}`}
              strokeLinecap="round" transform="rotate(-90 66 66)" />
            <circle cx={66} cy={66} r={3} fill={T.accent} />
          </svg>
        </div>
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.5, marginBottom: 8 }}>Ludus</div>
        <div style={{ fontSize: 13, color: T.inkDim, letterSpacing: 0.3 }}>Train with intent.</div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 24 }}>
        <button style={{
          width: '100%', background: T.accent, color: T.bg, border: 'none',
          padding: '14px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>Get started</button>
        <button style={{
          width: '100%', background: 'transparent', color: T.inkDim, border: 'none',
          padding: '12px 0', fontSize: 13, fontWeight: 500, cursor: 'pointer',
          fontFamily: T.font,
        }}>I have an account</button>
      </div>
    </div>
  );
}
