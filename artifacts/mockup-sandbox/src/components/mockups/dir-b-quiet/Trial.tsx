import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

const PERKS = [
  { icon: '⚡', title: 'Unlimited workouts', desc: 'Access every session, every day' },
  { icon: '🎯', title: 'AI-personalized plans', desc: 'Adapts to your goals and progress' },
  { icon: '📈', title: 'Performance tracking', desc: 'Watch your stats climb week over week' },
  { icon: '🏆', title: 'Champion programs', desc: 'Elite training methods, zero fluff' },
];

export default function Trial() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 24px 32px', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ textAlign: 'right', marginBottom: 24 }}>
        <span style={{ fontSize: 12, color: T.inkDim }}>Maybe later</span>
      </div>

      <div style={{ fontSize: 11, color: T.accent, letterSpacing: 1, fontWeight: 500, marginBottom: 10 }}>
        LUDUS PRO
      </div>
      <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.5, marginBottom: 6 }}>
        Train without limits.
      </div>
      <div style={{ fontSize: 13, color: T.inkDim, marginBottom: 28, lineHeight: '20px' }}>
        7-day free trial, then just $14/month. Cancel anytime.
      </div>

      <div style={{ marginBottom: 24 }}>
        {PERKS.map((p, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'flex-start', gap: 16,
            padding: '14px 0',
            borderTop: i ? `1px solid ${T.rule}` : 'none',
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: T.surface, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: 16, flexShrink: 0,
            }}>{p.icon}</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{p.title}</div>
              <div style={{ fontSize: 12, color: T.inkDim }}>{p.desc}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 'auto' }}>
        <div style={{
          background: T.surface, borderRadius: 14, padding: '16px 20px', marginBottom: 14,
          border: `1px solid ${T.accentDim}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Ludus Pro · Monthly</div>
            <div style={{ fontSize: 11, color: T.inkDim, marginTop: 2 }}>7 days free, then billed monthly</div>
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.5, color: T.accent }}>
            $14<span style={{ fontSize: 12, color: T.inkDim, fontWeight: 500 }}>/mo</span>
          </div>
        </div>

        <button style={{
          width: '100%', background: T.accent, color: T.bg, border: 'none',
          padding: '16px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font, letterSpacing: 0.2,
        }}>Start free trial</button>

        <div style={{ fontSize: 11, color: T.inkDim, textAlign: 'center', marginTop: 12 }}>
          Restore purchases
        </div>
      </div>
    </div>
  );
}
