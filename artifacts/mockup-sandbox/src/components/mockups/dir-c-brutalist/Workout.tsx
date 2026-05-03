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

export default function Workout() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.mono, padding: 0, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '52px 20px 12px', borderBottom: `1px solid ${T.rule}`,
      }}>
        <span style={{ fontSize: 10, letterSpacing: 2 }}>← EXIT</span>
        <span style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 16, letterSpacing: 3 }}>LOWER BODY POWER</span>
        <span style={{ fontSize: 10, letterSpacing: 2 }}>R 03/08</span>
      </div>

      {/* Phase */}
      <div style={{
        background: T.neon, color: T.bg,
        padding: '10px 20px', display: 'flex', justifyContent: 'space-between',
        fontFamily: T.cond, fontWeight: 700, fontSize: 18, letterSpacing: 4,
      }}>
        <span>► WORK</span>
        <span>MOVE 02 / 04</span>
      </div>

      {/* TIMER — hero */}
      <div style={{ padding: '8px 20px 8px', borderBottom: `1px solid ${T.rule}` }}>
        <div style={{
          fontFamily: T.cond, fontWeight: 700, fontSize: 280, lineHeight: '240px',
          letterSpacing: -10, textAlign: 'center',
          fontVariantNumeric: 'tabular-nums', color: T.ink,
        }}>
          0:42
        </div>
        {/* Round bars */}
        <div style={{ display: 'flex', gap: 2, marginTop: 6 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{
              flex: 1, height: 4,
              background: i < 3 ? T.ink : i === 3 ? T.neon : T.inkMute,
            }} />
          ))}
        </div>
      </div>

      {/* Move */}
      <div style={{ padding: '14px 20px', borderBottom: `1px solid ${T.rule}` }}>
        <div style={{ fontSize: 10, letterSpacing: 2, color: T.inkDim, marginBottom: 4 }}>// NOW</div>
        <div style={{
          fontFamily: T.cond, fontWeight: 700, fontSize: 48, lineHeight: '44px',
          letterSpacing: 1, textTransform: 'uppercase',
        }}>
          GOBLET SQUAT
        </div>
        <div style={{
          display: 'flex', marginTop: 14, gap: 0,
        }}>
          {[['12','REPS'], ['20','KG'], ['3-1-2','TEMPO']].map(([n, l], i) => (
            <div key={i} style={{
              flex: 1, paddingRight: 12,
              borderLeft: i ? `1px solid ${T.ruleDim}` : 'none',
              paddingLeft: i ? 12 : 0,
            }}>
              <div style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 36, lineHeight: '34px' }}>{n}</div>
              <div style={{ fontSize: 9, letterSpacing: 2, color: T.inkDim, marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Up next */}
      <div style={{ padding: '12px 20px', borderBottom: `1px solid ${T.rule}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 10, letterSpacing: 2, color: T.inkDim }}>// UP NEXT</span>
          <span style={{ fontFamily: T.cond, fontWeight: 700, fontSize: 16, letterSpacing: 2 }}>RDL · 10 REPS</span>
        </div>
      </div>

      {/* Controls */}
      <div style={{ marginTop: 'auto' }}>
        <div style={{ display: 'flex', borderBottom: `1px solid ${T.rule}` }}>
          <button style={{
            flex: 1, background: T.bg, color: T.ink, border: 'none',
            borderRight: `1px solid ${T.rule}`,
            padding: '14px 0', fontFamily: T.cond, fontWeight: 700, fontSize: 16, letterSpacing: 3, cursor: 'pointer',
          }}>SWAP</button>
          <button style={{
            flex: 1, background: T.bg, color: T.inkDim, border: 'none',
            padding: '14px 0', fontFamily: T.cond, fontWeight: 700, fontSize: 16, letterSpacing: 3, cursor: 'pointer',
          }}>SKIP</button>
        </div>
        <button style={{
          width: '100%', background: T.neon, color: T.bg, border: 'none',
          padding: '22px 0', fontFamily: T.cond, fontWeight: 700,
          fontSize: 22, letterSpacing: 5, cursor: 'pointer',
        }}>
          ► DONE — NEXT MOVE
        </button>
      </div>
    </div>
  );
}
