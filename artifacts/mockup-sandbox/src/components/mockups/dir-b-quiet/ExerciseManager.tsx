import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

const exercises = {
  strength: [
    { name: 'Goblet squat', equip: 'Kettlebell', diff: 2 },
    { name: 'Romanian deadlift', equip: 'Dumbbells', diff: 2 },
    { name: 'Hip thrust', equip: 'Bodyweight', diff: 1 },
    { name: 'Bulgarian split squat', equip: 'Dumbbells', diff: 3 },
  ],
  cardio: [
    { name: 'Burpee', equip: 'Bodyweight', diff: 3 },
    { name: 'Jump rope', equip: 'Jump rope', diff: 1 },
    { name: 'Mountain climber', equip: 'Bodyweight', diff: 2 },
  ],
};

function Dots({ count }: { count: number }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1, 2, 3].map(i => (
        <div key={i} style={{ width: 5, height: 5, borderRadius: 5, background: i <= count ? T.accent : T.rule }} />
      ))}
    </div>
  );
}

export default function ExerciseManager() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 0 100px', overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px 16px',
      }}>
        <span style={{ fontSize: 12, color: T.inkDim }}>‹ Back</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Exercise library</span>
        <span style={{ fontSize: 12, color: T.accent }}>+ New</span>
      </div>

      <div style={{ padding: '0 24px 14px' }}>
        <div style={{
          background: T.surface, border: `1px solid ${T.rule}`, borderRadius: 12,
          padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10,
          color: T.inkDim, fontSize: 13,
        }}>
          <span style={{ fontSize: 14 }}>⌕</span>
          <span>Search exercises…</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, padding: '0 24px 16px', overflowX: 'hidden', flexWrap: 'wrap' }}>
        {['Lower', 'Upper', 'Back', 'Burpees', 'Abs', 'Crawl'].map((tag, i) => (
          <div key={tag} style={{
            padding: '7px 12px', borderRadius: 999,
            background: i === 0 ? T.accentDim : T.surface,
            border: `1px solid ${i === 0 ? T.accent : 'transparent'}`,
            color: i === 0 ? T.accent : T.inkDim,
            fontSize: 11, fontWeight: 500,
          }}>{tag}</div>
        ))}
      </div>

      <div style={{ padding: '0 24px' }}>
        {Object.entries(exercises).map(([category, items]) => (
          <div key={category} style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.8, fontWeight: 500, marginBottom: 8, textTransform: 'uppercase' }}>
              {category}
            </div>
            <div style={{ background: T.surface, borderRadius: 14, overflow: 'hidden' }}>
              {items.map((ex, i) => (
                <div key={ex.name} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '13px 16px', borderTop: i ? `1px solid ${T.rule}` : 'none',
                }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{ex.name}</div>
                    <div style={{ fontSize: 11, color: T.inkDim, marginTop: 2 }}>{ex.equip}</div>
                  </div>
                  <Dots count={ex.diff} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
