import React from 'react';

const T = {
  bone: '#F4EFE6',
  paper: '#EBE5DA',
  ink: '#15110C',
  inkDim: '#5C544A',
  rule: '#1F1B16',
  ruleDim: 'rgba(31,27,22,0.18)',
  crimson: '#B5261D',
  serif: "'Cormorant Garamond', 'Times New Roman', serif",
  sans: "'Inter', system-ui, sans-serif",
};

const W = 390;
const H = 844;

const Row: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ display: 'flex', alignItems: 'center', ...style }}>{children}</div>
);

export default function Home() {
  return (
    <div style={{
      width: W, minHeight: H, background: T.bone, color: T.ink,
      fontFamily: T.sans, position: 'relative', overflow: 'hidden',
      padding: '64px 24px 100px',
    }}>
      {/* Status / brand */}
      <Row style={{ justifyContent: 'space-between', marginBottom: 28 }}>
        <span style={{ fontSize: 11, letterSpacing: 3, color: T.inkDim }}>9:41</span>
        <span style={{ fontFamily: T.serif, fontSize: 22, fontWeight: 500, letterSpacing: -0.5 }}>Ludus.</span>
        <span style={{ fontSize: 11, letterSpacing: 2, color: T.inkDim }}>WED · 03</span>
      </Row>

      {/* Eyebrow */}
      <div style={{ fontSize: 10, letterSpacing: 3, color: T.crimson, marginBottom: 8 }}>GOOD MORNING</div>

      {/* Greeting */}
      <div style={{ fontFamily: T.serif, fontSize: 56, lineHeight: '54px', fontWeight: 400, marginBottom: 4, letterSpacing: -1 }}>
        Athlete,
      </div>
      <div style={{ fontFamily: T.serif, fontSize: 56, lineHeight: '54px', fontStyle: 'italic', fontWeight: 400, letterSpacing: -1, marginBottom: 28 }}>
        you’re ready.
      </div>

      {/* Readiness rule */}
      <div style={{ borderTop: `1px solid ${T.rule}`, paddingTop: 14, marginBottom: 24 }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: 9, letterSpacing: 2.5, color: T.inkDim, marginBottom: 6 }}>READINESS</div>
            <div style={{ fontFamily: T.serif, fontSize: 72, lineHeight: '64px', fontWeight: 500, letterSpacing: -3 }}>
              94<span style={{ fontSize: 28, color: T.inkDim }}>/100</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 10, letterSpacing: 2.5, color: T.crimson, marginBottom: 6 }}>ELITE</div>
            <div style={{ fontSize: 11, color: T.inkDim, lineHeight: '14px' }}>+8 from<br/>yesterday</div>
          </div>
        </Row>
      </div>

      {/* Today */}
      <div style={{ fontSize: 10, letterSpacing: 3, color: T.inkDim, marginBottom: 10 }}>TODAY · NO. 47</div>
      <div style={{
        background: T.paper, padding: 20, marginBottom: 18,
        borderTop: `2px solid ${T.crimson}`,
      }}>
        <Row style={{ justifyContent: 'space-between', marginBottom: 14 }}>
          <span style={{ fontSize: 10, letterSpacing: 2, color: T.crimson, fontWeight: 600 }}>STRENGTH · 35 MIN</span>
          <span style={{ fontSize: 10, letterSpacing: 2, color: T.inkDim }}>8 ROUNDS</span>
        </Row>
        <div style={{ fontFamily: T.serif, fontSize: 34, lineHeight: '32px', fontWeight: 500, letterSpacing: -0.8, marginBottom: 4 }}>
          Lower Body
        </div>
        <div style={{ fontFamily: T.serif, fontSize: 34, lineHeight: '32px', fontStyle: 'italic', fontWeight: 400, letterSpacing: -0.8, marginBottom: 18 }}>
          Power.
        </div>
        <div style={{ fontSize: 12, color: T.inkDim, lineHeight: '18px', marginBottom: 18 }}>
          Heavy posterior chain. Goblet squats, RDLs, sled drives. Built for your readiness today.
        </div>
        <button style={{
          width: '100%', background: T.ink, color: T.bone, border: 'none',
          padding: '16px 0', fontSize: 11, letterSpacing: 3, fontWeight: 600,
          fontFamily: T.sans, cursor: 'pointer',
        }}>
          ENTER THE ARENA →
        </button>
      </div>

      {/* Week */}
      <div style={{ fontSize: 10, letterSpacing: 3, color: T.inkDim, marginBottom: 10 }}>WEEK 19</div>
      <Row style={{ justifyContent: 'space-between', borderTop: `1px solid ${T.rule}`, paddingTop: 12 }}>
        {['M','T','W','T','F','S','S'].map((d, i) => {
          const today = i === 2;
          const done = i < 2;
          return (
            <div key={i} style={{ textAlign: 'center', flex: 1 }}>
              <div style={{ fontFamily: T.serif, fontSize: today ? 28 : 22, lineHeight: '28px', color: today ? T.crimson : done ? T.ink : T.inkDim, fontWeight: 500 }}>
                {d}
              </div>
              <div style={{
                height: 2, marginTop: 6, marginInline: 6,
                background: done ? T.ink : today ? T.crimson : T.ruleDim,
              }} />
            </div>
          );
        })}
      </Row>
    </div>
  );
}
