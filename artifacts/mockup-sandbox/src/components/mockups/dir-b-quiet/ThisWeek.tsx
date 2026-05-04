import React from 'react';
import { T } from './_theme';

const W = 390, H = 844;

const days = [
  { label: 'MON', date: 4,  focus: 'Upper body', dur: '35 min', isRest: false, completed: true  },
  { label: 'TUE', date: 5,  focus: 'Rest day',   dur: 'Recover', isRest: true,  completed: false },
  { label: 'WED', date: 6,  focus: 'Lower body', dur: '38 min', isRest: false, completed: false, isToday: true },
  { label: 'THU', date: 7,  focus: 'Rest day',   dur: 'Recover', isRest: true,  completed: false },
  { label: 'FRI', date: 8,  focus: 'Full body',  dur: '40 min', isRest: false, completed: false },
  { label: 'SAT', date: 9,  focus: 'Rest day',   dur: 'Recover', isRest: true,  completed: false },
  { label: 'SUN', date: 10, focus: 'Rest day',   dur: 'Recover', isRest: true,  completed: false },
];

function CheckCircle() {
  return (
    <svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <circle cx={9} cy={9} r={8.5} stroke={T.accent} strokeWidth={1} fill={T.accentDim} />
      <polyline
        points="5,9 7.5,11.5 13,6"
        stroke={T.accent} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export default function ThisWeek() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bg, color: T.ink,
      fontFamily: T.font, padding: '60px 0 40px', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px 16px',
      }}>
        <div style={{
          width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: T.inkDim, fontSize: 18, cursor: 'pointer',
        }}>‹</div>
        <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1.2, color: T.ink }}>
          THIS WEEK
        </span>
        <div style={{ width: 32 }} />
      </div>

      {/* Week subtitle */}
      <div style={{ padding: '0 24px 20px' }}>
        <div style={{ fontSize: 11, color: T.inkDim, letterSpacing: 0.3 }}>Week of Mon 4 May 2026</div>
      </div>

      {/* HairlineGroup — 7 day rows */}
      <div style={{ padding: '0 24px' }}>
        <div style={{ background: T.surface, borderRadius: 16, overflow: 'hidden' }}>
          {days.map((d, i) => {
            const isToday = !!d.isToday;
            const isRest = !!d.isRest;
            const rowBg = isToday ? 'rgba(255,192,3,0.04)' : 'transparent';

            return (
              <div
                key={i}
                style={{
                  display: 'flex', alignItems: 'center',
                  padding: '14px 16px',
                  borderTop: i ? `1px solid ${T.rule}` : 'none',
                  background: rowBg,
                  opacity: isRest ? 0.5 : 1,
                }}
              >
                {/* Day label + date */}
                <div style={{ width: 52 }}>
                  <div style={{
                    fontSize: 11, fontWeight: 600, letterSpacing: 0.6,
                    color: isToday ? T.accent : T.inkDim,
                  }}>
                    {d.label}
                  </div>
                  <div style={{ fontSize: 12, color: isToday ? T.accent : T.inkMute, marginTop: 1 }}>
                    {d.date}
                  </div>
                </div>

                {/* Focus + today badge */}
                <div style={{ flex: 1, paddingLeft: 4 }}>
                  <div style={{
                    fontSize: 14, fontWeight: isToday ? 600 : 400,
                    color: isRest ? T.inkDim : T.ink,
                  }}>
                    {d.focus}
                  </div>
                  {isToday && (
                    <div style={{ fontSize: 10, color: T.accent, marginTop: 2, fontWeight: 500 }}>
                      Today
                    </div>
                  )}
                </div>

                {/* Duration */}
                <div style={{
                  fontSize: 12, color: T.inkDim,
                  minWidth: 52, textAlign: 'right',
                  marginRight: d.completed ? 10 : 0,
                }}>
                  {d.dur}
                </div>

                {/* Check or spacer */}
                {d.completed ? (
                  <div><CheckCircle /></div>
                ) : !isRest ? (
                  <div style={{ width: 18 }} />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
