import React, { useState } from 'react';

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

function Arc({ progress, size = 220, stroke = 4 }: { progress: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ display: 'block' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={T.rule} strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke={T.accent} strokeWidth={stroke}
        strokeDasharray={`${progress * c} ${c}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`} />
    </svg>
  );
}

function PlayIcon({ size = 10, color = T.ink }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <polygon points="3,1 13,7 3,13" fill={color} />
    </svg>
  );
}

function PauseIcon({ size = 16, color = T.ink }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="4" height="12" rx="1.5" fill={color} />
      <rect x="10" y="2" width="4" height="12" rx="1.5" fill={color} />
    </svg>
  );
}

function Stepper({
  value, unit, onDec, onInc, step = 1,
}: {
  value: number; unit: string;
  onDec: () => void; onInc: () => void;
  step?: number;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, background: T.bg, borderRadius: 10, border: `1px solid ${T.rule}`, overflow: 'hidden' }}>
      <button onClick={onDec} style={{
        width: 36, height: 36, background: 'transparent', border: 'none',
        color: T.inkDim, fontSize: 18, fontWeight: 300, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: T.font,
      }}>−</button>
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '0 2px', minWidth: 44,
      }}>
        <span style={{ fontSize: 17, fontWeight: 700, color: T.ink, letterSpacing: -0.3, lineHeight: 1 }}>
          {value}
        </span>
        <span style={{ fontSize: 9, color: T.inkDim, marginTop: 1 }}>{unit}</span>
      </div>
      <button onClick={onInc} style={{
        width: 36, height: 36, background: 'transparent', border: 'none',
        color: T.inkDim, fontSize: 18, fontWeight: 300, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: T.font,
      }}>+</button>
    </div>
  );
}

