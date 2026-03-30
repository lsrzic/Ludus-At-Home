import React from 'react';

export function TempleRising() {
  return (
    <div
      style={{
        width: 390,
        minHeight: 844,
        backgroundColor: '#141414',
        padding: '0',
        overflow: 'hidden',
        fontFamily: "'Inter', sans-serif",
        position: 'relative',
        color: '#FFFFFF',
      }}
    >
      {/* 1. HEADER BAR */}
      <div style={{ padding: '24px 24px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: '16px', color: '#D4A84B', letterSpacing: '1px' }}>
          LUDUS
        </div>
        <div style={{ color: '#6A6A6A', fontSize: '18px' }}>◎</div>
      </div>
      <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.08)', width: '100%' }} />

      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* 2. GREETING + DATE */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: '42px', lineHeight: 1, color: '#FFFFFF' }}>
            LET'S TRAIN
          </div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: '11px', color: '#6A6A6A', letterSpacing: '2px', textTransform: 'uppercase' }}>
            MARCH 30 · WEEK 13
          </div>
        </div>

        {/* 3. SPLIT READINESS BLOCK */}
        <div style={{ 
          width: '100%', 
          backgroundColor: '#1E1E1E', 
          borderRadius: '16px', 
          overflow: 'hidden',
          display: 'flex',
          minHeight: '200px'
        }}>
          {/* LEFT COLUMN */}
          <div style={{ 
            width: '36%', 
            backgroundColor: '#171717', 
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative'
          }}>
            <div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '8px', color: '#6A6A6A', letterSpacing: '3px' }}>
                READINESS
              </div>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 900, fontSize: '72px', color: '#FFFFFF', lineHeight: 1, marginTop: '8px' }}>
                66
              </div>
            </div>
            
            {/* VERTICAL POWER BAR */}
            <div style={{ position: 'absolute', right: '18px', top: '18px', bottom: '18px', width: '6px', backgroundColor: '#2A2A2A', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '66%', backgroundColor: '#D4A84B', borderRadius: '3px' }} />
            </div>

            <div>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 400, fontSize: '9px', color: '#D4A84B', letterSpacing: '1px', marginBottom: '4px' }}>
                MEASURED
              </div>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 600, fontSize: '18px', color: '#C0392B' }}>
                ↓19
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div style={{ 
            flex: 1, 
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '8px', color: '#6A6A6A', letterSpacing: '3px' }}>
              TODAY
            </div>
            
            <div>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: '36px', color: '#D4A84B', lineHeight: 1 }}>
                3
              </div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '10px', color: '#6A6A6A', marginTop: '4px' }}>
                DAY STREAK
              </div>
            </div>

            <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.08)', width: '100%' }} />

            <div>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: '28px', color: '#FFFFFF', lineHeight: 1 }}>
                3
              </div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '9px', color: '#6A6A6A', marginTop: '4px', textTransform: 'uppercase' }}>
                THIS WEEK
              </div>
            </div>

            <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '9px', color: '#C0392B', marginTop: 'auto' }}>
              TAKE IT EASIER TODAY
            </div>
          </div>
        </div>

        {/* 4. WORKOUT CARD */}
        <div style={{ 
          width: '100%', 
          height: '180px', 
          borderRadius: '16px', 
          overflow: 'hidden', 
          backgroundColor: '#1E1E1E',
          background: 'linear-gradient(135deg, #1E1A14 0%, #181818 40%, #1C1C1C 100%)',
          borderLeft: '3px solid #D4A84B',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          {/* Subtle noise pattern overlay */}
          <div style={{ 
            position: 'absolute', inset: 0, opacity: 0.02, pointerEvents: 'none',
            backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
            backgroundSize: '4px 4px'
          }} />
          
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', position: 'relative', zIndex: 1 }}>
            <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 600, fontSize: '10px', color: '#D4A84B', letterSpacing: '2px' }}>
              STRENGTH
            </div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: '10px', color: '#6A6A6A' }}>
              39 MIN
            </div>
          </div>

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ padding: '0 16px 12px', fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: '26px', color: '#FFFFFF' }}>
              POWER / STRENGTH
            </div>
            
            <div style={{ height: '1px', backgroundColor: 'rgba(212,168,75,0.25)', width: '100%' }} />
            
            <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '11px', color: '#D4A84B', letterSpacing: '1px' }}>
                REVEAL YOUR PROTOCOL →
              </div>
            </div>
          </div>
        </div>

        {/* 5. ENTER THE ARENA CTA */}
        <button style={{ 
          width: '100%', 
          height: '56px', 
          borderRadius: '12px', 
          backgroundColor: '#1E1E1E',
          border: '1px solid rgba(212,168,75,0.6)',
          boxShadow: '0 0 20px rgba(212,168,75,0.15), inset 0 1px 0 rgba(212,168,75,0.1)',
          color: '#D4A84B',
          fontFamily: "'Oswald', sans-serif",
          fontWeight: 700,
          fontSize: '14px',
          letterSpacing: '7px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          paddingLeft: '7px' // offset for letter spacing
        }}>
          ENTER THE ARENA
        </button>

        {/* 6. STREAK — TEMPLE COLUMNS */}
        <div style={{ 
          width: '100%', 
          backgroundColor: '#1E1E1E', 
          borderRadius: '16px', 
          padding: '18px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '10px', color: '#6A6A6A', letterSpacing: '2px' }}>
              THIS WEEK
            </div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '10px', color: '#D4A84B' }}>
              3 DAY STREAK
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            {/* Columns */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '56px', position: 'relative', zIndex: 1, paddingBottom: '1px' }}>
              {[
                { day: 'M', status: 'done' },
                { day: 'T', status: 'done' },
                { day: 'W', status: 'done' },
                { day: 'T', status: 'today' },
                { day: 'F', status: 'future' },
                { day: 'S', status: 'future' },
                { day: 'S', status: 'future' }
              ].map((item, i) => (
                <div key={i} style={{ width: '32px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                  <div style={{ 
                    width: '100%', 
                    height: item.status === 'done' ? '100%' : item.status === 'today' ? '20%' : '0%',
                    backgroundColor: item.status === 'future' ? 'transparent' : '#D4A84B',
                    border: item.status === 'future' ? '1px dashed rgba(255,255,255,0.1)' : 'none',
                    borderTop: item.status !== 'future' ? '1px solid #EAC87C' : '1px dashed rgba(255,255,255,0.1)',
                    borderRadius: '3px 3px 0 0',
                    boxShadow: item.status === 'today' ? '0 -4px 12px rgba(212,168,75,0.5)' : 'none'
                  }} />
                </div>
              ))}
            </div>
            
            {/* Baseline */}
            <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.08)', width: '100%', position: 'absolute', bottom: 0, left: 0 }} />
          </div>

          {/* Labels */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', padding: '0 12px' }}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
              <div key={i} style={{ 
                fontFamily: "'Inter', sans-serif", 
                fontSize: '9px', 
                fontWeight: i === 3 ? 700 : 500,
                color: i === 3 ? '#D4A84B' : '#6A6A6A',
                width: '8px',
                textAlign: 'center'
              }}>
                {day}
              </div>
            ))}
          </div>

        </div>

      </div>
    </div>
  );
}
