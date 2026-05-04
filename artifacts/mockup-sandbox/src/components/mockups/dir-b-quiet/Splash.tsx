import React from 'react';

const T = {
  bg: '#0B0E12',
  ink: '#E8ECEF',
  inkDim: '#7B848D',
  rule: '#1E242C',
  accent: '#FFC003',
  purple: '#9B72E8',
  font: "'Inter', system-ui, sans-serif",
};

const logoUrl = import.meta.env.BASE_URL.replace(/\/$/, '') + '/ludus-logo.png';

export default function Splash() {
  return (
    <div style={{
      width: '100%', minHeight: '100vh', background: T.bg, color: T.ink,
      fontFamily: T.font, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px' }}>
        <img
          src={logoUrl}
          alt="Ludus Magnus"
          style={{ width: 260, height: 'auto', marginBottom: 32, filter: 'drop-shadow(0 0 24px rgba(255,192,3,0.25))' }}
        />
        <div style={{ fontSize: 13, color: T.inkDim, letterSpacing: 0.3, textAlign: 'center' }}>
          Train with intent.
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '0 24px 48px' }}>
        <button style={{
          width: '100%', background: T.accent, color: T.bg, border: 'none',
          padding: '16px 0', fontSize: 15, fontWeight: 700, borderRadius: 14, cursor: 'pointer',
          fontFamily: T.font, letterSpacing: 0.2,
        }}>Get started</button>
        <button style={{
          width: '100%', background: 'transparent', color: T.inkDim, border: 'none',
          padding: '14px 0', fontSize: 13, fontWeight: 500, cursor: 'pointer',
          fontFamily: T.font,
        }}>I have an account</button>
      </div>
    </div>
  );
}
