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

export default function Home() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.mono, padding: 0, overflow: 'hidden',
    }}>
      {/* Header bar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '52px 20px 14px', borderBottom: `1px solid ${T.rule}`,
      }}>
        <span style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 22, letterSpacing: 4 }}>LUDUS</span>
        <span style={{ fontSize: 10, letterSpacing: 1 }}>WED 03.05 · 09:41</span>
      </div>

      {/* Greeting */}
      <div style={{ padding: '18px 20px 8px', borderBottom: `1px solid ${T.ruleDim}` }}>
        <div style={{ fontSize: 10, letterSpacing: 2, color: T.inkDim }}>// MEMBER 02145</div>
        <div style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 44, lineHeight: '40px', letterSpacing: 2, marginTop: 4 }}>
          ATHLETE
        </div>
      </div>

      {/* Readiness — oversized */}
      <div style={{ padding: '20px 20px 24px', borderBottom: `1px solid ${T.rule}`, position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 10, letterSpacing: 2, color: T.neon }}>► READINESS</span>
          <span style={{ fontSize: 10, letterSpacing: 2, color: T.inkDim }}>+8 vs YDA</span>
        </div>
        <div style={{
          fontFamily: T.cond, fontWeight: 700, fontSize: 220, lineHeight: '180px',
          letterSpacing: -8, color: T.ink, fontVariantNumeric: 'tabular-nums',
        }}>
          94
        </div>
        <div style={{
          position: 'absolute', right: 20, bottom: 24,
          fontFamily: T.cond, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: T.neon,
        }}>
          ELITE
        </div>
      </div>

      {/* Today block */}
      <div style={{ padding: 20, borderBottom: `1px solid ${T.rule}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 10, letterSpacing: 2 }}>// TODAY · NO. 047</span>
          <span style={{ fontSize: 10, letterSpacing: 2, color: T.inkDim }}>STR · 35 MIN · 8 RDS</span>
        </div>
        <div style={{
          fontFamily: T.cond, fontWeight: 700, fontSize: 56, lineHeight: '52px',
          letterSpacing: 1, marginBottom: 14, textTransform: 'uppercase',
        }}>
          LOWER BODY<br/>POWER
        </div>
        <div style={{
          background: T.neon, color: T.bg, padding: '16px 0',
          textAlign: 'center', fontFamily: T.cond, fontWeight: 700,
          fontSize: 18, letterSpacing: 4, cursor: 'pointer',
        }}>
          ► START SESSION
        </div>
      </div>

      {/* Stats strip */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${T.rule}` }}>
        {[['12','STREAK'], ['4/5','WEEK'], ['18.4t','VOL']].map(([n, l], i) => (
          <div key={i} style={{
            flex: 1, padding: '14px 12px',
            borderLeft: i ? `1px solid ${T.rule}` : 'none',
          }}>
            <div style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 38, lineHeight: '34px', letterSpacing: 0 }}>{n}</div>
            <div style={{ fontSize: 9, letterSpacing: 2, color: T.inkDim, marginTop: 4 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Week */}
      <div style={{ padding: '14px 20px' }}>
        <div style={{ fontSize: 10, letterSpacing: 2, color: T.inkDim, marginBottom: 8 }}>// WEEK 19</div>
        <div style={{ display: 'flex' }}>
          {['M','T','W','T','F','S','S'].map((d, i) => {
            const today = i === 2;
            const done = i < 2;
            return (
              <div key={i} style={{
                flex: 1, textAlign: 'center', padding: '10px 0',
                borderLeft: i ? `1px solid ${T.ruleDim}` : 'none',
                background: today ? T.neon : 'transparent',
                color: today ? T.bg : T.ink,
              }}>
                <div style={{ fontSize: 9, letterSpacing: 2, color: today ? T.bg : T.inkDim }}>{d}</div>
                <div style={{
                  fontFamily: T.cond, fontWeight: 700, fontSize: 22, lineHeight: '22px',
                  color: today ? T.bg : done ? T.ink : T.inkMute,
                }}>
                  {done ? '✕' : today ? '●' : '·'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
