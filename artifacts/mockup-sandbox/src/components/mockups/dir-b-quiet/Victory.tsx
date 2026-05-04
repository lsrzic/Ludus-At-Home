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

function Ring({ value, size = 156, stroke = 6 }: { value: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ display: 'block' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={T.rule} strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke={T.accent} strokeWidth={stroke}
        strokeDasharray={`${(value/100) * c} ${c}`} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`} />
    </svg>
  );
}

export default function Victory() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 24px 32px', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ fontSize: 11, color: T.accent, letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>SESSION COMPLETE</div>
      <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: -0.5, marginBottom: 4 }}>Lower Body Power</div>
      <div style={{ fontSize: 13, color: T.inkDim, marginBottom: 24 }}>Wed, May 3 · 36:42</div>

      {/* hero ring */}
      <div style={{
        background: T.surface, borderRadius: 16, padding: '24px 20px', marginBottom: 14,
        display: 'flex', alignItems: 'center', gap: 20,
      }}>
        <div style={{ position: 'relative', width: 156, height: 156 }}>
          <Ring value={92} />
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: -1, lineHeight: '38px', color: T.accent }}>92</div>
            <div style={{ fontSize: 10, color: T.inkDim, letterSpacing: 0.5 }}>effort</div>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: T.accent, marginBottom: 4, fontWeight: 600 }}>Strong</div>
          <div style={{ fontSize: 12, color: T.ink, lineHeight: '17px' }}>
            You held intensity through round 7 and pushed past your last RDL volume. Recovery tonight.
          </div>
        </div>
      </div>

      {/* stats grid */}
      <div style={{ display: 'flex', background: T.surface, borderRadius: 14, marginBottom: 16, overflow: 'hidden' }}>
        {[['8','rounds'],['142','reps'],['1.8t','volume'],['+3','PRs']].map(([n,l],i)=>(
          <div key={i} style={{
            flex: 1, padding: '14px 0', textAlign: 'center',
            borderLeft: i === 0 ? 'none' : `1px solid ${T.rule}`,
          }}>
            <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.3 }}>{n}</div>
            <div style={{ fontSize: 10, color: T.inkDim, marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* coach debrief — purple accent */}
      <div style={{
        background: T.surface, borderRadius: 14, padding: '16px 18px', marginBottom: 18,
        borderLeft: `2px solid ${T.purple}`,
      }}>
        <div style={{ fontSize: 11, color: T.purple, letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>COACH L</div>
        <div style={{ fontSize: 13, color: T.ink, lineHeight: '20px', marginBottom: 14 }}>
          Clean session. Your tempo held on the goblet squats and the RDL bar speed stayed honest.
          Next time we'll add load on the hinge.
        </div>
        <div style={{ fontSize: 12, color: T.purple, fontWeight: 500 }}>Talk to Coach L  →</div>
      </div>

      <div style={{ marginTop: 'auto' }}>
        <button style={{
          width: '100%', background: T.accent, color: T.bg, border: 'none',
          padding: '15px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>Done</button>
      </div>
    </div>
  );
}
