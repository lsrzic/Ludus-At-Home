import React from 'react';

const T = {
  bg: '#000000',
  ink: '#FFFFFF',
  inkDim: '#8A8A8A',
  inkMute: '#3A3A3A',
  rule: '#FFFFFF',
  ruleDim: '#1F1F1F',
  neon: '#C6FF00',
  cond: "'Barlow Condensed', 'Oswald', 'Arial Narrow', sans-serif",
  mono: "'IBM Plex Mono', 'Menlo', monospace",
};

const W = 390, H = 844;

export default function Profile() {
  const settings = [
    ['EDIT PROFILE', 'GOALS · GEAR · SCHEDULE'],
    ['EXERCISE CATALOG', '142 MOVES'],
    ['MY SAVED SETS', '08'],
    ['COACH SETS', 'BROWSE LIBRARY'],
    ['NOTIFICATIONS', 'ON · 06:30'],
    ['SIGN OUT', ''],
  ];

  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.mono, padding: 0, overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '52px 20px 14px', borderBottom: `1px solid ${T.rule}`,
      }}>
        <span style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 22, letterSpacing: 4 }}>PROFILE</span>
        <span style={{ fontSize: 10, letterSpacing: 2 }}>EDIT</span>
      </div>

      {/* Member */}
      <div style={{ padding: '20px 20px 24px', borderBottom: `1px solid ${T.rule}`, display: 'flex', gap: 16 }}>
        <div style={{
          width: 72, height: 72, background: T.neon, color: T.bg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: T.cond, fontWeight: 700, fontSize: 48, lineHeight: '48px',
        }}>A</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, letterSpacing: 2, color: T.inkDim }}>// MBR 02145</div>
          <div style={{
            fontFamily: T.cond, fontWeight: 700, fontSize: 32, lineHeight: '30px',
            letterSpacing: 2, marginTop: 2,
          }}>
            ATHLETE<br/>SOLIS
          </div>
        </div>
      </div>

      {/* Stats — oversized condensed */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${T.rule}` }}>
        {[['047','SESSIONS'], ['012','STREAK'], ['18.4','TONS']].map(([n, l], i) => (
          <div key={i} style={{
            flex: 1, padding: '16px 12px',
            borderLeft: i ? `1px solid ${T.rule}` : 'none',
          }}>
            <div style={{
              fontFamily: T.cond, fontWeight: 700, fontSize: 56, lineHeight: '50px',
              letterSpacing: -1, fontVariantNumeric: 'tabular-nums',
            }}>{n}</div>
            <div style={{ fontSize: 9, letterSpacing: 2, color: T.inkDim, marginTop: 6 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Plan */}
      <div style={{
        padding: '14px 20px', background: T.neon, color: T.bg,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: `1px solid ${T.rule}`,
      }}>
        <div>
          <div style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 22, letterSpacing: 3 }}>PRO · ACTIVE</div>
          <div style={{ fontSize: 10, letterSpacing: 1.5, marginTop: 2 }}>RENEWS 04.12 · $14/MO</div>
        </div>
        <span style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 24 }}>→</span>
      </div>

      {/* Settings */}
      <div>
        {settings.map(([title, sub], i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '14px 20px',
            borderBottom: `1px solid ${T.ruleDim}`,
          }}>
            <div>
              <div style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 18, letterSpacing: 2 }}>{title}</div>
              {sub && <div style={{ fontSize: 9, letterSpacing: 1.5, color: T.inkDim, marginTop: 2 }}>{sub}</div>}
            </div>
            <span style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 18, color: T.inkDim }}>→</span>
          </div>
        ))}
      </div>
    </div>
  );
}
