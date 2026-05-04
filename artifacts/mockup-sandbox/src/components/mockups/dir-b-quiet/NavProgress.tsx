import React from 'react';
import BottomNavBar from './_BottomNavBar';

const T = {
  bg: '#0B0E12',
  surface: '#13171D',
  ink: '#E8ECEF',
  inkDim: '#7B848D',
  rule: '#1E242C',
  accent: '#FFC003',
  purple: '#9B72E8',
  font: "'Inter', system-ui, sans-serif",
};

const W = 390, H = 844;

const heat = Array.from({ length: 30 }, (_, i) => {
  const seed = (i * 73) % 100;
  if (i % 7 === 3 || i % 7 === 6) return 0;
  if (seed > 75) return 3;
  if (seed > 45) return 2;
  if (seed > 20) return 1;
  return 0;
});

function HeatCell({ v }: { v: number }) {
  const fill = v === 0 ? T.rule
    : v === 1 ? 'rgba(255,192,3,0.22)'
    : v === 2 ? 'rgba(255,192,3,0.55)'
    : T.accent;
  return <div style={{ width: 14, height: 14, borderRadius: 3, background: fill }} />;
}

export default function NavProgress() {
  return (
    <div style={{
      width: W, height: H, background: T.bg, color: T.ink,
      fontFamily: T.font, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ flex: 1, padding: '60px 24px 16px', overflowY: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Progress</span>
          <span style={{ fontSize: 11, color: T.inkDim }}>30 days</span>
        </div>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 1, fontWeight: 500, marginBottom: 6 }}>STREAK</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <div style={{ fontSize: 48, fontWeight: 600, letterSpacing: -1.5, lineHeight: '48px', color: T.accent }}>12</div>
            <div style={{ fontSize: 13, color: T.inkDim }}>days</div>
          </div>
          <div style={{ fontSize: 12, color: T.accent, marginTop: 4, fontWeight: 500 }}>+3 vs last cycle</div>
        </div>

        <div style={{ background: T.surface, borderRadius: 14, padding: 16, marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 11, color: T.inkDim, letterSpacing: 1, fontWeight: 500 }}>30-DAY ACTIVITY</span>
            <span style={{ fontSize: 11, color: T.inkDim }}>22 sessions</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 5 }}>
            {heat.map((v, i) => <HeatCell key={i} v={v} />)}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          {[['18.4t', 'total volume', '+12%'], ['142', 'PRs / cycle', '+3'], ['38m', 'avg session', '-2m']].map(([n, l, d], i) => (
            <div key={i} style={{ flex: 1, background: T.surface, borderRadius: 12, padding: '12px 10px' }}>
              <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: -0.3 }}>{n}</div>
              <div style={{ fontSize: 10, color: T.inkDim, marginTop: 2 }}>{l}</div>
              <div style={{ fontSize: 10, color: T.accent, marginTop: 5, fontWeight: 500 }}>{d}</div>
            </div>
          ))}
        </div>

        <div style={{
          background: T.surface, borderRadius: 14, padding: '14px 16px', marginBottom: 14,
          borderLeft: `2px solid ${T.purple}`,
        }}>
          <div style={{ fontSize: 11, color: T.purple, letterSpacing: 1, fontWeight: 500, marginBottom: 6 }}>COACH L</div>
          <div style={{ fontSize: 13, color: T.ink, lineHeight: '20px' }}>
            Cleanest cycle yet. Volume's up — let's hold this pattern.
          </div>
        </div>

        <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>TODAY'S FOCUS</div>
        <div style={{ background: T.surface, borderRadius: 12, overflow: 'hidden' }}>
          {[['Primary', 'Strength · lower body'], ['Also', 'Mobility flow · 8 min'], ['Avoid', 'Heavy hinge load']].map(([k, v], i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '12px 16px',
              borderTop: i === 0 ? 'none' : `1px solid ${T.rule}`,
            }}>
              <div style={{ fontSize: 11, color: T.inkDim, fontWeight: 500 }}>{k}</div>
              <div style={{ fontSize: 12, fontWeight: 500 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ flexShrink: 0 }}>
        <BottomNavBar activeTab="progress" />
      </div>
    </div>
  );
}
