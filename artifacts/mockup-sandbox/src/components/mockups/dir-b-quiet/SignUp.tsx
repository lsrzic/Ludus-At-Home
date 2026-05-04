import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

function Field({ label, placeholder, type = 'text', hint }: { label: string; placeholder: string; type?: string; hint?: string }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.5, marginBottom: 6 }}>{label}</div>
      <div style={{
        background: T.surface, border: `1px solid ${T.rule}`, borderRadius: 12,
        padding: '14px 16px', fontSize: 14, color: type === 'password' ? T.inkMute : T.inkDim,
      }}>
        {type === 'password' ? '••••••••••' : placeholder}
      </div>
      {hint && (
        <div style={{ fontSize: 11, color: T.inkMute, marginTop: 5 }}>{hint}</div>
      )}
    </div>
  );
}

export default function SignUp() {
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
          Create account
        </div>
        <div style={{ fontSize: 13, color: T.inkDim, marginBottom: 36, lineHeight: '20px' }}>
          Begin your training journey.
        </div>

        <Field label="EMAIL" placeholder="you@example.com" />
        <Field
          label="PASSWORD"
          placeholder=""
          type="password"
          hint="At least 8 characters"
        />

        <div style={{ marginTop: 10, marginBottom: 28 }}>
          <button style={{
            width: '100%', background: T.accent, color: T.bg, border: 'none',
            padding: '16px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
            fontFamily: T.font, letterSpacing: 0.2,
          }}>Continue</button>
        </div>

        <div style={{
          padding: '14px 16px', background: T.surface, border: `1px solid ${T.rule}`,
          borderRadius: 12, fontSize: 12, color: T.inkMute, lineHeight: '18px',
        }}>
          Protected by CAPTCHA. By continuing you agree to our Terms of Service and Privacy Policy.
        </div>
      </div>

      <div style={{ padding: '0 24px 48px', textAlign: 'center' }}>
        <span style={{ fontSize: 13, color: T.inkDim }}>Already a member? </span>
        <span style={{ fontSize: 13, color: T.accent, fontWeight: 500 }}>Sign in</span>
      </div>
    </div>
  );
}
