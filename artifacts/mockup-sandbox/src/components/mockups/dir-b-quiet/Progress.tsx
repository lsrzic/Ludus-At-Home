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
  font:      "'Inter', system-ui, sans-serif",
};

const W = 390, H = 844;

// Last 7 weeks of session counts (for the bar chart)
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
  { value: '22',        label: 'Sessions this month',  delta: '+4 vs last month',  up: true  },
  { value: '38 min',    label: 'Average session length', delta: '−2 min vs last month', up: false },
  { value: '4,200 kg',  label: 'Total volume lifted',  delta: '+12% vs last month', up: true  },
  { value: '9',         label: 'Personal records set', delta: '+3 vs last month',  up: true  },
];

// Myzone zone colours
const ZONES = [
  { label: 'Gray',   pct: 0,  color: '#6B7280', min: '50–59% HR', meps: 0   },
  { label: 'Blue',   pct: 12, color: '#3B82F6', min: '60–69% HR', meps: 156 },
  { label: 'Green',  pct: 38, color: '#22C55E', min: '70–79% HR', meps: 486 },
  { label: 'Yellow', pct: 34, color: '#FFC003', min: '80–89% HR', meps: 432 },
  { label: 'Red',    pct: 16, color: '#EF4444', min: '90–100% HR', meps: 198 },
];
const TOTAL_MEPS = ZONES.reduce((s, z) => s + z.meps, 0);
const MEPS_GOAL = 1300;

const WEEK_DAYS = [
  { d: 'Mon', done: true  },
  { d: 'Tue', done: true  },
  { d: 'Wed', done: false, today: true },
  { d: 'Thu', done: false },
  { d: 'Fri', done: false },
  { d: 'Sat', done: false },
  { d: 'Sun', done: false },
];

