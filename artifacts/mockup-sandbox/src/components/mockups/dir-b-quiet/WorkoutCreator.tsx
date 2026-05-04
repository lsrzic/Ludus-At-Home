import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

const FORMATS = [
  { label: 'Tabata', sub: '8 rounds · 20s/10s', pro: false },
  { label: 'Monsters', sub: 'Long descending sets', pro: true },
  { label: 'Pyramids', sub: 'Build up then down', pro: true },
  { label: 'AMRAPs', sub: 'As many rounds as possible', pro: true },
  { label: 'Circuits', sub: 'Station-based loops', pro: true },
];

const rounds = [
  { name: 'Goblet squat', cues: 'Chest tall, drive knees out', regressions: 'Bodyweight squat' },
  { name: 'Burpee', cues: 'Step instead of jump for easier', regressions: 'Up-down' },
  { name: 'Romanian deadlift', cues: 'Hinge at hips, soft knees', regressions: 'Good morning' },
  { name: 'Mountain climber', cues: 'Flat back, drive knee to chest', regressions: 'Step climber' },
];

export default function WorkoutCreator() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 0 32px', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px 16px',
      }}>
        <span style={{ fontSize: 12, color: T.inkDim }}>‹ Back</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Workout creator</span>
        <span style={{ fontSize: 12, color: T.accent, fontWeight: 500 }}>Save</span>
      </div>

      <div style={{ flex: 1, padding: '0 24px', overflowY: 'hidden' }}>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.8, fontWeight: 500, marginBottom: 8 }}>NAME</div>
          <div style={{
            background: T.surface, border: `1px solid ${T.rule}`, borderRadius: 12,
            padding: '13px 16px', fontSize: 14, color: T.ink,
          }}>Power Tabata</div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.8, fontWeight: 500, marginBottom: 8 }}>FORMAT</div>
          <div style={{ background: T.surface, borderRadius: 12, overflow: 'hidden' }}>
            {FORMATS.map((f, i) => (
              <div key={f.label} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', borderTop: i ? `1px solid ${T.rule}` : 'none',
                opacity: f.pro ? 0.5 : 1,
              }}>
                <div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{f.label}</span>
                    {f.pro && (
                      <span style={{
                        fontSize: 9, color: T.purple, background: T.purpleDim,
                        padding: '1px 6px', borderRadius: 999, fontWeight: 600,
                      }}>PRO</span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: T.inkDim, marginTop: 1 }}>{f.sub}</div>
                </div>
                {!f.pro && (
                  <div style={{
                    width: 18, height: 18, borderRadius: 9,
                    border: `1.5px solid ${T.accent}`,
                    background: i === 0 ? T.accent : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {i === 0 && <div style={{ width: 6, height: 6, borderRadius: 3, background: T.bg }} />}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.8, fontWeight: 500 }}>EXERCISES</div>
            <span style={{ fontSize: 12, color: T.accent }}>+ Add</span>
          </div>
          <div style={{ background: T.surface, borderRadius: 14, overflow: 'hidden' }}>
            {rounds.map((r, i) => (
              <div key={i} style={{
                padding: '13px 16px', borderTop: i ? `1px solid ${T.rule}` : 'none',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{r.name}</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span style={{ fontSize: 11, color: T.inkDim }}>⠿</span>
                    <span style={{ fontSize: 11, color: T.inkMute }}>✕</span>
                  </div>
                </div>
                <div style={{ fontSize: 11, color: T.inkDim }}>Cue: {r.cues}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '16px 24px 0' }}>
        <button style={{
          width: '100%', background: T.accent, color: T.bg, border: 'none',
          padding: '15px 0', fontSize: 14, fontWeight: 700, borderRadius: 12, cursor: 'pointer',
          fontFamily: T.font,
        }}>Publish set</button>
      </div>
    </div>
  );
}
