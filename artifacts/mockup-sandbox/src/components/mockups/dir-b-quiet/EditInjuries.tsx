import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

const INJURY_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'knee', label: 'Knee' },
  { value: 'lower_back', label: 'Lower back' },
  { value: 'shoulder', label: 'Shoulder' },
  { value: 'neck', label: 'Neck' },
  { value: 'hip', label: 'Hip' },
  { value: 'wrist_elbow', label: 'Wrist / elbow' },
  { value: 'ankle_foot', label: 'Ankle / foot' },
];

const selected = new Set(['lower_back', 'shoulder']);

export default function EditInjuries() {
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
        <span style={{ fontSize: 13, fontWeight: 600 }}>Physical limits</span>
        <span style={{ fontSize: 12, color: T.accent, fontWeight: 500 }}>Save</span>
      </div>

      <div style={{ flex: 1, padding: '0 24px 32px' }}>
        <div style={{ fontSize: 13, color: T.inkDim, lineHeight: '20px', marginBottom: 24 }}>
          Coach L will avoid loading these areas and suggest safe alternatives during your sessions.
        </div>

        <div style={{ background: T.surface, borderRadius: 14, overflow: 'hidden', marginBottom: 20 }}>
          {INJURY_OPTIONS.map((opt, i) => {
            const isSel = selected.has(opt.value);
            return (
              <div key={opt.value} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '15px 16px', borderTop: i ? `1px solid ${T.rule}` : 'none',
              }}>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{opt.label}</span>
                <div style={{
                  width: 20, height: 20, borderRadius: 4,
                  border: `1.5px solid ${isSel ? T.accent : T.inkMute}`,
                  background: isSel ? T.accentDim : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {isSel && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path d="M1 4L3.5 6.5L9 1" stroke="#FFC003" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.8, fontWeight: 500, marginBottom: 8 }}>ADDITIONAL NOTES</div>
          <div style={{
            background: T.surface, border: `1px solid ${T.rule}`, borderRadius: 12,
            padding: '14px 16px', fontSize: 13, color: T.inkDim, minHeight: 80, lineHeight: '20px',
          }}>
            Left shoulder impingement — avoid overhead pressing for now.
          </div>
        </div>

        <div style={{
          background: T.surface, borderRadius: 12, padding: '14px 16px', marginTop: 20,
          borderLeft: `2px solid ${T.purple}`,
        }}>
          <div style={{ fontSize: 11, color: T.purple, fontWeight: 500, marginBottom: 4 }}>COACH L</div>
          <div style={{ fontSize: 12, color: T.inkDim, lineHeight: '18px' }}>
            Got it — I'll protect those areas and keep your sessions moving safely.
          </div>
        </div>
      </div>
    </div>
  );
}
