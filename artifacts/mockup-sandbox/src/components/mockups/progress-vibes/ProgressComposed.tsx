import React from 'react';
import './progress-composed.css';

const ACTIVITY = [
  // 30 days
  true, true, false, true, true, true,
  true, false, true, true, true, true,
  false, true, true, true, false, true,
  true, true, true, true, true, true,
  true, true, true, true, true, true
];
const CURRENT_STREAK = 12;

export function ProgressComposed() {
  const streakStart = ACTIVITY.length - CURRENT_STREAK;
  
  const rows: boolean[][] = [];
  for (let row = 0; row < 5; row++) {
    rows.push(ACTIVITY.slice(row * 6, row * 6 + 6));
  }

  const yLabels = ["WK 14", "WK 15", "WK 16", "WK 17", "WK 18"];
  const xLabels = ["M", "T", "W", "T", "F", "S"];

  return (
    <div className="pvc-shell">
      <div className="pvc-bg" />
      <div className="pvc-bg-scrim" />
      
      <div className="pvc-content">
        {/* 1. Header */}
        <header className="pvc-header">
          <button className="pvc-back-btn" aria-label="Go back">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6"/>
            </svg>
          </button>
          <div className="pvc-header-title-lockup">
            <svg className="pvc-arc-ring" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" fill="none" stroke="rgba(255,192,3,0.3)" strokeWidth="1.5" />
              <path d="M12 2 a10 10 0 1 1 -9.5 13" fill="none" stroke="#ffc003" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <h1 className="pvc-header-title">PERFORMANCE ARC</h1>
          </div>
        </header>

        {/* 2. Streak Hero + 3-stat row */}
        <section className="pvc-streak-hero">
          <div className="pvc-streak-row">
            <div className="pvc-streak-flame">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ffc003" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2c0 0-4.5 4.5-4.5 9a4.5 4.5 0 0 0 9 0c0-4.5-4.5-9-4.5-9z"/>
                <path d="M12 11.5a2.5 2.5 0 0 0 0 5"/>
              </svg>
            </div>
            <div className="pvc-streak-number">12</div>
            <div className="pvc-streak-label">
              <span>DAY</span>
              <span>STREAK</span>
            </div>
          </div>
          <div className="pvc-streak-hairline" />
          
          <div className="pvc-stats-row">
            <div className="pvc-stat-item">
              <span className="pvc-stat-value">18</span>
              <span className="pvc-stat-label">SESSIONS</span>
            </div>
            <div className="pvc-stat-divider" />
            <div className="pvc-stat-item">
              <span className="pvc-stat-value">2,340</span>
              <span className="pvc-stat-label">TOTAL REPS</span>
            </div>
            <div className="pvc-stat-divider" />
            <div className="pvc-stat-item">
              <span className="pvc-stat-value">32m</span>
              <span className="pvc-stat-label">AVG DURATION</span>
            </div>
          </div>
        </section>

        {/* 3. 30-day activity card */}
        <section>
          <h2 className="pvc-section-title">
            <span className="pvc-roman">I.</span> PERFORMANCE
          </h2>
          <h2 className="pvc-section-title">
            <span className="pvc-roman">II.</span> ACTIVITY · 30D
          </h2>
          <div className="pvc-card">
            <div className="pvc-heatmap-grid-wrapper">
              <div className="pvc-heatmap-y-labels">
                {yLabels.map((lbl, i) => <span key={i} className="pvc-heatmap-y-label">{lbl}</span>)}
              </div>
              <div className="pvc-heatmap-main">
                <div className="pvc-heatmap-x-labels">
                  {xLabels.map((lbl, i) => <span key={i} className="pvc-heatmap-x-label">{lbl}</span>)}
                </div>
                <div className="pvc-heatmap-grid">
                  {rows.map((row, ri) => (
                    <div key={ri} className="pvc-heatmap-row">
                      {row.map((active, ci) => {
                        const idx = ri * 6 + ci;
                        const inStreak = active && idx >= streakStart;
                        let cls = "pvc-heatmap-cell ";
                        if (inStreak) cls += "streak";
                        else if (active) cls += "filled";
                        else cls += "empty";
                        
                        return <div key={ci} className={cls} />;
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="pvc-streak-stats-row">
              <div className="pvc-streak-stat-item">
                <span className="pvc-streak-stat-val">14</span>
                <span className="pvc-streak-stat-lbl">LONGEST STREAK</span>
              </div>
              <span className="pvc-streak-stat-sep">·</span>
              <div className="pvc-streak-stat-item">
                <span className="pvc-streak-stat-val">12</span>
                <span className="pvc-streak-stat-lbl">CURRENT STREAK</span>
              </div>
            </div>
          </div>
        </section>

        <div className="pvc-divider">
          <div className="pvc-divider-line"/>
          <div className="pvc-divider-square"/>
          <div className="pvc-divider-line"/>
        </div>

        {/* 4. Coach L card */}
        <section>
          <h2 className="pvc-section-title">
            <span className="pvc-roman">III.</span> INSIGHT
          </h2>
          <div className="pvc-card pvc-coach-card">
            <div className="pvc-coach-accent" />
            <span className="pvc-coach-quote-mark">"</span>
            <div className="pvc-coach-content">
              <span className="pvc-coach-eyebrow">COACH L · NOTE</span>
              <p className="pvc-coach-insight">
                You're putting in the work — consistency is the foundation everything else gets built on. Keep showing up and the results will follow.
              </p>
            </div>
          </div>
        </section>

        <div className="pvc-divider">
          <div className="pvc-divider-line"/>
          <div className="pvc-divider-square"/>
          <div className="pvc-divider-line"/>
        </div>

        {/* 5. Recent Wins */}
        <section>
          <h2 className="pvc-section-title">
            <span className="pvc-roman">IV.</span> RECENT WINS
          </h2>
          <div className="pvc-wins-list">
            <div className="pvc-win-item">
              <span className="pvc-win-bullet">—</span>
              <p className="pvc-win-text">12-day training streak — serious consistency.</p>
            </div>
            <div className="pvc-win-item">
              <span className="pvc-win-bullet">—</span>
              <p className="pvc-win-text">Volume up 14% over last 10 sessions.</p>
            </div>
            <div className="pvc-win-item">
              <span className="pvc-win-bullet">—</span>
              <p className="pvc-win-text">16 sessions this month — well above average.</p>
            </div>
          </div>
        </section>

        <div className="pvc-divider">
          <div className="pvc-divider-line"/>
          <div className="pvc-divider-square"/>
          <div className="pvc-divider-line"/>
        </div>

        {/* 6. Today's Focus */}
        <section>
          <h2 className="pvc-section-title">
            <span className="pvc-roman">V.</span> TODAY'S FOCUS · DIRECTIVE
          </h2>
          <div className="pvc-focus-row">
            <div className="pvc-focus-card pvc-focus-primary">
              <div className="pvc-corner-dot pvc-dot-tl" />
              <div className="pvc-corner-dot pvc-dot-tr" />
              <div className="pvc-corner-dot pvc-dot-bl" />
              <div className="pvc-corner-dot pvc-dot-br" />
              <div className="pvc-focus-primary-accent" />
              <div className="pvc-focus-content">
                <span className="pvc-focus-eyebrow">PRIMARY</span>
                <span className="pvc-focus-val-primary">STRENGTH</span>
              </div>
            </div>
            <div className="pvc-focus-card pvc-focus-also">
              <div className="pvc-corner-dot pvc-dot-tl" />
              <div className="pvc-corner-dot pvc-dot-tr" />
              <div className="pvc-corner-dot pvc-dot-bl" />
              <div className="pvc-corner-dot pvc-dot-br" />
              <span className="pvc-focus-eyebrow">ALSO</span>
              <span className="pvc-focus-val-secondary">Mobility Flow</span>
            </div>
          </div>
        </section>

        {/* COLOPHON */}
        <div className="pvc-colophon">
          LUDUS · PROGRESS · MMXXVI
        </div>

      </div>

      {/* Bottom Nav */}
      <div className="pvc-bottom-nav">
        <div className="pvc-nav-item">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pvc-nav-icon">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <span className="pvc-nav-label">HOME</span>
        </div>
        <div className="pvc-nav-item">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pvc-nav-icon">
            <path d="m20.2 7.8l-7.7 7.7-4-4-5.7 5.7"/>
            <path d="M15 7h6v6"/>
          </svg>
          <span className="pvc-nav-label">TRAIN</span>
        </div>
        <div className="pvc-nav-item active">
          <div className="pvc-nav-active-stub" />
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pvc-nav-icon">
            <path d="M12 20V10"/>
            <path d="M18 20V4"/>
            <path d="M6 20v-4"/>
          </svg>
          <span className="pvc-nav-label">PROGRESS</span>
        </div>
      </div>
    </div>
  );
}
