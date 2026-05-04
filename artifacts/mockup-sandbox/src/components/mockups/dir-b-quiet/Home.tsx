import React from 'react';
import BottomNavBar from './_BottomNavBar';

const T = {
  bg: '#0B0E12',
  surface: '#13171D',
  surface2: '#1A1F26',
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

function Ring({ value, size = 132, stroke = 8 }: { value: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (value / 100) * c;
  return (
    <svg width={size} height={size} style={{ display: 'block' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={T.rule} strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={T.accent} strokeWidth={stroke}
        strokeDasharray={`${dash} ${c}`} strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data), min = Math.min(...data);
  const w = 78, h = 22;
  const pts = data.map((v, i) =>
    `${(i / (data.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * h}`
  ).join(' ');
  return (
    <svg width={w} height={h}>
      <polyline points={pts} fill="none" stroke={T.accent} strokeWidth={1.4} />
    </svg>
  );
}

export default function Home() {
  return (
    <div style={{
      width: W, height: H, background: T.bg, color: T.ink,
      fontFamily: T.font, display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
    <div style={{ flex: 1, overflowY: 'auto', padding: '60px 24px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.3, color: T.accent }}>LUDUS</div>
        <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.3 }}>Wed, May 3</div>
      </div>

      <div style={{ fontSize: 13, color: T.inkDim, marginBottom: 4 }}>Good morning, Athlete</div>
      <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.5, marginBottom: 32 }}>
        You're primed today.
      </div>

      {/* Readiness ring */}
      <div style={{
        background: T.surface, padding: 24, borderRadius: 16, marginBottom: 16,
        display: 'flex', alignItems: 'center', gap: 20,
      }}>
        <div style={{ position: 'relative', width: 132, height: 132 }}>
          <Ring value={94} />
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ fontSize: 36, fontWeight: 600, letterSpacing: -1, lineHeight: '36px' }}>94</div>
            <div style={{ fontSize: 10, color: T.inkDim, letterSpacing: 0.5 }}>readiness</div>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: T.purple, marginBottom: 4, fontWeight: 500 }}>Elite · Coach L</div>
          <div style={{ fontSize: 13, color: T.ink, lineHeight: '18px', marginBottom: 12 }}>
            Recovery, sleep, and HRV all green. Training intensity unlocked.
          </div>
          <div style={{ fontSize: 11, color: T.inkDim, display: 'flex', gap: 6, alignItems: 'center' }}>
            <span>7-day</span>
            <Sparkline data={[62, 71, 68, 80, 76, 86, 94]} />
            <span style={{ color: T.accent }}>+8</span>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[['12','day streak'], ['4 / 5','week'], ['18.4t','volume']].map(([n, l], i) => (
          <div key={i} style={{
            flex: 1, background: T.surface, borderRadius: 14, padding: '14px 12px',
          }}>
            <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.3 }}>{n}</div>
            <div style={{ fontSize: 11, color: T.inkDim, marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Today */}
      <div style={{
        background: T.surface, borderRadius: 16, padding: 20, marginBottom: 16,
        border: `1px solid ${T.accentDim}`,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{ fontSize: 11, color: T.accent, fontWeight: 500 }}>Today · Strength</span>
          <span style={{ fontSize: 11, color: T.inkDim }}>35 min · 8 rounds</span>
        </div>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.5, marginBottom: 6 }}>
          Lower Body Power
        </div>
        <div style={{ fontSize: 12, color: T.inkDim, marginBottom: 18, lineHeight: '18px' }}>
          Posterior chain focus — built around your readiness and recent volume.
        </div>
        <button style={{
          width: '100%', background: T.accent, color: T.bg, border: 'none',
          padding: '13px 0', fontSize: 13, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>
          Start session
        </button>
      </div>

      {/* Week arc */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {['M','T','W','T','F','S','S'].map((d, i) => {
          const today = i === 2;
          const done = i < 2;
          const pct = done ? 100 : today ? 0 : 0;
          return (
            <div key={i} style={{ textAlign: 'center', width: 36 }}>
              <div style={{ position: 'relative', width: 36, height: 36, margin: '0 auto 6px' }}>
                <svg width={36} height={36}>
                  <circle cx={18} cy={18} r={15} fill="none" stroke={T.rule} strokeWidth={2} />
                  {done && (
                    <circle cx={18} cy={18} r={15} fill="none" stroke={T.accent} strokeWidth={2}
                      strokeDasharray={`${(pct / 100) * 2 * Math.PI * 15} 100`}
                      transform="rotate(-90 18 18)" strokeLinecap="round" />
                  )}
                  {today && <circle cx={18} cy={18} r={3} fill={T.accent} />}
                </svg>
              </div>
              <div style={{ fontSize: 10, color: today ? T.accent : T.inkDim, fontWeight: today ? 600 : 400 }}>{d}</div>
            </div>
          );
        })}
      </div>
    </div>
    <BottomNavBar activeTab="home" />
    </div>
  );
}
