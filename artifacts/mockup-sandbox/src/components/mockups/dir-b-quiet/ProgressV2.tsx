import React from 'react';
import BottomNavBar from './_BottomNavBar';

const T = {
  bg:        '#0B0E12',
  surface:   '#13171D',
  ink:       '#E8ECEF',
  inkDim:    '#7B848D',
  inkMute:   '#4A5159',
  rule:      '#1E242C',
  accent:    '#FFC003',
  accentDim: 'rgba(255,192,3,0.18)',
  purple:    '#9B72E8',
  purpleDim: 'rgba(155,114,232,0.18)',
  green:     '#5AAA7A',
  greenDim:  'rgba(90,170,122,0.15)',
  font:      "'Inter', system-ui, sans-serif",
};

const W = 390, H = 844;

const WEEKS = [
  { label: 'W1', sessions: 2 },
  { label: 'W2', sessions: 3 },
  { label: 'W3', sessions: 4 },
  { label: 'W4', sessions: 3 },
  { label: 'W5', sessions: 5 },
  { label: 'W6', sessions: 4 },
  { label: 'W7', sessions: 5, current: true },
];
const MAX_SESSIONS = 5;

const STATS = [
  { value: '22',       unit: '',    label: 'Sessions',     delta: '+4',   up: true  },
  { value: '38',       unit: 'min', label: 'Avg session',  delta: '−2m',  up: false },
  { value: '4,200',    unit: 'kg',  label: 'Volume lifted', delta: '+12%', up: true  },
  { value: '9',        unit: '',    label: 'New PRs',      delta: '+3',   up: true  },
];

const ZONES = [
  { label: 'Blue',   pct: 12, color: '#3B82F6', min: '60–69%', meps: 156 },
  { label: 'Green',  pct: 38, color: '#22C55E', min: '70–79%', meps: 486 },
  { label: 'Yellow', pct: 34, color: '#FFC003', min: '80–89%', meps: 432 },
  { label: 'Red',    pct: 16, color: '#EF4444', min: '90–100%', meps: 198 },
];
const TOTAL_MEPS = ZONES.reduce((s, z) => s + z.meps, 0);
const MEPS_GOAL  = 1300;

const WEEK_DAYS = [
  { d: 'M', done: true  },
  { d: 'T', done: true  },
  { d: 'W', done: false, today: true },
  { d: 'T', done: false },
  { d: 'F', done: false },
  { d: 'S', done: false },
  { d: 'S', done: false },
];

