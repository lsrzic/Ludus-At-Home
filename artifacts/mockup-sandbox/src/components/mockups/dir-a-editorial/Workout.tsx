import React from 'react';

const T = {
  bone: '#F4EFE6',
  paper: '#EBE5DA',
  ink: '#15110C',
  inkDim: '#5C544A',
  rule: '#1F1B16',
  ruleDim: 'rgba(31,27,22,0.18)',
  crimson: '#B5261D',
  serif: "'Cormorant Garamond', 'Times New Roman', serif",
  sans: "'Inter', system-ui, sans-serif",
};

const W = 390;
const H = 844;

export default function Workout() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bone, color: T.ink,
      fontFamily: T.sans, position: 'relative', overflow: 'hidden',
      padding: '64px 24px 32px', display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <span style={{ fontSize: 11, letterSpacing: 2, color: T.inkDim }}>← EXIT</span>
        <span style={{ fontFamily: T.serif, fontSize: 18, letterSpacing: -0.3 }}>Lower Body Power</span>
        <span style={{ fontSize: 11, letterSpacing: 2, color: T.inkDim }}>03 / 08</span>
      </div>

      {/* Phase + timer */}
      <div style={{ borderTop: `1px solid ${T.rule}`, borderBottom: `1px solid ${T.rule}`, padding: '24px 0 28px', marginBottom: 28 }}>
        <div style={{ fontSize: 10, letterSpacing: 4, color: T.crimson, marginBottom: 6, textAlign: 'center' }}>WORK</div>
        <div style={{
          fontFamily: T.serif, fontSize: 140, lineHeight: '120px',
          fontWeight: 400, letterSpacing: -6, textAlign: 'center', fontVariantNumeric: 'tabular-nums',
        }}>
          0:42
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 14 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{
              width: 28, height: 2,
              background: i < 3 ? T.ink : i === 3 ? T.crimson : T.ruleDim,
            }} />
          ))}
        </div>
      </div>

      {/* Move */}
      <div style={{ fontSize: 10, letterSpacing: 3, color: T.inkDim, marginBottom: 8 }}>NOW · MOVEMENT 02 OF 04</div>
      <div style={{ fontFamily: T.serif, fontSize: 44, lineHeight: '42px', fontWeight: 500, letterSpacing: -1.2, marginBottom: 6 }}>
        Goblet
      </div>
      <div style={{ fontFamily: T.serif, fontSize: 44, lineHeight: '42px', fontStyle: 'italic', fontWeight: 400, letterSpacing: -1.2, marginBottom: 18 }}>
        Squat.
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 22, paddingBottom: 18, borderBottom: `1px solid ${T.ruleDim}` }}>
        <div>
          <div style={{ fontSize: 9, letterSpacing: 2, color: T.inkDim, marginBottom: 4 }}>REPS</div>
          <div style={{ fontFamily: T.serif, fontSize: 32, lineHeight: '30px', fontWeight: 500 }}>12</div>
        </div>
        <div style={{ width: 1, background: T.ruleDim }} />
        <div>
          <div style={{ fontSize: 9, letterSpacing: 2, color: T.inkDim, marginBottom: 4 }}>LOAD</div>
          <div style={{ fontFamily: T.serif, fontSize: 32, lineHeight: '30px', fontWeight: 500 }}>20<span style={{ fontSize: 16, color: T.inkDim }}>kg</span></div>
        </div>
        <div style={{ width: 1, background: T.ruleDim }} />
        <div>
          <div style={{ fontSize: 9, letterSpacing: 2, color: T.inkDim, marginBottom: 4 }}>TEMPO</div>
          <div style={{ fontFamily: T.serif, fontSize: 32, lineHeight: '30px', fontWeight: 500 }}>3·1·2</div>
        </div>
      </div>

      {/* Up next */}
      <div style={{ fontSize: 10, letterSpacing: 3, color: T.inkDim, marginBottom: 6 }}>UP NEXT</div>
      <div style={{ fontFamily: T.serif, fontSize: 20, fontWeight: 500, marginBottom: 24 }}>
        Romanian Deadlift <span style={{ color: T.inkDim, fontStyle: 'italic' }}>· 10 reps</span>
      </div>

      <div style={{ marginTop: 'auto' }}>
        {/* Swap / skip */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
          <button style={{
            flex: 1, background: 'transparent', border: `1px solid ${T.rule}`, color: T.ink,
            padding: '12px 0', fontSize: 10, letterSpacing: 3, fontWeight: 600, cursor: 'pointer',
          }}>SWAP MOVE</button>
          <button style={{
            flex: 1, background: 'transparent', border: `1px solid ${T.rule}`, color: T.ink,
            padding: '12px 0', fontSize: 10, letterSpacing: 3, fontWeight: 600, cursor: 'pointer',
          }}>SKIP</button>
        </div>
        <button style={{
          width: '100%', background: T.crimson, color: T.bone, border: 'none',
          padding: '20px 0', fontSize: 12, letterSpacing: 3, fontWeight: 700,
          fontFamily: T.sans, cursor: 'pointer',
        }}>
          DONE — NEXT MOVE →
        </button>
      </div>
    </div>
  );
}
