import React from 'react';
import './progress-anchored.css';

export function ProgressAnchored() {
  const SESSIONS = 18;
  const TOTAL_REPS = "2,340";
  const AVG_DURATION = "32";
  
  const LONGEST_STREAK = 14;
  const CURRENT_STREAK = 12;

  // 30 cells: 5 rows x 6 cols
  const totalCells = 30;
  const activity = Array.from({ length: totalCells }, (_, i) => {
    // 22 active cells. Let's make the last 12 active for the streak, 
    // and a few others scattered before that.
    if (i >= totalCells - CURRENT_STREAK) return true;
    if (i % 3 === 0 && i < totalCells - CURRENT_STREAK) return true;
    return false;
  });

  return (
    <div className="pva-shell">
      <div className="pva-bg" />
      <div className="pva-content">
        
        {/* 1. Header with Temporal Anchor */}
        <header className="pva-header">
          <button className="pva-back-btn" aria-label="Back">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div className="pva-header-text">
            <div className="pva-temporal-anchor">WED · MAY 02 · WEEK 18</div>
            <div className="pva-title-row">
              <h1 className="pva-title pva-font-display">PERFORMANCE ARC</h1>
              <div className="pva-30d-badge">30D</div>
            </div>
          </div>
        </header>

        {/* 2. Streak Hero + 3-stat row */}
        <section className="pva-hero-section">
          <h2 className="pva-streak-hero pva-font-display">🔥 {CURRENT_STREAK}-DAY STREAK</h2>
          <div className="pva-stats-row">
            <div className="pva-stat-item">
              <span className="pva-stat-value pva-font-display">{SESSIONS}</span>
              <span className="pva-stat-label">SESSIONS</span>
            </div>
            <div className="pva-stat-item">
              <span className="pva-stat-value pva-font-display">{TOTAL_REPS}</span>
              <span className="pva-stat-label">REPS LOGGED</span>
            </div>
            <div className="pva-stat-item">
              <span className="pva-stat-value pva-font-display">{AVG_DURATION}</span>
              <span className="pva-stat-label">MIN AVG</span>
            </div>
          </div>
        </section>

        {/* 3. 30-day heatmap */}
        {/* 
          EMPTY STATE SPEC:
          <div className="pva-empty-heatmap">
             <div className="ghost-grid">...</div>
             <div className="empty-text">30 days of training will appear here as you log sessions</div>
          </div>
        */}
        <div className="pva-section">
          <div className="pva-section-header">
            <svg className="pva-section-icon" width="14" height="14" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <h3 className="pva-section-title">30-DAY ACTIVITY</h3>
          </div>
          
          <div className="pva-card pva-heatmap-card">
            <div className="pva-heatmap-wrapper">
              <div className="pva-heatmap-grid-container">
                <div className="pva-heatmap-row-labels">
                  <span className="pva-heatmap-row-label">WK 14</span>
                  <span className="pva-heatmap-row-label">WK 15</span>
                  <span className="pva-heatmap-row-label">WK 16</span>
                  <span className="pva-heatmap-row-label">WK 17</span>
                  <span className="pva-heatmap-row-label">WK 18</span>
                </div>
                <div className="pva-heatmap-grid">
                  {Array.from({ length: 5 }).map((_, rowIndex) => (
                    <div key={rowIndex} className="pva-heatmap-row">
                      {Array.from({ length: 6 }).map((_, colIndex) => {
                        const idx = rowIndex * 6 + colIndex;
                        const isFilled = activity[idx];
                        const isStreak = isFilled && idx >= totalCells - CURRENT_STREAK;
                        
                        let cellClass = "pva-heatmap-cell empty";
                        if (isStreak) cellClass = "pva-heatmap-cell streak";
                        else if (isFilled) cellClass = "pva-heatmap-cell filled";

                        return <div key={colIndex} className={cellClass} />;
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pva-streak-stats-container">
              <div className="pva-streak-stat">
                <span className="pva-streak-stat-value pva-font-display">{LONGEST_STREAK}</span>
                <span className="pva-streak-stat-label">LONGEST STREAK</span>
                <span className="pva-streak-stat-delta positive">+3 VS LAST MONTH</span>
              </div>
              <div className="pva-streak-stat">
                <span className="pva-streak-stat-value pva-font-display">{CURRENT_STREAK}</span>
                <span className="pva-streak-stat-label">CURRENT STREAK</span>
                <span className="pva-streak-stat-delta neutral">2 SHY OF BEST</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Coach L card */}
        <div className="pva-section">
          <div className="pva-section-header">
            <svg className="pva-section-icon" width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h3 className="pva-section-title">COACH L</h3>
          </div>
          <div className="pva-card pva-coach-card">
            <div className="pva-coach-accent" />
            <div className="pva-coach-content">
              <p className="pva-coach-insight">
                You're putting in the work — consistency is the foundation everything else gets built on. Keep showing up and the results will follow.
              </p>
            </div>
          </div>
        </div>

        <div className="pva-divider" />

        {/* 5. Recent Wins */}
        {/* 
          EMPTY STATE SPEC:
          <div className="pva-empty-wins">
             <p>Your first win will appear here. Log a session to start the count.</p>
             <svg className="arrow-down" ... />
          </div>
        */}
        <div className="pva-section">
          <div className="pva-section-header">
            <svg className="pva-section-icon" width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M6 9H4.5a2.5 2.5 0 0 1-2.5-2.5v0A2.5 2.5 0 0 1 4.5 4H6m12 5h1.5a2.5 2.5 0 0 0 2.5-2.5v0A2.5 2.5 0 0 0 19.5 4H18M15 19H9M12 14v5m-4-7a4 4 0 1 0 8 0V4H8v8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h3 className="pva-section-title">RECENT WINS</h3>
          </div>
          <div className="pva-wins-list">
            {[
              "12-day training streak — serious consistency.",
              "Volume up 14% over last 10 sessions.",
              "16 sessions this month — well above average."
            ].map((win, i) => (
              <div key={i} className="pva-win-row">
                <span className="pva-win-bullet">—</span>
                <span className="pva-win-text">{win}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pva-divider" />

        {/* 6. Today's Focus */}
        <div className="pva-section">
          <div className="pva-section-header">
            <svg className="pva-section-icon" width="14" height="14" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
              <path d="M12 2v2M12 20v2M2 12h2M20 12h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <h3 className="pva-section-title">TODAY'S FOCUS</h3>
          </div>
          <div className="pva-focus-row">
            <div className="pva-card pva-focus-card-primary">
              <div className="pva-coach-accent" />
              <div className="pva-focus-primary-content">
                <span className="pva-focus-label">PRIMARY</span>
                <span className="pva-focus-value pva-font-display">STRENGTH</span>
                <span className="pva-focus-reasoning">Your power score has the most room to grow this week.</span>
              </div>
            </div>
            <div className="pva-card pva-focus-card-secondary">
              <span className="pva-focus-label">ALSO</span>
              <span className="pva-focus-value pva-font-display">MOBILITY FLOW</span>
              <span className="pva-focus-reasoning">Recovery is solid — pair with a flow to keep it that way.</span>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Nav */}
      <nav className="pva-bottom-nav">
        <div className="pva-nav-item">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <polyline points="9 22 9 12 15 12 15 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="pva-nav-label">Home</span>
        </div>
        <div className="pva-nav-item">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="pva-nav-label">Train</span>
        </div>
        <div className="pva-nav-item active">
          <div className="pva-nav-indicator" />
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="pva-nav-label">Progress</span>
        </div>
      </nav>
    </div>
  );
}