export default function Progress() {
  return (
    <div style={{
      width: W, height: H, background: T.bg, color: T.ink,
      fontFamily: T.font, display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '56px 22px 24px' }}>

        {/* ── Header ── */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28,
        }}>
          <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: -0.4 }}>Progress</span>
          <span style={{
            fontSize: 11, color: T.inkDim,
            background: T.surface, borderRadius: 20,
            padding: '4px 12px', border: `1px solid ${T.rule}`,
          }}>Last 30 days</span>
        </div>

        {/* ── Hero: Streak ── */}
        <div style={{
          background: T.surface, borderRadius: 18, padding: '20px 20px 20px',
          marginBottom: 12, border: `1px solid ${T.rule}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 1.5, fontWeight: 600, marginBottom: 8 }}>
              CURRENT STREAK
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 52, fontWeight: 800, letterSpacing: -2, lineHeight: 1, color: T.accent }}>12</span>
              <span style={{ fontSize: 16, color: T.inkDim, fontWeight: 400 }}>days</span>
            </div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 8,
              fontSize: 11, color: T.green, fontWeight: 600,
            }}>
              ↑ 3 days longer than last month
            </div>
          </div>

          {/* This-week dots */}
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 10, color: T.inkDim, letterSpacing: 1, marginBottom: 8 }}>THIS WEEK</div>
            <div style={{ display: 'flex', gap: 5 }}>
              {WEEK_DAYS.map((d, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: d.done ? T.accent : d.today ? 'transparent' : T.rule,
                    border: d.today ? `1.5px solid ${T.accent}` : 'none',
                    boxShadow: d.done ? `0 0 6px rgba(255,192,3,0.4)` : 'none',
                  }} />
                  <span style={{
                    fontSize: 8, color: d.today ? T.accent : T.inkMute, fontWeight: d.today ? 600 : 400,
                  }}>{d.d[0]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Sessions bar chart ── */}
        <div style={{
          background: T.surface, borderRadius: 16, padding: '18px 18px 16px',
          marginBottom: 12, border: `1px solid ${T.rule}`,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: T.inkDim, letterSpacing: 1 }}>
              SESSIONS PER WEEK
            </span>
            <span style={{ fontSize: 11, color: T.accent, fontWeight: 600 }}>↑ Best week yet</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 64 }}>
            {WEEKS.map((w) => {
              const pct = w.sessions / MAX_SESSIONS;
              return (
                <div key={w.label} style={{
                  flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                }}>
                  <div style={{ width: '100%', height: 64, display: 'flex', alignItems: 'flex-end' }}>
                    <div style={{
                      width: '100%',
                      height: `${pct * 100}%`,
                      background: w.current
                        ? T.accent
                        : 'rgba(255,192,3,0.25)',
                      borderRadius: '4px 4px 2px 2px',
                      minHeight: 6,
                      boxShadow: w.current ? `0 0 10px rgba(255,192,3,0.35)` : 'none',
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            {WEEKS.map((w) => (
              <div key={w.label} style={{
                flex: 1, textAlign: 'center',
                fontSize: 9, color: w.current ? T.accent : T.inkMute,
                fontWeight: w.current ? 700 : 400, letterSpacing: 0.3,
              }}>{w.label}</div>
            ))}
          </div>
        </div>

        {/* ── MEPs card ── */}
        <div style={{
          background: T.surface, borderRadius: 16, padding: '18px 18px 16px',
          marginBottom: 12, border: `1px solid ${T.rule}`,
        }}>
          {/* Header row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: T.inkDim, letterSpacing: 1, marginBottom: 4 }}>
                MYZONE EFFORT POINTS
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: -1, color: T.ink }}>{TOTAL_MEPS}</span>
                <span style={{ fontSize: 13, color: T.inkDim }}>/ {MEPS_GOAL} MEPs goal</span>
              </div>
            </div>
            {/* Device badge */}
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5,
            }}>
              {/* Myzone */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 5,
                background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)',
                borderRadius: 20, padding: '3px 9px',
              }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#EF4444' }} />
                <span style={{ fontSize: 9, fontWeight: 700, color: '#EF4444', letterSpacing: 0.5 }}>MYZONE</span>
              </div>
              {/* Apple Watch */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 5,
                background: 'rgba(255,255,255,0.05)', border: `1px solid ${T.rule}`,
                borderRadius: 20, padding: '3px 9px',
              }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: T.inkMute }} />
                <span style={{ fontSize: 9, fontWeight: 500, color: T.inkDim, letterSpacing: 0.5 }}>APPLE WATCH</span>
              </div>
            </div>
          </div>

          {/* Progress bar toward goal */}
          <div style={{ marginBottom: 14 }}>
            <div style={{
              height: 6, background: T.rule, borderRadius: 3, overflow: 'hidden',
            }}>
              {/* Stacked zone segments */}
              <div style={{ display: 'flex', height: '100%', width: `${Math.min((TOTAL_MEPS / MEPS_GOAL) * 100, 100)}%` }}>
                {ZONES.filter(z => z.meps > 0).map((z) => (
                  <div key={z.label} style={{
                    flex: z.meps,
                    background: z.color,
                  }} />
                ))}
              </div>
            </div>
            <div style={{
              fontSize: 10, color: T.green, fontWeight: 600, marginTop: 5,
            }}>
              {Math.round((TOTAL_MEPS / MEPS_GOAL) * 100)}% of monthly goal · on track
            </div>
          </div>

          {/* Zone breakdown rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ZONES.filter(z => z.label !== 'Gray').map((z) => (
              <div key={z.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {/* Swatch */}
                <div style={{
                  width: 10, height: 10, borderRadius: 2,
                  background: z.color, flexShrink: 0,
                }} />
                {/* Zone name + HR range */}
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: z.color }}>{z.label}</span>
                  <span style={{ fontSize: 10, color: T.inkMute }}>{z.min}</span>
                </div>
                {/* Thin bar */}
                <div style={{
                  width: 80, height: 4, background: T.rule, borderRadius: 2, overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%', width: `${z.pct}%`, background: z.color,
                    borderRadius: 2, opacity: 0.85,
                  }} />
                </div>
                {/* MEPs */}
                <span style={{
                  fontSize: 11, fontWeight: 700, color: T.ink,
                  width: 32, textAlign: 'right', flexShrink: 0,
                }}>{z.meps}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Key stats — 2 × 2 grid ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
          {STATS.map((s, i) => (
            <div key={i} style={{
              background: T.surface, borderRadius: 14, padding: '16px 14px',
              border: `1px solid ${T.rule}`,
            }}>
              <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5, lineHeight: 1 }}>
                {s.value}
              </div>
              <div style={{ fontSize: 11, color: T.inkDim, marginTop: 5, lineHeight: '15px' }}>
                {s.label}
              </div>
              <div style={{
                fontSize: 10, fontWeight: 600, marginTop: 6,
                color: s.up ? T.green : T.inkDim,
              }}>
                {s.delta}
              </div>
            </div>
          ))}
        </div>

        {/* ── Coach L insight ── */}
        <div style={{
          background: T.surface, borderRadius: 14, padding: '14px 16px',
          border: `1px solid ${T.purpleDim}`,
          borderLeft: `3px solid ${T.purple}`,
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8,
          }}>
            <div style={{
              width: 18, height: 18, borderRadius: '50%',
              background: T.purpleDim, border: `1px solid ${T.purple}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: T.purple }} />
            </div>
            <span style={{ fontSize: 11, color: T.purple, fontWeight: 600, letterSpacing: 1 }}>COACH L</span>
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
