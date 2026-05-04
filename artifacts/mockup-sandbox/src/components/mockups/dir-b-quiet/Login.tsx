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

export default function Login() {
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
          Welcome back
        </div>
        <div style={{ fontSize: 13, color: T.inkDim, marginBottom: 36, lineHeight: '20px' }}>
          Sign in to enter the arena.
        </div>

        <Field label="EMAIL" placeholder="you@example.com" />
        <Field label="PASSWORD" placeholder="" type="password" />

        <div style={{ textAlign: 'right', marginBottom: 28, marginTop: -4 }}>
          <span style={{ fontSize: 12, color: T.purple }}>Forgot password?</span>
        </div>

        <button style={{
          width: '100%', background: T.accent, color: T.bg, border: 'none',
          padding: '16px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font, letterSpacing: 0.2,
        }}>Sign in</button>
      </div>

      <div style={{ padding: '0 24px 48px', textAlign: 'center' }}>
        <span style={{ fontSize: 13, color: T.inkDim }}>Don't have an account? </span>
        <span style={{ fontSize: 13, color: T.accent, fontWeight: 500 }}>Get started</span>
      </div>
    </div>
  );
}
