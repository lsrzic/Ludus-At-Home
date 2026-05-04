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

function Arc({ progress, size = 280, stroke = 4 }: { progress: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ display: 'block' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={T.rule} strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke={T.accent} strokeWidth={stroke}
        strokeDasharray={`${(progress) * c} ${c}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`} />
    </svg>
  );
}

export default function Workout() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 24px 32px', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <span style={{ fontSize: 12, color: T.inkDim }}>Exit</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Lower Body Power</span>
        <span style={{ fontSize: 12, color: T.inkDim }}>3 / 8</span>
      </div>

      {/* Arc + timer */}
      <div style={{ position: 'relative', width: 280, height: 280, margin: '8px auto 28px' }}>
        <Arc progress={0.62} />
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ fontSize: 11, color: T.purple, letterSpacing: 1.2, fontWeight: 600, marginBottom: 4 }}>WORK</div>
          <div style={{ fontSize: 76, fontWeight: 600, letterSpacing: -3, lineHeight: '76px', fontVariantNumeric: 'tabular-nums' }}>
            0:42
          </div>
          <div style={{ fontSize: 12, color: T.inkDim, marginTop: 4 }}>Round 3 · move 2 of 4</div>
        </div>
      </div>

      {/* Move name */}
      <div style={{
        background: T.surface, borderRadius: 16, padding: 20, marginBottom: 16,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: T.inkDim, marginBottom: 4 }}>Now</div>
            <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.5 }}>Goblet squat</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.5 }}>12 <span style={{ fontSize: 13, color: T.inkDim, fontWeight: 500 }}>reps</span></div>
            <div style={{ fontSize: 11, color: T.inkDim, marginTop: 2 }}>20 kg · tempo 3-1-2</div>
          </div>
        </div>
        <div style={{ height: 1, background: T.rule, marginBottom: 14 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 11, color: T.inkDim, marginBottom: 2 }}>Up next</div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>Romanian Deadlift · 10</div>
          </div>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            {[0,1,2,3].map(i => (
              <div key={i} style={{
                width: 8, height: 8, borderRadius: 8,
                background: i < 2 ? T.accent : i === 2 ? T.ink : T.rule,
              }} />
            ))}
          </div>
        </div>
      </div>

      {/* Swap / skip */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <button style={{
          flex: 1, background: T.surface, color: T.ink, border: 'none',
          padding: '13px 0', fontSize: 12, fontWeight: 500, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>Swap move</button>
        <button style={{
          flex: 1, background: T.surface, color: T.inkDim, border: 'none',
          padding: '13px 0', fontSize: 12, fontWeight: 500, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>Skip</button>
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
        <button style={{
          width: 60, background: T.surface, color: T.ink, border: 'none',
          padding: '17px 0', fontSize: 13, fontWeight: 500, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>II</button>
        <button style={{
          flex: 1, background: T.accent, color: T.bg, border: 'none',
          padding: '17px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>
          Done — next move
        </button>
      </div>
    </div>
  );
}
