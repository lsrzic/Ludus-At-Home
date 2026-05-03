import React from 'react';

const T = {
  bone: '#F4EFE6',
  paper: '#EBE5DA',
  ink: '#15110C',
  inkDim: '#5C544A',
  rule: '#1F1B16',
  ruleDim: 'rgba(31,27,22,0.18)',
  crimson: '#B5261D',
  serif: "'Cormorant Garamond', 'Times New Roman', serif",
  sans: "'Inter', system-ui, sans-serif",
};

const W = 390;
const H = 844;

export default function Profile() {
  const settings = [
    ['Edit profile', 'Goals, equipment, schedule'],
    ['Exercise catalog', '142 movements'],
    ['My saved sets', '8 sets'],
    ['Coach sets', 'Browse the library'],
    ['Notifications', 'Daily reminder · 6:30 AM'],
    ['Sign out', ''],
  ];

  return (
    <div style={{
      width: W, minHeight: H, background: T.bone, color: T.ink,
      fontFamily: T.sans, position: 'relative', overflow: 'hidden',
      padding: '64px 24px 32px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <span style={{ fontFamily: T.serif, fontSize: 22, letterSpacing: -0.5 }}>Profile.</span>
        <span style={{ fontSize: 11, letterSpacing: 2, color: T.inkDim }}>EDIT</span>
      </div>

      {/* Member */}
      <div style={{ borderTop: `1px solid ${T.rule}`, paddingTop: 20, marginBottom: 28 }}>
        <div style={{ fontSize: 10, letterSpacing: 3, color: T.crimson, marginBottom: 8 }}>MEMBER NO. 02145</div>
        <div style={{ fontFamily: T.serif, fontSize: 52, lineHeight: '48px', fontWeight: 500, letterSpacing: -1.5, marginBottom: 6 }}>
          Athlete
        </div>
        <div style={{ fontFamily: T.serif, fontSize: 52, lineHeight: '48px', fontStyle: 'italic', fontWeight: 400, letterSpacing: -1.5, marginBottom: 14 }}>
          Solis.
        </div>
        <div style={{ fontSize: 12, color: T.inkDim }}>athlete@ludus.fit · joined Mar 2025</div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', borderTop: `1px solid ${T.rule}`, borderBottom: `1px solid ${T.rule}`, marginBottom: 28 }}>
        {[['47','SESSIONS'], ['12','STREAK'], ['18.4','TONS LIFTED']].map(([n, l], i) => (
          <div key={i} style={{
            flex: 1, padding: '18px 12px',
            borderLeft: i ? `1px solid ${T.ruleDim}` : 'none',
          }}>
            <div style={{ fontFamily: T.serif, fontSize: 38, lineHeight: '34px', fontWeight: 500, letterSpacing: -1 }}>{n}</div>
            <div style={{ fontSize: 9, letterSpacing: 2, color: T.inkDim, marginTop: 6 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Plan */}
      <div style={{ background: T.paper, padding: 18, marginBottom: 28, borderTop: `2px solid ${T.crimson}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 10, letterSpacing: 3, color: T.crimson, fontWeight: 600 }}>PRO · ACTIVE</span>
          <span style={{ fontSize: 10, letterSpacing: 2, color: T.inkDim }}>$14 / MO</span>
        </div>
        <div style={{ fontFamily: T.serif, fontSize: 20, fontWeight: 500, letterSpacing: -0.4 }}>
          Renews Apr 12. Manage billing.
        </div>
      </div>

      {/* Settings */}
      <div style={{ fontSize: 10, letterSpacing: 3, color: T.inkDim, marginBottom: 4 }}>SETTINGS</div>
      <div>
        {settings.map(([title, sub], i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '14px 0', borderBottom: `1px solid ${T.ruleDim}`,
          }}>
            <div>
              <div style={{ fontFamily: T.serif, fontSize: 20, fontWeight: 500, lineHeight: '22px' }}>{title}</div>
              {sub && <div style={{ fontSize: 11, color: T.inkDim, marginTop: 2 }}>{sub}</div>}
            </div>
            <span style={{ fontSize: 16, color: T.inkDim }}>→</span>
          </div>
        ))}
      </div>
    </div>
  );
}
