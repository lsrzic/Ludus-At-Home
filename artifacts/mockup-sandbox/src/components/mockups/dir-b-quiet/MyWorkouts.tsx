import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

const sets = [
  { name: 'Tuesday Tabata', format: 'Tabata', rounds: 8, published: false },
  { name: 'Kettlebell AMRAP', format: 'AMRAP', rounds: 4, published: false },
  { name: 'Power Complex', format: 'Strength', rounds: 6, published: false },
  { name: 'Core Finisher', format: 'Tabata', rounds: 4, published: false },
  { name: 'Cardio Blast', format: 'Conditioning', rounds: 8, published: false },
];

export default function MyWorkouts() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 0 100px', overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px 20px',
      }}>
        <span style={{ fontSize: 12, color: T.inkDim }}>‹ Back</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>My workouts</span>
        <span style={{ fontSize: 12, color: T.accent }}>+ New</span>
      </div>

      <div style={{ padding: '0 24px 16px' }}>
        <div style={{ fontSize: 13, color: T.inkDim, lineHeight: '19px' }}>
          Your saved workout sets. Run them directly or use them as templates.
        </div>
      </div>

      <div style={{ padding: '0 24px' }}>
        <div style={{ background: T.surface, borderRadius: 14, overflow: 'hidden' }}>
          {sets.map((s, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center',
              padding: '16px 16px', borderTop: i ? `1px solid ${T.rule}` : 'none',
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>{s.name}</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{
                    fontSize: 10, fontWeight: 500, color: T.accent,
                    background: T.accentDim, padding: '2px 8px', borderRadius: 999,
                  }}>{s.format}</span>
                  <span style={{ fontSize: 11, color: T.inkDim }}>{s.rounds} rounds</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <div style={{
                  background: T.accent, color: T.bg, fontSize: 11, fontWeight: 700,
                  padding: '7px 14px', borderRadius: 8,
                }}>Run</div>
                <div style={{
                  background: T.bg, color: T.inkDim, fontSize: 11, fontWeight: 500,
                  padding: '7px 10px', borderRadius: 8, border: `1px solid ${T.rule}`,
                }}>···</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
