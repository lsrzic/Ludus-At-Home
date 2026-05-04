import React from 'react';

const T = {
  bg: '#0B0E12',
  surface: '#13171D',
  ink: '#E8ECEF',
  inkDim: '#7B848D',
  inkMute: '#4A5159',
  rule: '#1E242C',
  accent: '#FFC003',
  accentDim: 'rgba(255,192,3,0.18)',
  purple: '#9B72E8',
  purpleDim: 'rgba(155,114,232,0.18)',
  font: "'Inter', system-ui, sans-serif",
};

const W = 390, H = 844;

function Bar({ value }: { value: number }) {
  return (
    <div style={{ height: 4, background: T.rule, borderRadius: 4, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${value}%`, background: T.accent }} />
    </div>
  );
}

export default function Profile() {
  const settings = [
    ['Edit profile', 'Goals · equipment · schedule'],
    ['Exercise catalog', '142 movements'],
    ['My saved sets', '8'],
    ['Coach sets', 'Browse library'],
    ['Notifications', 'On · 6:30 AM'],
    ['Sign out', ''],
  ];

  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 24px 32px', overflow: 'hidden',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Profile</span>
        <span style={{ fontSize: 12, color: T.inkDim }}>Edit</span>
      </div>

      {/* Member */}
      <div style={{ marginBottom: 28 }}>
        <div style={{
          width: 60, height: 60, borderRadius: 60, background: T.surface,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, fontWeight: 600, marginBottom: 14, border: `1px solid ${T.rule}`,
        }}>A</div>
        <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.5 }}>Athlete Solis</div>
        <div style={{ fontSize: 12, color: T.inkDim, marginTop: 4 }}>
          athlete@ludus.fit · <span style={{ color: T.purple }}>Pro member</span>
        </div>
      </div>

      {/* Stats with bars */}
      <div style={{ background: T.surface, borderRadius: 16, padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 11, color: T.inkDim, marginBottom: 14 }}>Last 30 days</div>
        {[
          ['Sessions', '23 / 25', 92],
          ['Volume', '18.4 t', 78],
          ['Avg readiness', '88', 88],
          ['Streak', '12 days', 60],
        ].map(([label, value, pct], i) => (
          <div key={i} style={{ marginBottom: i === 3 ? 0 : 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: T.inkDim }}>{label}</span>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{value}</span>
            </div>
            <Bar value={pct as number} />
          </div>
        ))}
      </div>

      {/* Plan */}
      <div style={{
        background: T.surface, borderRadius: 16, padding: 18, marginBottom: 24,
        border: `1px solid ${T.purpleDim}`,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 11, color: T.purple, fontWeight: 500 }}>Pro · Active</span>
          <span style={{ fontSize: 11, color: T.inkDim }}>$14 / mo</span>
        </div>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>Renews April 12</div>
        <div style={{ fontSize: 11, color: T.inkDim }}>Manage billing in Settings</div>
      </div>

      <div style={{ fontSize: 11, color: T.inkDim, marginBottom: 6, paddingLeft: 4 }}>Settings</div>
      <div style={{ background: T.surface, borderRadius: 16, overflow: 'hidden' }}>
        {settings.map(([title, sub], i) => (
          <div key={i} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '14px 16px',
            borderTop: i ? `1px solid ${T.rule}` : 'none',
          }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{title}</div>
              {sub && <div style={{ fontSize: 11, color: T.inkDim, marginTop: 2 }}>{sub}</div>}
            </div>
            <span style={{ fontSize: 14, color: T.inkMute }}>›</span>
          </div>
        ))}
      </div>
    </div>
  );
}
