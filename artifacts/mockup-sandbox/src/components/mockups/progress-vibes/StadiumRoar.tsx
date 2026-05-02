import React from 'react';
import './stadium-roar.css';

const ACTIVITY = [
  // 30 days
  true, true, false, true, true, true,
  true, false, true, true, true, true,
  false, true, true, true, false, true,
  true, true, true, true, true, true,
  true, true, true, true, true, true
];
const CURRENT_STREAK = 12;

export function StadiumRoar() {
  const streakStart = ACTIVITY.length - CURRENT_STREAK;
  
  const rows: boolean[][] = [];
  for (let row = 0; row < 5; row++) {
    rows.push(ACTIVITY.slice(row * 6, row * 6 + 6));
  }

  return (
    <div className="pvs-shell">
      <div className="pvs-scrim" />
      
      <div className="pvs-content">
        {/* 1. Header */}
        <header className="pvs-header">
          <button className="pvs-back-btn" aria-label="Go back">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6"/>
            </svg>
          </button>
          <h1 className="pvs-heading pvs-header-title">PERFORMANCE ARC</h1>
        </header>

        {/* 2. Streak Hero + 3-stat row */}
        <section className="pvs-hero-section">
          <h2 className="pvs-heading pvs-streak-headline">
            <span className="pvs-streak-flames">🔥🔥</span>
            <span className="pvs-streak-number">12</span>
            <span className="pvs-streak-text">-DAY STREAK</span>
          </h2>
          <div className="pvs-stats-row">
            <div className="pvs-stat-item">
              <span className="pvs-heading pvs-stat-value">18</span>
              <span className="pvs-stat-label">SESSIONS</span>
            </div>
            <div className="pvs-stat-divider" />
            <div className="pvs-stat-item">
              <span className="pvs-heading pvs-stat-value">2,340</span>
              <span className="pvs-stat-label">TOTAL REPS</span>
            </div>
            <div className="pvs-stat-divider" />
            <div className="pvs-stat-item">
              <span className="pvs-heading pvs-stat-value">32m</span>
              <span className="pvs-stat-label">AVG DURATION</span>
            </div>
          </div>
        </section>

        {/* 3. 30-day activity card */}
        <section className="pvs-card pvs-heatmap-card">
          <h3 className="pvs-heading pvs-section-title">30-DAY ACTIVITY</h3>
          <div className="pvs-heatmap-grid">
            {rows.map((row, ri) => (
              <div key={ri} className="pvs-heatmap-row">
                {row.map((active, ci) => {
                  const idx = ri * 6 + ci;
                  const inStreak = active && idx >= streakStart;
                  let cls = "pvs-heatmap-cell ";
                  if (inStreak) cls += "streak";
                  else if (active) cls += "filled";
                  else cls += "empty";
                  
                  return <div key={ci} className={cls} />;
                })}
              </div>
            ))}
          </div>
          <div className="pvs-streak-stats-row">
            <div className="pvs-streak-stat-item">
              <span className="pvs-heading pvs-streak-stat-value">14</span>
              <span className="pvs-streak-stat-label">LONGEST STREAK</span>
            </div>
            <div className="pvs-streak-stat-divider" />
            <div className="pvs-streak-stat-item">
              <span className="pvs-heading pvs-streak-stat-value">12</span>
              <span className="pvs-streak-stat-label">CURRENT STREAK</span>
            </div>
          </div>
        </section>

        {/* 4. Coach L card */}
        <section className="pvs-card pvs-coach-card">
          <div className="pvs-coach-accent" />
          <div className="pvs-coach-content">
            <span className="pvs-heading pvs-coach-eyebrow">COACH L</span>
            <p className="pvs-body pvs-coach-insight">
              You're putting in the work — consistency is the foundation everything else gets built on. Keep showing up and the results will follow.
            </p>
          </div>
        </section>

        {/* 5. Recent Wins */}
        <section className="pvs-wins-section">
          <h3 className="pvs-heading pvs-section-title">RECENT WINS</h3>
          <div className="pvs-wins-list">
            <div className="pvs-win-item">
              <span className="pvs-win-bullet">▶</span>
              <p className="pvs-body pvs-win-text">12-day training streak — serious consistency.</p>
            </div>
            <div className="pvs-win-item">
              <span className="pvs-win-bullet">▶</span>
              <p className="pvs-body pvs-win-text">Volume up 14% over last 10 sessions.</p>
            </div>
            <div className="pvs-win-item">
              <span className="pvs-win-bullet">▶</span>
              <p className="pvs-body pvs-win-text">16 sessions this month — well above average.</p>
            </div>
          </div>
        </section>

        {/* 6. Today's Focus */}
        <section className="pvs-focus-section">
          <h3 className="pvs-heading pvs-section-title">TODAY'S FOCUS</h3>
          <div className="pvs-focus-row">
            <div className="pvs-focus-primary">
              <div className="pvs-focus-primary-accent" />
              <div className="pvs-focus-primary-content">
                <h4 className="pvs-heading pvs-focus-primary-label">PRIMARY</h4>
                <p className="pvs-heading pvs-focus-primary-value">STRENGTH</p>
              </div>
            </div>
            <div className="pvs-focus-also">
              <h4 className="pvs-heading pvs-focus-also-label">ALSO</h4>
              <p className="pvs-heading pvs-focus-also-value">MOBILITY FLOW</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
