import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

function Field({ label, placeholder, type = 'text' }: { label: string; placeholder: string; type?: string }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.5, marginBottom: 6 }}>{label}</div>
      <div style={{
        background: T.surface, border: `1px solid ${T.rule}`, borderRadius: 12,
        padding: '14px 16px', fontSize: 14, color: type === 'password' ? T.inkMute : T.inkDim,
      }}>
        {type === 'password' ? '••••••••••' : placeholder}
      </div>
    </div>
  );
}

function BackArrow() {
  return (
    <div style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 6 }}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M10 3L5 8L10 13" stroke={T.inkDim} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span style={{ fontSize: 13, color: T.inkDim }}>Back to sign in</span>
    </div>
  );
}

export default function ForgotPassword() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ flex: 1, padding: '72px 24px 32px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 11, color: T.accent, letterSpacing: 1, fontWeight: 500, marginBottom: 10 }}>
          LUDUS · ARENA
        </div>
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.5, marginBottom: 6 }}>
          Reset password
        </div>
        <div style={{ fontSize: 13, color: T.inkDim, marginBottom: 36, lineHeight: '20px' }}>
          Enter your email and we'll send a reset code.
        </div>

        <BackArrow />

        <Field label="EMAIL" placeholder="you@example.com" />

        <div style={{ marginTop: 10 }}>
          <button style={{
            width: '100%', background: T.accent, color: T.bg, border: 'none',
            padding: '16px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
            fontFamily: T.font, letterSpacing: 0.2,
          }}>Send code</button>
        </div>

        <div style={{ marginTop: 40, padding: '18px 16px', background: T.surface, border: `1px solid ${T.rule}`, borderRadius: 12 }}>
          <div style={{ fontSize: 11, color: T.accent, letterSpacing: 0.8, fontWeight: 500, marginBottom: 8 }}>NEXT STEP</div>
          <div style={{ fontSize: 13, color: T.inkDim, lineHeight: '20px' }}>
            Check your inbox for a 6-digit code. You'll then set a new password on the next screen.
          </div>
        </div>
      </div>

      <div style={{ padding: '0 24px 48px', textAlign: 'center' }}>
        <span style={{ fontSize: 13, color: T.inkDim }}>Remembered it? </span>
        <span style={{ fontSize: 13, color: T.accent, fontWeight: 500 }}>Sign in</span>
      </div>
    </div>
  );
}