export default function Workout() {
  const [videoOpen, setVideoOpen]   = useState(false);
  const [playing,   setPlaying]     = useState(false);
  const [logWeight, setLogWeight]   = useState(20);
  const [logReps,   setLogReps]     = useState(12);
  const [logged,    setLogged]      = useState(false);

  const prescribed = { reps: 12, weight: 20, tempo: '3-1-2' };
  const lastSession = { weight: 18, reps: 12 };
  const setNum = 2, setTotal = 3;

  return (
    <div style={{
      width: W, height: H, background: T.bg, color: T.ink,
      fontFamily: T.font, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>

      {/* ── Top bar ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '52px 22px 0',
      }}>
        <span style={{ fontSize: 12, color: T.inkDim }}>Exit</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Lower Body Power</span>
        <span style={{ fontSize: 12, color: T.inkDim }}>3 / 8</span>
      </div>

      {/* ── Arc timer ── */}
      <div style={{ position: 'relative', width: 220, height: 220, margin: '12px auto 14px', flexShrink: 0 }}>
        <Arc progress={0.62} size={220} />
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ fontSize: 10, color: T.purple, letterSpacing: 1.2, fontWeight: 600, marginBottom: 3 }}>WORK</div>
          <div style={{ fontSize: 54, fontWeight: 700, letterSpacing: -2.5, lineHeight: '54px', fontVariantNumeric: 'tabular-nums' }}>
            0:42
          </div>
          <div style={{ fontSize: 10, color: T.inkDim, marginTop: 3 }}>Round 3 · move 2 of 4</div>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 18px 18px', display: 'flex', flexDirection: 'column', gap: 8 }}>

        {/* ── Exercise card ── */}
        <div style={{ background: T.surface, borderRadius: 16, padding: 16, border: `1px solid ${T.rule}` }}>

          {/* Header row: name + set badge + prescribed */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <div>
              {/* Label + set counter */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 10, color: T.inkDim, fontWeight: 500 }}>NOW</span>
                {/* Set counter pill */}
                <div style={{
                  display: 'inline-flex', alignItems: 'center',
                  background: T.accentDim, border: `1px solid rgba(255,192,3,0.3)`,
                  borderRadius: 20, padding: '2px 8px',
                }}>
                  <span style={{ fontSize: 9, fontWeight: 700, color: T.accent, letterSpacing: 0.3 }}>
                    SET {setNum} OF {setTotal}
                  </span>
                </div>
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.4 }}>Goblet squat</div>
            </div>

            {/* Prescribed reps + weight */}
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.4 }}>
                {prescribed.reps} <span style={{ fontSize: 12, color: T.inkDim, fontWeight: 400 }}>reps</span>
              </div>
              <div style={{ fontSize: 11, color: T.inkDim, marginTop: 2 }}>{prescribed.weight} kg · {prescribed.tempo}</div>
            </div>
          </div>

          {/* Previous session line */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10,
            background: T.greenDim, border: `1px solid rgba(90,170,122,0.2)`,
            borderRadius: 8, padding: '6px 10px',
          }}>
            {/* Check icon */}
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="5.5" stroke={T.green} strokeWidth="1"/>
              <path d="M3.5 6L5.5 8L8.5 4.5" stroke={T.green} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={{ fontSize: 11, color: T.green, fontWeight: 600 }}>
              Last session: {lastSession.weight} kg × {lastSession.reps}
            </span>
            <span style={{ fontSize: 10, color: T.inkDim, marginLeft: 'auto' }}>
              +2 kg today ↑
            </span>
          </div>

          {/* Watch demo */}
          <button
            onClick={() => setVideoOpen(v => !v)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              background: videoOpen ? T.accentDim : 'rgba(255,255,255,0.04)',
              border: `1px solid ${videoOpen ? T.accent : T.rule}`,
              borderRadius: 20, padding: '4px 10px 4px 8px',
              cursor: 'pointer', fontFamily: T.font, marginBottom: 12,
            }}
          >
            <div style={{
              width: 16, height: 16, borderRadius: '50%',
              background: videoOpen ? T.accent : T.inkMute,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <PlayIcon size={7} color={videoOpen ? T.bg : T.ink} />
            </div>
            <span style={{ fontSize: 10, fontWeight: 600, color: videoOpen ? T.accent : T.inkDim }}>
              {videoOpen ? 'Hide demo' : 'Watch demo'}
            </span>
          </button>

          {/* ── Video player (open state) ── */}
          {videoOpen && (
            <div style={{ marginBottom: 12 }}>
              <div style={{
                borderRadius: 10, overflow: 'hidden', position: 'relative',
                background: '#0D1117', height: 140,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="70" height="95" viewBox="0 0 80 110" fill="none" opacity={0.16}>
                  <circle cx="40" cy="12" r="10" fill={T.ink} />
                  <rect x="28" y="24" width="24" height="30" rx="6" fill={T.ink} />
                  <path d="M28 54 L14 90 L22 90 L36 60 Z" fill={T.ink} />
                  <path d="M52 54 L66 90 L58 90 L44 60 Z" fill={T.ink} />
                  <path d="M28 30 L10 52 L16 56 L32 38 Z" fill={T.ink} />
                  <path d="M52 30 L70 52 L64 56 L48 38 Z" fill={T.ink} />
                  <rect x="14" y="50" width="52" height="6" rx="3" fill={T.accent} opacity={0.7} />
                  <rect x="10" y="46" width="10" height="14" rx="3" fill={T.accent} opacity={0.5} />
                  <rect x="60" y="46" width="10" height="14" rx="3" fill={T.accent} opacity={0.5} />
                </svg>
                <button onClick={() => setPlaying(p => !p)} style={{
                  position: 'absolute', width: 40, height: 40, borderRadius: '50%',
                  background: 'rgba(0,0,0,0.55)', border: `1.5px solid rgba(255,255,255,0.15)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                }}>
                  {playing ? <PauseIcon size={14} /> : <PlayIcon size={12} />}
                </button>
                <div style={{ position: 'absolute', bottom: 6, right: 8, fontSize: 9, fontWeight: 600, color: T.ink, background: 'rgba(0,0,0,0.6)', borderRadius: 3, padding: '2px 5px' }}>0:18 / 0:32</div>
                <div style={{ position: 'absolute', top: 6, right: 8, fontSize: 9, fontWeight: 700, color: T.accent, background: T.accentDim, borderRadius: 3, padding: '2px 5px', border: `1px solid rgba(255,192,3,0.3)` }}>1×</div>
              </div>
              {/* Scrub + speed */}
              <div style={{ height: 3, background: T.rule, borderRadius: 2, margin: '8px 0', position: 'relative' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '56%', background: T.accent, borderRadius: 2 }} />
                <div style={{ position: 'absolute', top: '50%', left: '56%', transform: 'translate(-50%,-50%)', width: 9, height: 9, borderRadius: '50%', background: T.accent, boxShadow: `0 0 5px rgba(255,192,3,0.5)` }} />
              </div>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                <span style={{ fontSize: 9, color: T.inkDim, marginRight: 2 }}>Speed</span>
                {['0.5×','0.75×','1×','1.5×'].map(s => (
                  <button key={s} style={{ fontSize: 9, fontWeight: 600, padding: '2px 7px', borderRadius: 5, background: s==='1×' ? T.accentDim : 'transparent', color: s==='1×' ? T.accent : T.inkDim, border: `1px solid ${s==='1×' ? 'rgba(255,192,3,0.3)' : T.rule}`, cursor: 'pointer', fontFamily: T.font }}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {/* ── Log this set ── */}
          <div style={{
            background: T.bg, borderRadius: 10, padding: '12px 12px',
            border: `1px solid ${logged ? 'rgba(90,170,122,0.4)' : T.rule}`,
          }}>
            <div style={{ fontSize: 9, color: T.inkDim, letterSpacing: 1, fontWeight: 600, marginBottom: 10 }}>
              LOG THIS SET
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Stepper
                value={logWeight} unit="kg"
                onDec={() => setLogWeight(v => Math.max(0, v - 2.5))}
                onInc={() => setLogWeight(v => v + 2.5)}
              />
              <div style={{ color: T.inkMute, fontSize: 14, fontWeight: 300 }}>×</div>
              <Stepper
                value={logReps} unit="reps"
                onDec={() => setLogReps(v => Math.max(1, v - 1))}
                onInc={() => setLogReps(v => v + 1)}
              />
              {/* Confirm button */}
              <button
                onClick={() => setLogged(true)}
                style={{
                  marginLeft: 'auto', flexShrink: 0,
                  width: 44, height: 44, borderRadius: 10,
                  background: logged ? T.green : T.accent,
                  border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: logged ? `0 0 12px rgba(90,170,122,0.4)` : `0 0 12px rgba(255,192,3,0.3)`,
                  transition: 'background 0.2s',
                }}
              >
                {logged ? (
                  /* checkmark */
                  <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
                    <path d="M1.5 7L6.5 12L16.5 1.5" stroke={T.bg} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  /* plus / log icon */
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <rect x="7" y="2" width="2" height="12" rx="1" fill={T.bg}/>
                    <rect x="2" y="7" width="12" height="2" rx="1" fill={T.bg}/>
                  </svg>
                )}
              </button>
            </div>
            {logged && (
              <div style={{ fontSize: 10, color: T.green, fontWeight: 600, marginTop: 7 }}>
                ✓ Set {setNum} logged — {logWeight} kg × {logReps}
              </div>
            )}
          </div>

          {/* Divider + up next */}
          <div style={{ height: 1, background: T.rule, margin: '12px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 10, color: T.inkDim, marginBottom: 2 }}>Up next</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Romanian Deadlift · 10</div>
            </div>
            <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              {[0,1,2,3].map(i => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: 7,
                  background: i < 2 ? T.accent : i === 2 ? T.ink : T.rule,
                }} />
              ))}
            </div>
          </div>
        </div>

        {/* ── Action row ── */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{
            flex: 1, background: T.surface, color: T.ink,
            border: `1px solid ${T.rule}`,
            padding: '12px 0', fontSize: 12, fontWeight: 500,
            borderRadius: 12, cursor: 'pointer', fontFamily: T.font,
          }}>Swap move</button>
          <button style={{
            flex: 1, background: T.surface, color: T.inkDim,
            border: `1px solid ${T.rule}`,
            padding: '12px 0', fontSize: 12, fontWeight: 500,
            borderRadius: 12, cursor: 'pointer', fontFamily: T.font,
          }}>Skip</button>
        </div>

        {/* ── CTA ── */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{
            width: 52, background: T.surface, color: T.ink,
            border: `1px solid ${T.rule}`,
            fontSize: 12, fontWeight: 600,
            borderRadius: 12, cursor: 'pointer', fontFamily: T.font,
          }}>II</button>
          <button style={{
            flex: 1, background: logged ? T.accent : 'rgba(255,192,3,0.5)', color: T.bg,
            border: 'none',
            padding: '16px 0', fontSize: 14, fontWeight: 700,
            borderRadius: 12, cursor: 'pointer', fontFamily: T.font,
            opacity: logged ? 1 : 0.7,
          }}>
            {logged ? 'Next move →' : 'Log set to continue'}
          </button>
        </div>

      </div>
    </div>
  );
}
