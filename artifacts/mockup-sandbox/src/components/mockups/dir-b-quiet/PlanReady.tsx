import React from 'react';

const T = {
  bg: '#0B0E12',
  surface: '#13171D',
  ink: '#E8ECEF',
  inkDim: '#7B848D',
  inkMute: '#4A5159',
  rule: '#1E242C',
  accent: '#FFC003',
  accentDim: 'rgba(255,192,3,0.18)',
  purple: '#9B72E8',
  purpleDim: 'rgba(155,114,232,0.18)',
  font: "'Inter', system-ui, sans-serif",
};

const W = 390, H = 844;

const week = [
  { d: 'Mon', name: 'Lower Body Power',    dur: '35 min', tag: 'Strength' },
  { d: 'Tue', name: 'Recovery Mobility',   dur: '20 min', tag: 'Restore'  },
  { d: 'Wed', name: 'Upper Push',          dur: '40 min', tag: 'Strength' },
  { d: 'Thu', name: 'Rest',                dur: '—',      tag: ''         },
  { d: 'Fri', name: 'Conditioning Tabata', dur: '24 min', tag: 'Engine'   },
  { d: 'Sat', name: 'Full Body Flow',      dur: '45 min', tag: 'Mixed'    },
  { d: 'Sun', name: 'Rest',                dur: '—',      tag: ''         },
];

export default function PlanReady() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 24px 32px', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ fontSize: 11, color: T.purple, letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>YOUR PLAN · COACH L</div>
      <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.5, marginBottom: 6 }}>Built for strength.</div>
      <div style={{ fontSize: 13, color: T.inkDim, marginBottom: 28, lineHeight: '20px' }}>
        4 sessions a week, shaped around your readiness. Everything adapts as you train.
      </div>

      {/* metric chips */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[['4', 'sessions / wk'], ['35m', 'avg duration'], ['12wk', 'macrocycle']].map(([n,l], i) => (
          <div key={i} style={{ flex: 1, background: T.surface, padding: '14px 12px', borderRadius: 12 }}>
            <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.3, color: i === 0 ? T.accent : T.ink }}>{n}</div>
            <div style={{ fontSize: 11, color: T.inkDim, marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 1, fontWeight: 500, marginBottom: 12 }}>WEEK 1</div>
      <div style={{ background: T.surface, borderRadius: 14, overflow: 'hidden', marginBottom: 20 }}>
        {week.map((w, i) => {
          const rest = w.tag === '';
          const isRestore = w.tag === 'Restore';
          return (
            <div key={w.d} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 16px',
              borderTop: i === 0 ? 'none' : `1px solid ${T.rule}`,
              opacity: rest ? 0.4 : 1,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ fontSize: 11, color: T.inkDim, width: 28, fontWeight: 500, letterSpacing: 0.3 }}>{w.d}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{w.name}</div>
                  {!rest && (
                    <div style={{ fontSize: 11, marginTop: 2, color: isRestore ? T.purple : T.inkDim }}>
                      {w.tag} · {w.dur}
                    </div>
                  )}
                </div>
              </div>
              {!rest && <div style={{ fontSize: 11, color: T.inkMute }}>›</div>}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button style={{
          width: '100%', background: T.accent, color: T.bg, border: 'none',
          padding: '15px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>Enter the arena</button>
        <button style={{
          width: '100%', background: 'transparent', color: T.inkDim, border: 'none',
          padding: '8px 0', fontSize: 12, fontWeight: 500, cursor: 'pointer',
          fontFamily: T.font,
        }}>Adjust the plan</button>
      </div>
    </div>
  );
}
