import React from 'react';
import BottomNavBar, { type TabId } from './_BottomNavBar';

const T = {
  bg: '#0B0E12',
  surface: '#13171D',
  ink: '#E8ECEF',
  inkDim: '#7B848D',
  rule: '#1E242C',
  accent: '#FFC003',
  font: "'Inter', system-ui, sans-serif",
};

const STATES: { id: TabId; label: string }[] = [
  { id: 'home',     label: 'Home active' },
  { id: 'train',    label: 'Train active' },
  { id: 'progress', label: 'Progress active' },
  { id: 'profile',  label: 'Profile active' },
];

export default function BottomNavAllStates() {
  return (
    <div style={{
      width: 390,
      background: T.bg,
      fontFamily: T.font,
      padding: '32px 24px 32px',
      boxSizing: 'border-box',
    }}>
      <div style={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: 1.2,
        color: T.inkDim,
        marginBottom: 24,
      }}>
        BOTTOM NAV — ALL STATES
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {STATES.map(({ id, label }) => (
          <div key={id}>
            <div style={{
              fontSize: 10,
              color: T.inkDim,
              letterSpacing: 0.5,
              marginBottom: 6,
              paddingLeft: 2,
            }}>
              {label}
            </div>
            <div style={{
              borderRadius: 14,
              overflow: 'hidden',
              border: `1px solid ${T.rule}`,
            }}>
              <BottomNavBar activeTab={id} width={342} />
            </div>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: 28,
        padding: '14px 16px',
        background: T.surface,
        borderRadius: 12,
      }}>
        <div style={{ fontSize: 11, color: T.inkDim, lineHeight: '17px' }}>
          Dark translucent glass · hairline top border · accent colour active · dot indicator
        </div>
      </div>
    </div>
  );
}
