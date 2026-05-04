import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

const sessions = [
  { date: 'Wed May 1', focus: 'Lower Body Power', dur: '36 min', reps: 142, feedback: 'just_right', rounds: 8 },
  { date: 'Mon Apr 29', focus: 'Upper Push', dur: '38 min', reps: 128, feedback: 'too_easy', rounds: 7 },
  { date: 'Sat Apr 27', focus: 'Conditioning Tabata', dur: '24 min', reps: 196, feedback: 'too_hard', rounds: 8 },
  { date: 'Thu Apr 25', focus: 'Full Body Flow', dur: '44 min', reps: 164, feedback: 'just_right', rounds: 9 },
  { date: 'Tue Apr 23', focus: 'Mobility & Restore', dur: '22 min', reps: 48, feedback: 'just_right', rounds: 4 },
  { date: 'Sun Apr 21', focus: 'Lower Body Strength', dur: '41 min', reps: 138, feedback: 'just_right', rounds: 8 },
  { date: 'Fri Apr 19', focus: 'Upper Pull', dur: '35 min', reps: 116, feedback: 'too_easy', rounds: 7 },
];

const dotColor: Record<string, string> = {
  too_easy: '#9B72E8',
  just_right: '#FFC003',
  too_hard: '#FF5252',
};

export default function WorkoutHistory() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 0 100px', overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '0 24px 20px',
      }}>
        <span style={{ fontSize: 12, color: T.inkDim }}>‹ Back</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Workout history</span>
        <span style={{ fontSize: 12, color: T.inkMute }}>—</span>
      </div>

      <div style={{ display: 'flex', gap: 8, padding: '0 24px 20px' }}>
        {[['23', 'sessions'], ['18.4t', 'volume'], ['12', 'streak']].map(([n, l], i) => (
          <div key={i} style={{
            flex: 1, background: T.surface, borderRadius: 12, padding: '12px 10px',
          }}>
            <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: -0.3 }}>{n}</div>
            <div style={{ fontSize: 10, color: T.inkDim, marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: '0 24px' }}>
        <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.8, fontWeight: 500, marginBottom: 10 }}>
          RECENT SESSIONS
        </div>
        <div style={{ background: T.surface, borderRadius: 14, overflow: 'hidden' }}>
          {sessions.map((s, i) => (
            <div key={i} style={{
              padding: '14px 16px', borderTop: i ? `1px solid ${T.rule}` : 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                  <div style={{
                    width: 7, height: 7, borderRadius: 7,
                    background: dotColor[s.feedback] ?? T.inkDim,
                  }} />
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{s.focus}</span>
                </div>
                <span style={{ fontSize: 11, color: T.inkDim }}>{s.date}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, fontWeight: 500 }}>{s.dur}</div>
                <div style={{ fontSize: 11, color: T.inkDim }}>{s.reps} reps</div>
              </div>
              <span style={{ fontSize: 14, color: T.inkMute, marginLeft: 10 }}>›</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
