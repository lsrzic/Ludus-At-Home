import React from 'react';
import BottomNavBar from './_BottomNavBar';

const T = {
  bg: '#0B0E12',
  surface: '#13171D',
  surface2: '#1A1F26',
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

function Section({ label, children, purple = false }: { label: string; children: React.ReactNode; purple?: boolean }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ fontSize: 11, color: purple ? T.purple : T.inkDim, letterSpacing: 1, fontWeight: 500, marginBottom: 10 }}>{label}</div>
      {children}
    </div>
  );
}

function Chips({ items, selected, usePurple = false }: { items: string[]; selected: string[]; usePurple?: boolean }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {items.map(i => {
        const sel = selected.includes(i);
        const bg = sel ? (usePurple ? T.purpleDim : T.accentDim) : T.surface;
        const border = sel ? (usePurple ? T.purple : T.accent) : 'transparent';
        const color = sel ? (usePurple ? T.purple : T.accent) : T.ink;
        return (
          <div key={i} style={{
            padding: '9px 14px',
            background: bg, border: `1px solid ${border}`,
            color, borderRadius: 999, fontSize: 12, fontWeight: 500,
          }}>{i}</div>
        );
      })}
    </div>
  );
}

export default function Generate() {
  return (
    <div style={{
      width: W, height: H, background: T.bg, color: T.ink,
      fontFamily: T.font, display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
    <div style={{ flex: 1, overflowY: 'auto', padding: '60px 24px 24px', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <span style={{ fontSize: 12, color: T.inkDim }}>Cancel</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>New session</span>
        <span style={{ fontSize: 12, color: T.inkMute }}>—</span>
      </div>

      <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.5, marginBottom: 6 }}>Build your session</div>
      <div style={{ fontSize: 13, color: T.inkDim, marginBottom: 24, lineHeight: '20px' }}>
        Tell Coach L what you want today. We'll generate a plan in seconds.
      </div>

      <Section label="FORMAT">
        <Chips items={['Strength', 'Conditioning', 'Tabata', 'Mobility', 'Mixed']} selected={['Strength']} />
      </Section>

      <Section label="DURATION">
        <div style={{ background: T.surface, padding: '16px 18px', borderRadius: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.5, color: T.accent }}>35<span style={{ fontSize: 13, color: T.inkDim, marginLeft: 4, fontWeight: 500 }}>min</span></span>
            <span style={{ fontSize: 11, color: T.inkDim, alignSelf: 'flex-end' }}>15 — 60</span>
          </div>
          <div style={{ position: 'relative', height: 4, background: T.rule, borderRadius: 2 }}>
            <div style={{ position: 'absolute', left: 0, top: 0, height: 4, width: '44%', background: T.accent, borderRadius: 2 }} />
            <div style={{ position: 'absolute', left: '44%', top: -6, width: 16, height: 16, background: T.ink, borderRadius: 8, transform: 'translateX(-8px)' }} />
          </div>
        </div>
      </Section>

      <Section label="FOCUS" purple>
        <Chips items={['Lower body', 'Upper push', 'Upper pull', 'Core', 'Posterior chain']} selected={['Lower body', 'Posterior chain']} usePurple />
      </Section>

      <Section label="EQUIPMENT">
        <Chips items={['Bodyweight', 'Dumbbells', 'Kettlebell', 'Barbell', 'Bands']} selected={['Dumbbells', 'Kettlebell']} />
      </Section>

      <div style={{ marginTop: 'auto', paddingTop: 12 }}>
        <button style={{
          width: '100%', background: T.accent, color: T.bg, border: 'none',
          padding: '15px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>Generate session</button>
        <div style={{ fontSize: 11, color: T.inkDim, textAlign: 'center', marginTop: 10 }}>
          Free plan · 2 generations left this week
        </div>
      </div>
    </div>
    <BottomNavBar activeTab="train" />
    </div>
  );
}
