import React, { useEffect, useState } from 'react';

const T = {
  bg:        '#0B0E12',
  surface:   '#13171D',
  surfaceHi: '#181E27',
  ink:       '#E8ECEF',
  inkDim:    '#7B848D',
  inkMute:   '#4A5159',
  rule:      '#1E242C',
  accent:    '#FFC003',
  accentDim: 'rgba(255,192,3,0.15)',
  accentGlow:'rgba(255,192,3,0.28)',
  purple:    '#9B72E8',
  purpleDim: 'rgba(155,114,232,0.22)',
  danger:    '#C25A5A',
  font:      "'Inter', system-ui, sans-serif",
};

const week = [
  { d: 'MON', name: 'Lower Body Power',    dur: '35', tag: 'STRENGTH',  color: T.accent,  glyph: '↑' },
  { d: 'TUE', name: 'Recovery Mobility',   dur: '20', tag: 'RESTORE',   color: T.purple,  glyph: '~' },
  { d: 'WED', name: 'Upper Push',          dur: '40', tag: 'STRENGTH',  color: T.accent,  glyph: '↑' },
  { d: 'THU', name: 'Rest',                dur: null, tag: 'REST',      color: T.inkMute, glyph: '—' },
  { d: 'FRI', name: 'Conditioning Tabata', dur: '24', tag: 'ENGINE',    color: '#C25A5A', glyph: '⚡' },
  { d: 'SAT', name: 'Full Body Flow',      dur: '45', tag: 'MIXED',     color: '#5A8A5A', glyph: '◈' },
  { d: 'SUN', name: 'Rest',                dur: null, tag: 'REST',      color: T.inkMute, glyph: '—' },
];

const STATS = [
  { value: '4',   label: 'SESSIONS\nPER WEEK', accent: true },
  { value: '35m', label: 'AVG\nDURATION',      accent: false },
  { value: '12wk',label: 'MACRO-\nCYCLE',      accent: false },
];

