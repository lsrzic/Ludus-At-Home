import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

const sets = [
  { name: 'Power Tabata', format: 'Tabata', rounds: 8, published: true },
  { name: 'Core Engine', format: 'Tabata', rounds: 4, published: true },
  { name: 'Sprint Circuit (WIP)', format: 'Conditioning', rounds: 6, published: false },
  { name: 'Lower Body Blast', format: 'Strength', rounds: 8, published: true },
  { name: 'Mobility Flow', format: 'Mobility', rounds: 3, published: false },
];

export default function CoachsCorner() {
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
        <span style={{ fontSize: 13, fontWeight: 600 }}>Coach's corner</span>
        <span style={{ fontSize: 12, color: T.accent }}>+ New</span>
      </div>

      <div style={{ padding: '0 24px 16px' }}>
        <div style={{
          background: T.surface, borderRadius: 12, padding: '14px 16px',
          borderLeft: `2px solid ${T.purple}`,
        }}>
          <div style={{ fontSize: 11, color: T.purple, fontWeight: 500, marginBottom: 3 }}>COACH L</div>
          <div style={{ fontSize: 12, color: T.inkDim, lineHeight: '18px' }}>
            Create and publish workout sets. Members can run them directly or copy your templates.
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, padding: '0 24px 16px' }}>
        {[['5', 'total sets'], ['3', 'published'], ['142', 'runs this week']].map(([n, l], i) => (
          <div key={i} style={{
            flex: 1, background: T.surface, borderRadius: 12, padding: '12px 10px',
          }}>
            <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.3, color: i === 2 ? T.accent : T.ink }}>{n}</div>
            <div style={{ fontSize: 10, color: T.inkDim, marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: '0 24px' }}>
        <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.8, fontWeight: 500, marginBottom: 10 }}>YOUR SETS</div>
        <div style={{ background: T.surface, borderRadius: 14, overflow: 'hidden' }}>
          {sets.map((s, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center',
              padding: '14px 16px', borderTop: i ? `1px solid ${T.rule}` : 'none',
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>{s.name}</div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span style={{
                    fontSize: 10, color: T.accent, background: T.accentDim,
                    padding: '2px 7px', borderRadius: 999, fontWeight: 500,
                  }}>{s.format}</span>
                  <span style={{ fontSize: 11, color: T.inkDim }}>{s.rounds}r</span>
                  {s.published && (
                    <span style={{
                      fontSize: 10, color: T.purple, background: T.purpleDim,
                      padding: '2px 7px', borderRadius: 999, fontWeight: 500,
                    }}>Live</span>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 5 }}>
                <div style={{
                  fontSize: 11, color: s.published ? T.inkDim : T.accent,
                  background: s.published ? T.bg : T.accentDim,
                  padding: '6px 10px', borderRadius: 7,
                  border: `1px solid ${s.published ? T.rule : T.accent}`,
                  fontWeight: 500,
                }}>{s.published ? 'Unpublish' : 'Publish'}</div>
                <div style={{
                  fontSize: 11, color: T.inkDim,
                  padding: '6px 10px', borderRadius: 7,
                  border: `1px solid ${T.rule}`, fontWeight: 500,
                }}>Edit</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
