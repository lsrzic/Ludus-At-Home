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

const goals = [
  { k: 'strength', l: 'Build strength' },
  { k: 'lean',     l: 'Get lean' },
  { k: 'endure',   l: 'Build endurance' },
  { k: 'mobility', l: 'Move better' },
  { k: 'general',  l: 'Stay sharp' },
];

const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const selectedDays = ['Mon','Wed','Fri','Sat'];
const selectedGoal = 'strength';

export default function Onboarding() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 24px 32px', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* progress */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 28 }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{
            flex: 1, height: 2, borderRadius: 2,
            background: i === 1 ? T.purple : i < 1 ? T.accent : T.rule,
          }} />
        ))}
      </div>

      <div style={{ fontSize: 11, color: T.purple, letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>STEP 2 OF 4</div>
      <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.5, marginBottom: 6 }}>What's the goal?</div>
      <div style={{ fontSize: 13, color: T.inkDim, marginBottom: 28, lineHeight: '20px' }}>
        Pick one. We'll shape every session around it. You can change this later.
      </div>

      {/* Goal options as hairline rows */}
      <div style={{ background: T.surface, borderRadius: 14, marginBottom: 28, overflow: 'hidden' }}>
        {goals.map((g, i) => {
          const sel = g.k === selectedGoal;
          return (
            <div key={g.k} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '16px 18px',
              borderTop: i === 0 ? 'none' : `1px solid ${T.rule}`,
            }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{g.l}</div>
              <div style={{
                width: 18, height: 18, borderRadius: 9,
                border: `1.5px solid ${sel ? T.accent : T.inkMute}`,
                background: sel ? T.accent : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {sel && <div style={{ width: 6, height: 6, borderRadius: 3, background: T.bg }} />}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 1, fontWeight: 500, marginBottom: 12 }}>WEEKLY CADENCE</div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
        {days.map(d => {
          const sel = selectedDays.includes(d);
          return (
            <div key={d} style={{
              flex: 1, padding: '12px 0', textAlign: 'center',
              background: sel ? T.accentDim : T.surface,
              border: sel ? `1px solid ${T.accent}` : `1px solid transparent`,
              borderRadius: 10,
              fontSize: 11, fontWeight: 600,
              color: sel ? T.accent : T.inkDim,
              letterSpacing: 0.3,
            }}>{d.slice(0,1)}</div>
          );
        })}
      </div>
      <div style={{ fontSize: 11, color: T.inkDim, marginBottom: 20 }}>4 sessions a week · we'll keep you honest.</div>

      <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
        <button style={{
          width: 60, background: T.surface, color: T.inkDim, border: 'none',
          padding: '15px 0', fontSize: 13, fontWeight: 500, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>Back</button>
        <button style={{
          flex: 1, background: T.accent, color: T.bg, border: 'none',
          padding: '15px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>Continue</button>
      </div>
    </div>
  );
}
