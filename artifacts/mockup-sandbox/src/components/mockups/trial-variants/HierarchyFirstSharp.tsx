import React, { useEffect, useState } from 'react';
import { T } from '../dir-b-quiet/_theme';

const PERKS = [
  { icon: '⚡', label: 'Unlimited AI-generated plans', sub: 'Tuned to your readiness daily' },
  { icon: '🧠', label: 'Coach L — your AI coach', sub: 'Briefings, advice, real-time feedback' },
  { icon: '📈', label: 'Full progress tracking', sub: 'Strength, volume, and recovery trends' },
  { icon: '🔒', label: 'Cancel anytime', sub: 'No lock-in. No questions asked.' },
];

export function HierarchyFirstSharp() {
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
      boxSizing: 'border-box',
    }}>
      <style>{`
        @keyframes hfs-up { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
        .hfs-in { opacity:0; animation: hfs-up 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
        .hfs-d1 { animation-delay: 0.06s; }
        .hfs-d2 { animation-delay: 0.14s; }
        .hfs-d3 { animation-delay: 0.22s; }
        .hfs-d4 { animation-delay: 0.30s; }
        .hfs-perk:hover { background: rgba(255,255,255,0.03); }
        .hfs-cta:hover { filter: brightness(1.07); }
        .hfs-cta:active { transform: scale(0.974); }
      `}</style>

      {/* ── Radial glow ── */}
      <div style={{
        position: 'absolute', top: -40, left: '50%', transform: 'translateX(-50%)',
        width: 440, height: 280,
        background: 'radial-gradient(ellipse at 50% 20%, rgba(255,192,3,0.10) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ flex: 1, padding: '60px 24px 0', display: 'flex', flexDirection: 'column' }}>

        {/* ── Hero ── */}
        <div className={`hfs-in hfs-d1`} style={{ marginBottom: 32 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            background: T.accentDim,
            border: `1px solid rgba(255,192,3,0.28)`,
            borderRadius: 20, padding: '4px 12px', marginBottom: 20,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: T.accent }} />
            <span style={{ fontSize: 10, fontWeight: 700, color: T.accent, letterSpacing: 2 }}>
              LIMITED ACCESS
            </span>
          </div>

          <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: -1.2, lineHeight: 1.05, marginBottom: 10 }}>
            7 days<br />
            <span style={{ color: T.accent }}>on us.</span>
          </div>

          <div style={{ fontSize: 14, color: T.inkDim, lineHeight: '22px' }}>
            Then just <span style={{ color: T.ink, fontWeight: 600 }}>$9.99 / month</span>.
            Your plan adapts every session — no two workouts are the same.
          </div>
        </div>

        {/* ── Hairline ── */}
        <div style={{ height: 1, background: T.rule, marginBottom: 24 }} />

        {/* ── Perks ── */}
        <div className="hfs-in hfs-d2" style={{
          background: T.surface,
          borderRadius: 16,
          border: `1px solid ${T.rule}`,
          overflow: 'hidden',
          marginBottom: 28,
        }}>
          {PERKS.map((p, i) => (
            <div key={i} className="hfs-perk" style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '14px 16px',
              borderTop: i === 0 ? 'none' : `1px solid ${T.rule}`,
              transition: 'background 0.15s',
              cursor: 'default',
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                background: T.accentDim,
                border: `1px solid rgba(255,192,3,0.22)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16,
              }}>{p.icon}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: T.ink }}>{p.label}</div>
                <div style={{ fontSize: 11, color: T.inkDim, marginTop: 2 }}>{p.sub}</div>
              </div>
              <div style={{ fontSize: 14, color: T.inkMute, flexShrink: 0 }}>›</div>
            </div>
          ))}
        </div>

        {/* ── Social proof ── */}
        <div className="hfs-in hfs-d3" style={{
          display: 'flex', alignItems: 'center', gap: 10,
          marginBottom: 28,
        }}>
          <div style={{ display: 'flex' }}>
            {['#A07830','#7B5E20','#C8A040'].map((c, i) => (
              <div key={i} style={{
                width: 24, height: 24, borderRadius: '50%',
                background: c,
                border: `2px solid ${T.bg}`,
                marginLeft: i === 0 ? 0 : -8,
              }} />
            ))}
          </div>
          <div>
            <span style={{ fontSize: 12, color: T.inkDim }}>
              Joined by <span style={{ color: T.ink, fontWeight: 600 }}>4,200+ athletes</span> this month
            </span>
          </div>
        </div>

      </div>

      {/* ── Fixed CTA ── */}
      <div className="hfs-in hfs-d4" style={{
        padding: '12px 24px 40px',
        background: `linear-gradient(to top, ${T.bg} 70%, transparent)`,
        display: 'flex', flexDirection: 'column', gap: 8,
      }}>
        <div style={{
          textAlign: 'center', marginBottom: 8,
          fontSize: 11, color: T.inkDim, letterSpacing: 0.3,
        }}>
          $0 today · $9.99 / mo after 7 days · cancel anytime
        </div>

        <button className="hfs-cta" style={{
          width: '100%', height: 56,
          background: `linear-gradient(135deg, #C88A28 0%, ${T.accent} 50%, #C88A28 100%)`,
          color: '#0A0A0A', border: 'none',
          fontSize: 14, fontWeight: 800, letterSpacing: 3,
          borderRadius: 14, cursor: 'pointer',
          fontFamily: T.font,
          boxShadow: '0 4px 24px rgba(255,192,3,0.28)',
          transition: 'filter 0.15s, transform 0.15s',
        }}>
          START FREE TRIAL
        </button>

        <button style={{
          width: '100%', background: 'transparent', color: T.inkDim, border: 'none',
          padding: '8px 0', fontSize: 12, fontWeight: 500, cursor: 'pointer',
          fontFamily: T.font,
        }}>
          Continue without trial
        </button>

        <div style={{
          fontSize: 10, color: T.inkMute, textAlign: 'center', lineHeight: '16px', marginTop: 2,
        }}>
          Subscription renews automatically. Cancel anytime.<br />
          By continuing you agree to our Terms of Service.
        </div>
      </div>
    </div>
  );
}
