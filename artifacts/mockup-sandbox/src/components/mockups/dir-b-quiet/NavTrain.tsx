import React from 'react';
import BottomNavBar from './_BottomNavBar';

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

function Chips({ items, selected, usePurple = false }: { items: string[]; selected: string[]; usePurple?: boolean }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {items.map(i => {
        const sel = selected.includes(i);
        return (
          <div key={i} style={{
            padding: '8px 12px',
            background: sel ? (usePurple ? T.purpleDim : T.accentDim) : T.surface,
            border: `1px solid ${sel ? (usePurple ? T.purple : T.accent) : 'transparent'}`,
            color: sel ? (usePurple ? T.purple : T.accent) : T.ink,
            borderRadius: 999, fontSize: 12, fontWeight: 500,
          }}>{i}</div>
        );
      })}
    </div>
  );
}

export default function NavTrain() {
  return (
    <div style={{
      width: W, height: H, background: T.bg, color: T.ink,
      fontFamily: T.font, overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ flex: 1, padding: '60px 24px 16px', overflowY: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span style={{ fontSize: 12, color: T.inkDim }}>Cancel</span>
          <span style={{ fontSize: 13, fontWeight: 600 }}>New session</span>
          <span style={{ fontSize: 12, color: T.inkMute }}>—</span>
        </div>

        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.5, marginBottom: 4 }}>Build your session</div>
        <div style={{ fontSize: 13, color: T.inkDim, marginBottom: 20, lineHeight: '20px' }}>
          Tell Coach L what you want today.
        </div>

        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>FORMAT</div>
          <Chips items={['Strength', 'Conditioning', 'Tabata', 'Mobility', 'Mixed']} selected={['Strength']} />
        </div>

        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>DURATION</div>
          <div style={{ background: T.surface, padding: '14px 16px', borderRadius: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: -0.5, color: T.accent }}>35<span style={{ fontSize: 12, color: T.inkDim, marginLeft: 4, fontWeight: 500 }}>min</span></span>
              <span style={{ fontSize: 11, color: T.inkDim, alignSelf: 'flex-end' }}>15 — 60</span>
            </div>
            <div style={{ position: 'relative', height: 4, background: T.rule, borderRadius: 2 }}>
              <div style={{ position: 'absolute', left: 0, top: 0, height: 4, width: '44%', background: T.accent, borderRadius: 2 }} />
              <div style={{ position: 'absolute', left: '44%', top: -6, width: 16, height: 16, background: T.ink, borderRadius: 8, transform: 'translateX(-8px)' }} />
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 11, color: T.purple, letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>FOCUS</div>
          <Chips items={['Lower body', 'Upper push', 'Upper pull', 'Core', 'Posterior chain']} selected={['Lower body', 'Posterior chain']} usePurple />
        </div>

        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>EQUIPMENT</div>
          <Chips items={['Bodyweight', 'Dumbbells', 'Kettlebell', 'Barbell', 'Bands']} selected={['Dumbbells', 'Kettlebell']} />
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 8 }}>
          <button style={{
            width: '100%', background: T.accent, color: T.bg, border: 'none',
            padding: '14px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
            fontFamily: T.font,
          }}>Generate session</button>
          <div style={{ fontSize: 11, color: T.inkDim, textAlign: 'center', marginTop: 8 }}>
            Free plan · 2 generations left this week
          </div>
        </div>
      </div>

      <div style={{ flexShrink: 0 }}>
        <BottomNavBar activeTab="train" />
      </div>
    </div>
  );
}
