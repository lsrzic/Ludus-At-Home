import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

function OptionRow({ label, selected, options, active }: { label: string; selected: string; options: string[]; active: string }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.8, fontWeight: 500, marginBottom: 8 }}>{label}</div>
      <div style={{ background: T.surface, borderRadius: 12, overflow: 'hidden' }}>
        {options.map((o, i) => (
          <div key={o} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '14px 16px', borderTop: i ? `1px solid ${T.rule}` : 'none',
          }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{o}</span>
            <div style={{
              width: 18, height: 18, borderRadius: 9,
              border: `1.5px solid ${o === active ? T.accent : T.inkMute}`,
              background: o === active ? T.accent : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {o === active && <div style={{ width: 6, height: 6, borderRadius: 3, background: T.bg }} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function EditProfile() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, overflow: 'hidden', display: 'flex', flexDirection: 'column',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '60px 24px 20px',
      }}>
        <span style={{ fontSize: 12, color: T.inkDim }}>‹ Back</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Edit profile</span>
        <span style={{ fontSize: 12, color: T.accent, fontWeight: 500 }}>Save</span>
      </div>

      <div style={{ flex: 1, padding: '0 24px 32px', overflowY: 'hidden' }}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.8, fontWeight: 500, marginBottom: 8 }}>NAME</div>
          <div style={{
            background: T.surface, border: `1px solid ${T.rule}`, borderRadius: 12,
            padding: '14px 16px', fontSize: 14, color: T.ink,
          }}>Alex Solis</div>
        </div>

        <OptionRow
          label="PRIMARY GOAL"
          selected="Build strength"
          active="Build strength"
          options={['Build strength', 'Get lean', 'Build endurance', 'Wellness & mobility']}
        />

        <OptionRow
          label="TRAINING LEVEL"
          selected="Some weeks"
          active="Some weeks"
          options={['Just starting', 'Some weeks', 'Consistent trainer']}
        />

        <OptionRow
          label="EQUIPMENT ACCESS"
          selected="Basic (dumbbells + bands)"
          active="Basic (dumbbells + bands)"
          options={['Bodyweight only', 'Basic (dumbbells + bands)', 'Full gym']}
        />
      </div>
    </div>
  );
}
