import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

const coachSets = [
  { name: 'Coach L — Power Tabata', coach: 'Coach L', format: 'Tabata', rounds: 8, desc: 'Full-body power with KB swings, burpees, and crawls.' },
  { name: 'Coach L — Core Engine', coach: 'Coach L', format: 'Tabata', rounds: 4, desc: 'Plank progressions and anti-rotation core work.' },
  { name: 'Coach J — Sprint Circuit', coach: 'Coach Joe', format: 'Conditioning', rounds: 6, desc: 'Speed and agility intervals for advanced athletes.' },
  { name: 'Coach L — Mobility Flow', coach: 'Coach L', format: 'Mobility', rounds: 3, desc: 'Hip openers, thoracic rotation, and shoulder prep.' },
  { name: 'Coach J — Lower Body Blast', coach: 'Coach Joe', format: 'Strength', rounds: 8, desc: 'Goblet squats, lunges, and glute bridges.' },
];

export default function BrowseCoachSets() {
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
        <span style={{ fontSize: 13, fontWeight: 600 }}>Coach sets</span>
        <span style={{ fontSize: 12, color: T.inkMute }}>—</span>
      </div>

      <div style={{ padding: '0 24px 16px' }}>
        <div style={{ fontSize: 13, color: T.inkDim, lineHeight: '19px' }}>
          Coach-authored sets with cues, regressions, and alternatives. Tap Run to play, or copy into your own sets.
        </div>
      </div>

      <div style={{ padding: '0 24px' }}>
        <div style={{ background: T.surface, borderRadius: 14, overflow: 'hidden' }}>
          {coachSets.map((s, i) => (
            <div key={i} style={{
              padding: '16px 16px', borderTop: i ? `1px solid ${T.rule}` : 'none',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <div style={{ flex: 1, paddingRight: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{s.name}</div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 5 }}>
                    <span style={{ fontSize: 10, color: T.purple, fontWeight: 500 }}>{s.coach}</span>
                    <span style={{ fontSize: 10, color: T.inkDim }}>·</span>
                    <span style={{
                      fontSize: 10, fontWeight: 500, color: T.accent,
                      background: T.accentDim, padding: '2px 8px', borderRadius: 999,
                    }}>{s.format}</span>
                    <span style={{ fontSize: 10, color: T.inkDim }}>{s.rounds}r</span>
                  </div>
                  <div style={{ fontSize: 11, color: T.inkDim, lineHeight: '16px' }}>{s.desc}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0 }}>
                  <div style={{
                    background: T.accent, color: T.bg, fontSize: 11, fontWeight: 700,
                    padding: '6px 12px', borderRadius: 7, textAlign: 'center',
                  }}>Run</div>
                  <div style={{
                    background: T.bg, color: T.inkDim, fontSize: 10, fontWeight: 500,
                    padding: '6px 12px', borderRadius: 7, border: `1px solid ${T.rule}`, textAlign: 'center',
                  }}>Copy</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
