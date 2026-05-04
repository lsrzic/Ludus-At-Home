import React, { useState } from 'react';

const T = {
  bg:        '#0B0E12',
  surface:   '#13171D',
  surfaceHi: '#1A2029',
  ink:       '#E8ECEF',
  inkDim:    '#7B848D',
  inkMute:   '#4A5159',
  rule:      '#1E242C',
  accent:    '#FFC003',
  accentDim: 'rgba(255,192,3,0.18)',
  purple:    '#9B72E8',
  purpleDim: 'rgba(155,114,232,0.18)',
  font:      "'Inter', system-ui, sans-serif",
};

const W = 390, H = 844;

function Arc({ progress, size = 260, stroke = 4 }: { progress: number; size?: number; stroke?: number }) {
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

function PlayIcon({ size = 14, color = T.ink }: { size?: number; color?: string }) {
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

export default function Workout() {
  const [videoOpen, setVideoOpen] = useState(true);
  const [playing, setPlaying] = useState(true);

  return (
    <div style={{
      width: W, height: H, background: T.bg, color: T.ink,
      fontFamily: T.font, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* ── Top bar ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '56px 24px 0',
      }}>
        <span style={{ fontSize: 12, color: T.inkDim }}>Exit</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Lower Body Power</span>
        <span style={{ fontSize: 12, color: T.inkDim }}>3 / 8</span>
      </div>

      {/* ── Arc timer ── */}
      <div style={{ position: 'relative', width: 260, height: 260, margin: '16px auto 20px', flexShrink: 0 }}>
        <Arc progress={0.62} />
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ fontSize: 11, color: T.purple, letterSpacing: 1.2, fontWeight: 600, marginBottom: 4 }}>WORK</div>
          <div style={{ fontSize: 68, fontWeight: 700, letterSpacing: -3, lineHeight: '68px', fontVariantNumeric: 'tabular-nums' }}>
            0:42
          </div>
          <div style={{ fontSize: 11, color: T.inkDim, marginTop: 4 }}>Round 3 · move 2 of 4</div>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>

        {/* ── Exercise card ── */}
        <div style={{ background: T.surface, borderRadius: 16, padding: 18, border: `1px solid ${T.rule}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 11, color: T.inkDim, marginBottom: 4 }}>Now</div>
              <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>Goblet squat</div>
              {/* Watch demo tap target */}
              <button
                onClick={() => setVideoOpen(v => !v)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 8,
                  background: videoOpen ? T.accentDim : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${videoOpen ? T.accent : T.rule}`,
                  borderRadius: 20, padding: '4px 10px 4px 8px',
                  cursor: 'pointer', fontFamily: T.font,
                }}
              >
                <div style={{
                  width: 18, height: 18, borderRadius: '50%',
                  background: videoOpen ? T.accent : T.inkMute,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <PlayIcon size={8} color={videoOpen ? T.bg : T.ink} />
                </div>
                <span style={{
                  fontSize: 11, fontWeight: 600,
                  color: videoOpen ? T.accent : T.inkDim,
                  letterSpacing: 0.2,
                }}>
                  {videoOpen ? 'Hide demo' : 'Watch demo'}
                </span>
              </button>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>
                12 <span style={{ fontSize: 13, color: T.inkDim, fontWeight: 500 }}>reps</span>
              </div>
              <div style={{ fontSize: 11, color: T.inkDim, marginTop: 2 }}>20 kg · tempo 3-1-2</div>
            </div>
          </div>

          {/* ── Video player (open state) ── */}
          {videoOpen && (
            <div style={{ marginTop: 14 }}>
              <div style={{ height: 1, background: T.rule, marginBottom: 14 }} />

              {/* Video thumbnail */}
              <div style={{
                borderRadius: 12, overflow: 'hidden', position: 'relative',
                background: '#0D1117', height: 160,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {/* Faux video frame — silhouette figure */}
                <svg width="80" height="110" viewBox="0 0 80 110" fill="none" opacity={0.18}>
                  {/* head */}
                  <circle cx="40" cy="12" r="10" fill={T.ink} />
                  {/* torso */}
                  <rect x="28" y="24" width="24" height="30" rx="6" fill={T.ink} />
                  {/* squat legs */}
                  <path d="M28 54 L14 90 L22 90 L36 60 Z" fill={T.ink} />
                  <path d="M52 54 L66 90 L58 90 L44 60 Z" fill={T.ink} />
                  {/* arms */}
                  <path d="M28 30 L10 52 L16 56 L32 38 Z" fill={T.ink} />
                  <path d="M52 30 L70 52 L64 56 L48 38 Z" fill={T.ink} />
                  {/* dumbbell */}
                  <rect x="14" y="50" width="52" height="6" rx="3" fill={T.accent} opacity={0.7} />
                  <rect x="10" y="46" width="10" height="14" rx="3" fill={T.accent} opacity={0.5} />
                  <rect x="60" y="46" width="10" height="14" rx="3" fill={T.accent} opacity={0.5} />
                </svg>

                {/* Play/pause overlay button */}
                <button
                  onClick={() => setPlaying(p => !p)}
                  style={{
                    position: 'absolute',
                    width: 44, height: 44, borderRadius: '50%',
                    background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
                    border: `1.5px solid rgba(255,255,255,0.15)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  {playing
                    ? <PauseIcon size={16} color={T.ink} />
                    : <PlayIcon size={14} color={T.ink} />
                  }
                </button>

                {/* Duration badge */}
                <div style={{
                  position: 'absolute', bottom: 8, right: 10,
                  fontSize: 10, fontWeight: 600, color: T.ink,
                  background: 'rgba(0,0,0,0.6)', borderRadius: 4, padding: '2px 6px',
                }}>
                  0:18 / 0:32
                </div>

                {/* Speed badge */}
                <div style={{
                  position: 'absolute', top: 8, right: 10,
                  fontSize: 10, fontWeight: 700, color: T.accent,
                  background: T.accentDim, border: `1px solid rgba(255,192,3,0.3)`,
                  borderRadius: 4, padding: '2px 6px',
                }}>
                  1×
                </div>

                {/* Label */}
                <div style={{
                  position: 'absolute', top: 8, left: 10,
                  fontSize: 10, fontWeight: 600, color: T.ink,
                  background: 'rgba(0,0,0,0.55)', borderRadius: 4, padding: '2px 6px',
                }}>
                  Goblet squat
                </div>
              </div>

              {/* Scrub bar */}
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  flex: 1, height: 3, background: T.rule, borderRadius: 2, position: 'relative',
                }}>
                  {/* Filled progress */}
                  <div style={{
                    position: 'absolute', left: 0, top: 0, bottom: 0,
                    width: '56%', background: T.accent, borderRadius: 2,
                  }} />
                  {/* Scrub head */}
                  <div style={{
                    position: 'absolute', top: '50%', left: '56%',
                    transform: 'translate(-50%, -50%)',
                    width: 10, height: 10, borderRadius: '50%',
                    background: T.accent,
                    boxShadow: `0 0 6px rgba(255,192,3,0.5)`,
                  }} />
                </div>
              </div>

              {/* Speed options */}
              <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                <span style={{ fontSize: 10, color: T.inkDim, alignSelf: 'center', marginRight: 2 }}>Speed</span>
                {['0.5×', '0.75×', '1×', '1.5×'].map(s => (
                  <button key={s} style={{
                    fontSize: 10, fontWeight: 600,
                    padding: '3px 8px', borderRadius: 6,
                    background: s === '1×' ? T.accentDim : 'transparent',
                    color: s === '1×' ? T.accent : T.inkDim,
                    border: `1px solid ${s === '1×' ? 'rgba(255,192,3,0.3)' : T.rule}`,
                    cursor: 'pointer', fontFamily: T.font,
                  }}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {/* Divider + up next */}
          <div style={{ height: 1, background: T.rule, margin: '14px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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

        {/* ── Action row ── */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{
            flex: 1, background: T.surface, color: T.ink,
            border: `1px solid ${T.rule}`,
            padding: '13px 0', fontSize: 12, fontWeight: 500,
            borderRadius: 12, cursor: 'pointer', fontFamily: T.font,
          }}>Swap move</button>
          <button style={{
            flex: 1, background: T.surface, color: T.inkDim,
            border: `1px solid ${T.rule}`,
            padding: '13px 0', fontSize: 12, fontWeight: 500,
            borderRadius: 12, cursor: 'pointer', fontFamily: T.font,
          }}>Skip</button>
        </div>

        {/* ── CTA ── */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{
            width: 56, background: T.surface, color: T.ink,
            border: `1px solid ${T.rule}`,
            padding: '17px 0', fontSize: 13, fontWeight: 600,
            borderRadius: 12, cursor: 'pointer', fontFamily: T.font,
          }}>II</button>
          <button style={{
            flex: 1, background: T.accent, color: T.bg,
            border: 'none',
            padding: '17px 0', fontSize: 14, fontWeight: 700,
            borderRadius: 12, cursor: 'pointer', fontFamily: T.font,
          }}>
            Done — next move
          </button>
        </div>

      </div>
    </div>
  );
}