export default function PlanReady() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); }, []);

  return (
    <div style={{
      width: 390, minHeight: 844,
      background: T.bg,
      color: T.ink,
      fontFamily: T.font,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      position: 'relative',
    }}>
      <style>{`
        @keyframes pr-fade { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }
        .pr-in { opacity:0; animation: pr-fade 0.55s cubic-bezier(0.16,1,0.3,1) forwards; }
        .pr-d1 { animation-delay: 0.08s; }
        .pr-d2 { animation-delay: 0.17s; }
        .pr-d3 { animation-delay: 0.26s; }
        .pr-d4 { animation-delay: 0.34s; }
        .pr-d5 { animation-delay: 0.42s; }
        .pr-row:hover { background: rgba(255,255,255,0.03); }
        .pr-cta:hover { filter: brightness(1.08); }
        .pr-cta:active { transform: scale(0.975); }
      `}</style>

      {/* ── Radial glow behind hero ── */}
      <div style={{
        position: 'absolute', top: -60, left: '50%', transform: 'translateX(-50%)',
        width: 480, height: 320,
        background: 'radial-gradient(ellipse at 50% 30%, rgba(155,114,232,0.18) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', top: 40, left: '50%', transform: 'translateX(-50%)',
        width: 260, height: 2,
        background: `linear-gradient(90deg, transparent, ${T.accent}, transparent)`,
        opacity: mounted ? 0.5 : 0,
        transition: 'opacity 0.8s ease 0.3s',
      }} />

      {/* ── Scrollable body ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '52px 22px 0', gap: 0, overflowY: 'auto' }}>

        {/* ── Hero ── */}
        <div className={`pr-in pr-d1`} style={{ marginBottom: 28 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14,
          }}>
            <div style={{
              width: 22, height: 22, borderRadius: '50%',
              background: T.purpleDim, border: `1px solid ${T.purple}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: T.purple }} />
            </div>
            <span style={{ fontSize: 11, color: T.purple, fontWeight: 600, letterSpacing: 1.5 }}>
              COACH L · YOUR PLAN
            </span>
          </div>

          <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: -1.2, lineHeight: 1.05, marginBottom: 10 }}>
            Built for<br />
            <span style={{ color: T.accent }}>strength.</span>
          </div>

          <div style={{ fontSize: 13, color: T.inkDim, lineHeight: '20px', maxWidth: 300 }}>
            4 sessions a week, shaped around your readiness. Everything adapts as you train.
          </div>
        </div>

        {/* ── Stat chips ── */}
        <div className="pr-in pr-d2" style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
          {STATS.map((s, i) => (
            <div key={i} style={{
              flex: 1, padding: '14px 12px',
              background: s.accent ? T.accentDim : T.surface,
              borderRadius: 14,
              border: `1px solid ${s.accent ? 'rgba(255,192,3,0.3)' : T.rule}`,
              position: 'relative', overflow: 'hidden',
            }}>
              {s.accent && (
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                  background: `linear-gradient(90deg, ${T.accent}, rgba(255,192,3,0.3))`,
                }} />
              )}
              <div style={{
                fontSize: 22, fontWeight: 700, letterSpacing: -0.5,
                color: s.accent ? T.accent : T.ink, lineHeight: 1,
              }}>{s.value}</div>
              <div style={{
                fontSize: 10, color: T.inkDim, marginTop: 5,
                letterSpacing: 0.3, lineHeight: '13px', whiteSpace: 'pre-line',
              }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── Week header ── */}
        <div className="pr-in pr-d3" style={{
          display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10,
        }}>
          <span style={{ fontSize: 10, color: T.inkDim, letterSpacing: 2, fontWeight: 600 }}>WEEK 1</span>
          <div style={{ flex: 1, height: 1, background: T.rule }} />
          <span style={{ fontSize: 10, color: T.inkMute, letterSpacing: 0.5 }}>5 workouts</span>
        </div>

        {/* ── Day rows ── */}
        <div className="pr-in pr-d3" style={{
          background: T.surface,
          borderRadius: 16,
          overflow: 'hidden',
          border: `1px solid ${T.rule}`,
          marginBottom: 24,
        }}>
          {week.map((w, i) => {
            const isRest = !w.dur;
            return (
              <div key={w.d} className="pr-row" style={{
                display: 'flex', alignItems: 'center',
                padding: '13px 16px',
                borderTop: i === 0 ? 'none' : `1px solid ${T.rule}`,
                opacity: isRest ? 0.38 : 1,
                cursor: isRest ? 'default' : 'pointer',
                transition: 'background 0.15s',
                gap: 12,
              }}>
                {/* Left accent bar */}
                <div style={{
                  width: 3, height: isRest ? 0 : 32, borderRadius: 2,
                  background: w.color, flexShrink: 0,
                  boxShadow: isRest ? 'none' : `0 0 8px ${w.color}66`,
                }} />

                {/* Day label */}
                <div style={{
                  fontSize: 10, fontWeight: 700, color: T.inkDim,
                  letterSpacing: 1.2, width: 28, flexShrink: 0,
                }}>{w.d}</div>

                {/* Name + tag */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 13, fontWeight: isRest ? 400 : 500,
                    color: isRest ? T.inkDim : T.ink,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>{w.name}</div>
                  {!isRest && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                      <span style={{
                        fontSize: 9, fontWeight: 700, letterSpacing: 1.2,
                        color: w.color, opacity: 0.9,
                      }}>{w.tag}</span>
                      <span style={{ fontSize: 10, color: T.inkMute }}>·</span>
                      <span style={{ fontSize: 11, color: T.inkDim }}>{w.dur} min</span>
                    </div>
                  )}
                </div>

                {/* Glyph / chevron */}
                {!isRest && (
                  <div style={{
                    fontSize: 14, color: T.inkMute, flexShrink: 0,
                  }}>›</div>
                )}
              </div>
            );
          })}
        </div>

      </div>

      {/* ── Fixed CTA ── */}
      <div className={`pr-in pr-d5`} style={{
        padding: '14px 22px 36px',
        background: `linear-gradient(to top, ${T.bg} 65%, transparent)`,
        display: 'flex', flexDirection: 'column', gap: 8,
      }}>
        <button className="pr-cta" style={{
          width: '100%', height: 56,
          background: `linear-gradient(135deg, #C88A28 0%, ${T.accent} 50%, #C88A28 100%)`,
          color: '#0A0A0A', border: 'none',
          fontSize: 14, fontWeight: 800, letterSpacing: 4,
          borderRadius: 14, cursor: 'pointer',
          fontFamily: T.font,
          boxShadow: `0 4px 24px ${T.accentGlow}`,
          transition: 'filter 0.15s, transform 0.15s',
        }}>
          ENTER THE ARENA
        </button>
        <button style={{
          width: '100%', background: 'transparent', color: T.inkDim, border: 'none',
          padding: '6px 0', fontSize: 12, fontWeight: 500, cursor: 'pointer',
          fontFamily: T.font, letterSpacing: 0.3,
        }}>Adjust the plan</button>
      </div>

    </div>
  );
}
