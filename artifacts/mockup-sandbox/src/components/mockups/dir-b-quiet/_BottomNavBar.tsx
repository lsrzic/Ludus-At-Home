import React from 'react';

const T = {
  bg: '#0B0E12',
  ink: '#E8ECEF',
  inkDim: '#7B848D',
  accent: '#FFC003',
  font: "'Inter', system-ui, sans-serif",
};

export type TabId = 'home' | 'train' | 'progress' | 'profile';

function IconHome({ color }: { color: string }) {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  );
}

function IconTrain({ color }: { color: string }) {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function IconProgress({ color }: { color: string }) {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function IconProfile({ color }: { color: string }) {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}

const TABS: { id: TabId; label: string; Icon: React.FC<{ color: string }> }[] = [
  { id: 'home',     label: 'Home',     Icon: IconHome },
  { id: 'train',    label: 'Train',    Icon: IconTrain },
  { id: 'progress', label: 'Progress', Icon: IconProgress },
  { id: 'profile',  label: 'Profile',  Icon: IconProfile },
];

interface BottomNavBarProps {
  activeTab: TabId;
  width?: number;
}

export default function BottomNavBar({ activeTab, width = 390 }: BottomNavBarProps) {
  return (
    <div style={{
      width,
      height: 72,
      background: 'rgba(11,14,18,0.92)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(255,255,255,0.07)',
      display: 'flex',
      alignItems: 'flex-start',
      fontFamily: T.font,
      boxSizing: 'border-box',
      position: 'relative',
    }}>
      {TABS.map(({ id, label, Icon }) => {
        const active = id === activeTab;
        const tint = active ? T.accent : T.inkDim;
        return (
          <div key={id} style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: 10,
            gap: 3,
            position: 'relative',
          }}>
            {active && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 28,
                height: 2,
                borderRadius: '0 0 2px 2px',
                background: T.accent,
                boxShadow: `0 0 8px rgba(255,192,3,0.6)`,
              }} />
            )}
            <Icon color={tint} />
            <span style={{
              fontSize: 10,
              fontWeight: active ? 600 : 400,
              color: tint,
              letterSpacing: 0.1,
              lineHeight: '12px',
            }}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}
