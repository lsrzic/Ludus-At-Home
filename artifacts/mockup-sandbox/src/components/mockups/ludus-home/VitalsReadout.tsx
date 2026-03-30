import React from 'react';

const Y = '#ffc003';

export function VitalsReadout() {
  return (
    <div
      className="text-white"
      style={{
        width: 390,
        minHeight: 844,
        backgroundColor: '#0a0a0a',
        fontFamily: "'Inter', sans-serif",
        position: 'relative',
        overflow: 'hidden',
        margin: '0 auto',
      }}
    >
      {/* HEADER overlay strip */}
      <div className="absolute top-0 left-0 right-0 z-20 flex justify-between items-center px-6 pt-12">
        <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: 16, color: Y }}>
          LUDUS
        </div>
        <div style={{ color: '#444444', fontSize: 18 }}>◎</div>
      </div>

      {/* READINESS HERO BAND */}
      <div
        className="relative flex flex-col items-center justify-end pb-8"
        style={{ height: '42%', backgroundColor: '#111111' }}
      >
        <div className="relative z-10 flex flex-col items-center w-full px-8">
          {/* Score & Delta */}
          <div className="flex items-baseline justify-center mb-6">
            <span
              style={{
                fontFamily: "'Oswald', sans-serif",
                fontWeight: 900,
                fontSize: 88,
                lineHeight: 1,
                letterSpacing: '-0.05em',
                color: '#FFFFFF'
              }}
            >
              66
            </span>
            <div className="ml-3 flex flex-col items-start">
              <div className="flex items-center">
                <span style={{ color: '#888888', fontSize: 24, marginRight: 2 }}>↓</span>
                <span
                  style={{
                    fontFamily: "'Oswald', sans-serif",
                    fontWeight: 700,
                    fontSize: 28,
                    color: '#888888',
                    lineHeight: 1
                  }}
                >
                  19
                </span>
              </div>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 9,
                  color: '#444444',
                  letterSpacing: '0.05em',
                  marginTop: 2
                }}
              >
                FROM YESTERDAY
              </span>
            </div>
          </div>

          {/* Context labels for the bar */}
          <div className="flex justify-between w-full mb-2">
            <span style={{ fontSize: 9, color: '#444444' }}>REST</span>
            <span style={{ fontSize: 9, color: '#444444' }}>PEAK</span>
          </div>

          {/* The Bar */}
          <div className="w-full flex mb-6">
            <div
              style={{
                height: 8,
                width: '66%',
                backgroundColor: Y,
                boxShadow: `0 4px 12px rgba(255,192,3,0.4)`
              }}
            />
            <div
              style={{
                height: 8,
                width: '34%',
                backgroundColor: '#222222'
              }}
            />
          </div>

          {/* Status Labels */}
          <div className="flex flex-col items-center">
            <span
              style={{
                fontFamily: "'Oswald', sans-serif",
                fontSize: 11,
                color: Y,
                letterSpacing: '6px',
                marginBottom: 4
              }}
            >
              MEASURED
            </span>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 9,
                color: '#444444',
                letterSpacing: '0.1em'
              }}
            >
              READINESS SCORE
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area below band */}
      <div className="px-5 pt-8 pb-8 flex flex-col gap-6">

        {/* TODAY'S WORKOUT */}
        <section>
          <h2
            className="mb-4"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 600,
              fontSize: 10,
              color: '#444444',
              letterSpacing: '2px'
            }}
          >
            TODAY'S WORKOUT
          </h2>

          <div
            className="relative w-full rounded-2xl overflow-hidden p-5 flex flex-col justify-between"
            style={{
              height: 160,
              background: 'linear-gradient(160deg, #181818 0%, #111111 50%, #161616 100%)',
            }}
          >
            {/* Dark gradient overlay at bottom */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 100%)'
              }}
            />

            {/* Top row badges */}
            <div className="relative z-10 flex justify-between items-start">
              <div
                className="flex items-center px-2 py-1 rounded-full"
                style={{ backgroundColor: 'rgba(255,255,255,0.07)' }}
              >
                <div style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: Y, marginRight: 6 }} />
                <span style={{ fontSize: 10, fontWeight: 500, color: '#FFFFFF' }}>MEASURED</span>
              </div>
              <div
                className="px-2 py-1 rounded-full"
                style={{ backgroundColor: 'rgba(255,255,255,0.07)' }}
              >
                <span style={{ fontSize: 10, fontWeight: 500, color: '#FFFFFF' }}>39 MIN</span>
              </div>
            </div>

            {/* Bottom text */}
            <div className="relative z-10 flex flex-col mt-auto">
              <span
                style={{
                  fontFamily: "'Oswald', sans-serif",
                  fontWeight: 400,
                  fontSize: 10,
                  color: Y,
                  letterSpacing: '4px',
                  marginBottom: 2
                }}
              >
                STRENGTH
              </span>
              <span
                style={{
                  fontFamily: "'Oswald', sans-serif",
                  fontWeight: 700,
                  fontSize: 24,
                  color: '#FFFFFF',
                  marginBottom: 8
                }}
              >
                Power / Strength
              </span>
              <div style={{ height: 1, width: '100%', backgroundColor: `rgba(255,192,3,0.3)`, marginBottom: 8 }} />
              <div className="flex items-center">
                <span
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 600,
                    fontSize: 11,
                    color: Y
                  }}
                >
                  REVEAL PROTOCOL ›
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ENTER THE ARENA CTA */}
        <button
          className="w-full flex items-center justify-center rounded-lg"
          style={{
            height: 52,
            backgroundColor: '#111111',
            border: `1px solid ${Y}`,
            boxShadow: `0 0 12px rgba(255,192,3,0.2)`
          }}
        >
          <span
            style={{
              fontFamily: "'Oswald', sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: Y,
              letterSpacing: '6px'
            }}
          >
            ENTER THE ARENA
          </span>
        </button>

        {/* STREAK — VITALS LINE */}
        <section className="mt-4">
          <div className="flex justify-between items-center mb-6">
            <h2
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 600,
                fontSize: 10,
                color: '#444444',
                letterSpacing: '2px'
              }}
            >
              THIS WEEK
            </h2>
            <span
              style={{
                fontFamily: "'Oswald', sans-serif",
                fontWeight: 600,
                fontSize: 10,
                color: Y,
                letterSpacing: '1px'
              }}
            >
              3 DAY STREAK
            </span>
          </div>

          <div className="relative w-full h-[60px] flex flex-col">
            <svg width="100%" height="40" viewBox="0 0 350 40" preserveAspectRatio="none">
              <polyline
                points="25,10 75,10 125,10 175,30 225,30 275,30 325,30"
                fill="none"
                stroke="#222222"
                strokeWidth="2"
              />
              <polyline
                points="25,10 75,10 125,10"
                fill="none"
                stroke={Y}
                strokeWidth="2"
              />
              <circle cx="25" cy="10" r="3" fill={Y} />
              <circle cx="75" cy="10" r="3" fill={Y} />
              <circle cx="125" cy="10" r="3" fill={Y} />
              <circle cx="175" cy="30" r="3" fill="#222222" />
              <circle cx="225" cy="30" r="3" fill="#222222" />
              <circle cx="275" cy="30" r="3" fill="#222222" />
              <circle cx="325" cy="30" r="3" fill="#222222" stroke={Y} strokeWidth="1" />
              <circle cx="325" cy="30" r="8" fill="rgba(255,192,3,0.12)" />
            </svg>

            <div className="flex justify-between w-full mt-2 px-6">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                <span
                  key={i}
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 9,
                    color: i === 6 ? Y : '#444444',
                    width: 10,
                    textAlign: 'center'
                  }}
                >
                  {day}
                </span>
              ))}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