export default function ProgressV2() {
  return (
    <div style={{
      width: W, height: H, background: T.bg, color: T.ink,
      fontFamily: T.font, display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '52px 20px 20px' }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.5 }}>Progress</span>
          <span style={{
            fontSize: 11, color: T.inkDim, whiteSpace: 'nowrap',
            background: T.surface, borderRadius: 20,
            padding: '4px 12px', border: `1px solid ${T.rule}`,
          }}>Last 30 days</span>
        </div>

        {/* ── Streak + week row ── */}
        <div style={{
          background: T.surface, borderRadius: 16, padding: '18px 18px 16px',
          marginBottom: 10, border: `1px solid ${T.rule}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            {/* Left: streak */}
            <div>
              <div style={{ fontSize: 10, color: T.inkDim, letterSpacing: 1.5, fontWeight: 600, marginBottom: 6 }}>
                STREAK
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontSize: 48, fontWeight: 800, letterSpacing: -2, lineHeight: 1, color: T.accent }}>12</span>
                <span style={{ fontSize: 14, color: T.inkDim }}>days</span>
              </div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 7,
                background: T.greenDim, border: `1px solid rgba(90,170,122,0.3)`,
                borderRadius: 20, padding: '3px 8px',
                fontSize: 10, color: T.green, fontWeight: 600, whiteSpace: 'nowrap',
              }}>
                ↑ +3 days vs last month
              </div>
            </div>

            {/* Right: week dots */}
            <div style={{ paddingTop: 2 }}>
              <div style={{ fontSize: 9, color: T.inkDim, letterSpacing: 1, marginBottom: 8, textAlign: 'right' }}>
                THIS WEEK
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {WEEK_DAYS.map((d, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                    <div style={{
                      width: 9, height: 9, borderRadius: '50%',
                      background: d.done ? T.accent : d.today ? 'transparent' : T.rule,
                      border: d.today ? `1.5px solid ${T.accent}` : 'none',
                      boxShadow: d.done ? `0 0 5px rgba(255,192,3,0.45)` : 'none',
                    }} />
                    <span style={{
                      fontSize: 8, lineHeight: 1,
                      color: d.today ? T.accent : T.inkMute,
                      fontWeight: d.today ? 700 : 400,
                    }}>{d.d}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Sessions bar chart ── */}
        <div style={{
          background: T.surface, borderRadius: 16, padding: '16px 16px 14px',
          marginBottom: 10, border: `1px solid ${T.rule}`,
        }}>
          {/* Header: single row, no wrapping */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: T.inkDim, letterSpacing: 1, whiteSpace: 'nowrap' }}>
              SESSIONS / WEEK
            </span>
            <span style={{
              fontSize: 10, color: T.accent, fontWeight: 700,
              background: T.accentDim, borderRadius: 20, padding: '2px 8px', whiteSpace: 'nowrap',
            }}>↑ Best week</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 72 }}>
            {WEEKS.map((w) => {
              const pct = w.sessions / MAX_SESSIONS;
              return (
                <div key={w.label} style={{ flex: 1, height: 72, display: 'flex', alignItems: 'flex-end' }}>
                  <div style={{
                    width: '100%',
                    height: `${pct * 100}%`,
                    background: w.current
                      ? `linear-gradient(180deg, ${T.accent} 0%, rgba(255,192,3,0.7) 100%)`
                      : 'rgba(255,192,3,0.2)',
                    borderRadius: '4px 4px 2px 2px',
                    minHeight: 6,
                    boxShadow: w.current ? `0 0 12px rgba(255,192,3,0.4)` : 'none',
                    position: 'relative',
                  }}>
                    {/* Session count label on current bar */}
                    {w.current && (
                      <div style={{
                        position: 'absolute', top: -18, left: '50%', transform: 'translateX(-50%)',
                        fontSize: 10, fontWeight: 800, color: T.accent, whiteSpace: 'nowrap',
                      }}>{w.sessions}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 7 }}>
            {WEEKS.map((w) => (
              <div key={w.label} style={{
                flex: 1, textAlign: 'center',
                fontSize: 9, color: w.current ? T.accent : T.inkMute,
                fontWeight: w.current ? 700 : 400,
              }}>{w.label}</div>
            ))}
          </div>
        </div>

        {/* ── MEPs card ── */}
        <div style={{
          background: T.surface, borderRadius: 16, padding: '16px 16px 16px',
          marginBottom: 10, border: `1px solid ${T.rule}`,
        }}>
          {/* Header: label + inline device toggle */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: T.inkDim, letterSpacing: 1 }}>
              MYZONE EFFORT POINTS
            </span>
            {/* Inline device pill */}
            <div style={{
              display: 'flex', alignItems: 'center',
              background: T.bg, borderRadius: 20, border: `1px solid ${T.rule}`,
              overflow: 'hidden',
            }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '3px 10px',
                background: 'rgba(239,68,68,0.14)', borderRight: `1px solid ${T.rule}`,
              }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#EF4444' }} />
                <span style={{ fontSize: 9, fontWeight: 700, color: '#EF4444', letterSpacing: 0.4 }}>MYZONE</span>
              </div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '3px 10px',
              }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: T.inkMute }} />
                <span style={{ fontSize: 9, fontWeight: 500, color: T.inkMute, letterSpacing: 0.4 }}>APPLE</span>
              </div>
            </div>
          </div>

          {/* Total + goal */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 12 }}>
            <span style={{ fontSize: 32, fontWeight: 800, letterSpacing: -1.5, color: T.ink }}>{TOTAL_MEPS}</span>
            <span style={{ fontSize: 13, color: T.inkDim }}>/ {MEPS_GOAL} goal</span>
            <span style={{
              marginLeft: 'auto', fontSize: 10, color: T.green, fontWeight: 700,
              background: T.greenDim, borderRadius: 20, padding: '2px 8px',
            }}>{Math.round((TOTAL_MEPS / MEPS_GOAL) * 100)}% · on track</span>
          </div>

          {/* Progress bar — 10px, stacked zones */}
          <div style={{ height: 10, background: T.rule, borderRadius: 5, overflow: 'hidden', marginBottom: 14 }}>
            <div style={{ display: 'flex', height: '100%', width: `${Math.min((TOTAL_MEPS / MEPS_GOAL) * 100, 100)}%` }}>
              {ZONES.map((z) => (
                <div key={z.label} style={{ flex: z.meps, background: z.color }} />
              ))}
            </div>
          </div>

          {/* Zone rows — full-width track */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {ZONES.map((z) => (
              <div key={z.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: z.color, flexShrink: 0 }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: z.color, width: 44, flexShrink: 0 }}>{z.label}</span>
                <span style={{ fontSize: 10, color: T.inkMute, width: 40, flexShrink: 0 }}>{z.min}</span>
                {/* Full-width track */}
                <div style={{ flex: 1, height: 4, background: T.rule, borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${z.pct * (100 / 38)}%`, background: z.color, borderRadius: 2, maxWidth: '100%' }} />
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: T.ink, width: 28, textAlign: 'right', flexShrink: 0 }}>{z.meps}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Key stats — 2×2 ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
          {STATS.map((s, i) => (
            <div key={i} style={{
              background: T.surface, borderRadius: 14, padding: '14px 14px',
              border: `1px solid ${T.rule}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 3, marginBottom: 4 }}>
                <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.5, lineHeight: 1 }}>{s.value}</span>
                {s.unit && <span style={{ fontSize: 12, color: T.inkDim, fontWeight: 500 }}>{s.unit}</span>}
              </div>
              <div style={{ fontSize: 11, color: T.inkDim, lineHeight: '14px' }}>{s.label}</div>
              <div style={{
                display: 'inline-flex', alignItems: 'center',
                fontSize: 10, fontWeight: 700, marginTop: 6,
                color: s.up ? T.green : T.inkDim,
                background: s.up ? T.greenDim : 'transparent',
                borderRadius: 10, padding: s.up ? '1px 6px' : '0',
              }}>
                {s.delta} vs last month
              </div>
            </div>
          ))}
        </div>

        {/* ── Coach L ── */}
        <div style={{
          background: T.surface, borderRadius: 14, padding: '14px 16px',
          border: `1px solid rgba(155,114,232,0.2)`,
          borderLeft: `3px solid ${T.purple}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 7 }}>
            <div style={{
              width: 18, height: 18, borderRadius: '50%',
              background: T.purpleDim, border: `1px solid ${T.purple}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: T.purple }} />
            </div>
            <span style={{ fontSize: 10, color: T.purple, fontWeight: 700, letterSpacing: 1 }}>COACH L</span>
          </div>
          <div style={{ fontSize: 13, color: T.ink, lineHeight: '20px' }}>
            Cleanest month yet — volume is up 12% and your sessions are running tighter.
            Keep this pattern through next week.
          </div>
        </div>

      </div>
      <BottomNavBar activeTab="progress" />
    </div>
  );
}
