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
  { value: '22',    unit: '',    label: 'Sessions',  delta: '+4',   up: true  },
  { value: '38',    unit: 'min', label: 'Avg length', delta: '−2m', up: false },
  { value: '4.2',   unit: 't',   label: 'Volume',    delta: '+12%', up: true  },
  { value: '9',     unit: 'PRs', label: 'Records',   delta: '+3',   up: true  },
];

const ZONES = [
  { label: 'Blue',   color: '#3B82F6', min: '60–69%', meps: 156, pct: 12 },
  { label: 'Green',  color: '#22C55E', min: '70–79%', meps: 486, pct: 38 },
  { label: 'Yellow', color: '#FFC003', min: '80–89%', meps: 432, pct: 34 },
  { label: 'Red',    color: '#EF4444', min: '90–100%', meps: 198, pct: 16 },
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

export default function ProgressV3() {
  return (
    <div style={{
      width: W, height: H, background: T.bg, color: T.ink,
      fontFamily: T.font, display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '52px 20px 20px' }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.5 }}>Progress</span>
          <span style={{
            fontSize: 11, color: T.inkDim, whiteSpace: 'nowrap',
            background: T.surface, borderRadius: 20,
            padding: '4px 12px', border: `1px solid ${T.rule}`,
          }}>Last 30 days</span>
        </div>

        {/* ── Hero band: streak + week combined ── */}
        <div style={{
          background: T.surface, borderRadius: 16,
          marginBottom: 10, border: `1px solid ${T.rule}`,
          overflow: 'hidden',
        }}>
          {/* Top: large streak */}
          <div style={{
            padding: '18px 18px 16px',
            borderBottom: `1px solid ${T.rule}`,
            display: 'flex', alignItems: 'center', gap: 16,
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: T.inkDim, letterSpacing: 1.5, fontWeight: 600, marginBottom: 6 }}>
                CURRENT STREAK
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 56, fontWeight: 900, letterSpacing: -2.5, lineHeight: 1, color: T.accent }}>12</span>
                <span style={{ fontSize: 15, color: T.inkDim }}>days</span>
              </div>
            </div>
            {/* Streak delta badge */}
            <div style={{
              background: T.greenDim, border: `1px solid rgba(90,170,122,0.3)`,
              borderRadius: 12, padding: '8px 12px', textAlign: 'center', flexShrink: 0,
            }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: T.green, letterSpacing: -0.5 }}>+3</div>
              <div style={{ fontSize: 9, color: T.green, fontWeight: 600, marginTop: 1 }}>vs last</div>
            </div>
          </div>

          {/* Bottom: week day strip */}
          <div style={{ padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 9, color: T.inkMute, letterSpacing: 1, fontWeight: 600 }}>THIS WEEK</span>
            <div style={{ display: 'flex', gap: 8 }}>
              {WEEK_DAYS.map((d, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: 7,
                    background: d.done ? T.accent : d.today ? 'transparent' : T.rule,
                    border: d.today ? `1.5px solid ${T.accent}` : 'none',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: d.done ? `0 0 8px rgba(255,192,3,0.4)` : 'none',
                  }}>
                    {d.done && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4L3.5 6.5L9 1" stroke={T.bg} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  <span style={{
                    fontSize: 8, color: d.today ? T.accent : T.inkMute, fontWeight: d.today ? 700 : 400,
                  }}>{d.d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── 4-stat horizontal strip ── */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 0, marginBottom: 10,
          background: T.surface, borderRadius: 14, border: `1px solid ${T.rule}`, overflow: 'hidden',
        }}>
          {STATS.map((s, i) => (
            <div key={i} style={{
              padding: '14px 10px',
              borderRight: i < STATS.length - 1 ? `1px solid ${T.rule}` : 'none',
              textAlign: 'center',
            }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 1, justifyContent: 'center' }}>
                <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: -0.5, lineHeight: 1 }}>{s.value}</span>
                {s.unit && <span style={{ fontSize: 9, color: T.inkDim, fontWeight: 600 }}>{s.unit}</span>}
              </div>
              <div style={{ fontSize: 9, color: T.inkDim, marginTop: 4, lineHeight: '12px' }}>{s.label}</div>
              <div style={{
                fontSize: 9, fontWeight: 700, marginTop: 5,
                color: s.up ? T.green : T.inkDim,
              }}>{s.delta}</div>
            </div>
          ))}
        </div>

        {/* ── Sessions bar chart ── */}
        <div style={{
          background: T.surface, borderRadius: 16, padding: '16px 16px 14px',
          marginBottom: 10, border: `1px solid ${T.rule}`,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: T.inkDim, letterSpacing: 1, whiteSpace: 'nowrap' }}>
              SESSIONS / WEEK
            </span>
            <span style={{
              fontSize: 10, fontWeight: 700, color: T.accent,
              background: T.accentDim, borderRadius: 20, padding: '2px 8px', whiteSpace: 'nowrap',
            }}>↑ Best week</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 80 }}>
            {WEEKS.map((w) => {
              const pct = w.sessions / MAX_SESSIONS;
              return (
                <div key={w.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  {/* Count above current bar */}
                  <div style={{
                    fontSize: 10, fontWeight: 800, color: w.current ? T.accent : 'transparent',
                    marginBottom: 4, lineHeight: 1,
                  }}>{w.sessions}</div>
                  <div style={{
                    width: '100%',
                    height: `${pct * 60}px`,
                    background: w.current
                      ? `linear-gradient(to top, rgba(255,192,3,0.6) 0%, ${T.accent} 100%)`
                      : 'rgba(255,192,3,0.18)',
                    borderRadius: '5px 5px 3px 3px',
                    minHeight: 6,
                    boxShadow: w.current ? `0 0 14px rgba(255,192,3,0.45)` : 'none',
                  }} />
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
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
          background: T.surface, borderRadius: 16, padding: '16px 16px',
          marginBottom: 10, border: `1px solid ${T.rule}`,
        }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: T.inkDim, letterSpacing: 1 }}>
              MYZONE EFFORT POINTS
            </span>
            <div style={{ display: 'flex', alignItems: 'center', background: T.bg, borderRadius: 20, border: `1px solid ${T.rule}`, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 10px', background: 'rgba(239,68,68,0.14)', borderRight: `1px solid ${T.rule}` }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#EF4444' }} />
                <span style={{ fontSize: 9, fontWeight: 700, color: '#EF4444', letterSpacing: 0.4 }}>MYZONE</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 10px' }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: T.inkMute }} />
                <span style={{ fontSize: 9, fontWeight: 500, color: T.inkMute, letterSpacing: 0.4 }}>APPLE</span>
              </div>
            </div>
          </div>

          {/* Total + pill */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 12 }}>
            <span style={{ fontSize: 36, fontWeight: 900, letterSpacing: -1.5, color: T.ink }}>{TOTAL_MEPS}</span>
            <span style={{ fontSize: 13, color: T.inkDim }}>/ {MEPS_GOAL}</span>
            <span style={{
              marginLeft: 'auto', fontSize: 10, color: T.green, fontWeight: 700,
              background: T.greenDim, borderRadius: 20, padding: '2px 8px',
            }}>{Math.round((TOTAL_MEPS / MEPS_GOAL) * 100)}% done</span>
          </div>

          {/* Chunky stacked bar */}
          <div style={{ height: 16, background: T.rule, borderRadius: 8, overflow: 'hidden', marginBottom: 12 }}>
            <div style={{ display: 'flex', height: '100%', width: `${Math.min((TOTAL_MEPS / MEPS_GOAL) * 100, 100)}%` }}>
              {ZONES.map((z) => (
                <div key={z.label} style={{ flex: z.meps, background: z.color }} />
              ))}
            </div>
          </div>

          {/* Zone legend: compact 2-col grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 12px' }}>
            {ZONES.map((z) => (
              <div key={z.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: 3, background: z.color, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: z.color }}>{z.label}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: T.ink }}>{z.meps}</span>
                  </div>
                  <div style={{ fontSize: 9, color: T.inkMute, marginTop: 1 }}>{z.min} HR</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Coach L ── */}
        <div style={{
          background: T.purpleDim, borderRadius: 14, padding: '14px 16px',
          border: `1px solid rgba(155,114,232,0.25)`,
          borderLeft: `3px solid ${T.purple}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <div style={{
              width: 18, height: 18, borderRadius: '50%',
              background: 'rgba(155,114,232,0.3)', border: `1px solid ${T.purple}`,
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
