import React from 'react';
import './dawn-ritual.css';

export function DawnRitual() {
  const SESSIONS = 18;
  const TOTAL_REPS = "2,340";
  const AVG_DURATION = "32m";
  
  const LONGEST_STREAK = 14;
  const CURRENT_STREAK = 12;

  // 30 days activity, randomly populated for demo, with emphasis on recent streak
  const activity = Array.from({ length: 30 }, (_, i) => i > 17); // Last 12 days true

  return (
    <div className="pvd-shell">
      <div className="pvd-content">
        
        {/* 1. Header */}
        <header className="pvd-header">
          <button className="pvd-back-btn" aria-label="Back">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <h1 className="pvd-title pvd-serif">Performance arc</h1>
        </header>

        {/* 2. Streak hero + 3-stat row */}
        <section className="pvd-hero">
          <div className="pvd-streak-headline pvd-serif-italic">
            <svg className="pvd-flame-icon" width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 22c5.523 0 10-4.477 10-10 0-4.726-4-10-10-10C6 2 2 7.274 2 12c0 5.523 4.477 10 10 10z" strokeWidth="1.5" strokeDasharray="2 2" />
              <path d="M12 2C8 6 9 12 12 14c3-3 2-8 0-12z" strokeWidth="1.5" />
            </svg>
            <span>12-day streak</span>
          </div>

          <div className="pvd-stats-row">
            <div className="pvd-stat-item">
              <span className="pvd-stat-val pvd-serif-italic">{SESSIONS}</span>
              <span className="pvd-stat-lbl">Sessions</span>
            </div>
            <div className="pvd-stat-divider" />
            <div className="pvd-stat-item">
              <span className="pvd-stat-val pvd-serif-italic">{TOTAL_REPS}</span>
              <span className="pvd-stat-lbl">Total Reps</span>
            </div>
            <div className="pvd-stat-divider" />
            <div className="pvd-stat-item">
              <span className="pvd-stat-val pvd-serif-italic">{AVG_DURATION}</span>
              <span className="pvd-stat-lbl">Avg Duration</span>
            </div>
          </div>
        </section>

        {/* 3. 30-day activity card */}
        <section>
          <h2 className="pvd-section-title">30-Day Activity</h2>
          <div className="pvd-card pvd-heatmap-container">
            <div className="pvd-heatmap-grid">
              {Array.from({ length: 5 }).map((_, rowIndex) => (
                <div key={rowIndex} className="pvd-heatmap-row">
                  {Array.from({ length: 6 }).map((_, colIndex) => {
                    const idx = rowIndex * 6 + colIndex;
                    const isFilled = activity[idx];
                    return (
                      <div 
                        key={colIndex} 
                        className={`pvd-heatmap-cell ${isFilled ? 'filled' : 'empty'}`} 
                      />
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="pvd-streak-stats">
              <div className="pvd-streak-stat">
                <span className="pvd-streak-stat-val pvd-serif-italic">{LONGEST_STREAK}</span>
                <span className="pvd-streak-stat-lbl">Longest Streak</span>
              </div>
              <div className="pvd-streak-stat-divider" />
              <div className="pvd-streak-stat">
                <span className="pvd-streak-stat-val pvd-serif-italic">{CURRENT_STREAK}</span>
                <span className="pvd-streak-stat-lbl">Current Streak</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Coach L card */}
        <section>
          <div className="pvd-card pvd-coach-card">
            <div className="pvd-coach-accent" />
            <div className="pvd-coach-label pvd-serif-italic">Note from your coach</div>
            <p className="pvd-coach-text pvd-serif-italic">
              You're putting in the work — consistency is the foundation everything else gets built on. Keep showing up and the results will follow.
            </p>
          </div>
        </section>

        {/* 5. Recent Wins */}
        <section>
          <h2 className="pvd-section-title">Recent Wins</h2>
          <div className="pvd-wins-list">
            {[
              "12-day training streak — serious consistency.",
              "Volume up 14% over last 10 sessions.",
              "16 sessions this month — well above average."
            ].map((win, i) => (
              <div key={i} className="pvd-win-item">
                <span className="pvd-win-bullet pvd-serif">❦</span>
                <span className="pvd-win-text">{win}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Today's Focus */}
        <section>
          <h2 className="pvd-section-title">Today's Focus</h2>
          <div className="pvd-focus-row">
            <div className="pvd-card pvd-focus-primary">
              <div className="pvd-focus-primary-accent" />
              <div className="pvd-focus-eyebrow">Primary</div>
              <div className="pvd-focus-val-primary pvd-serif">Strength</div>
            </div>
            <div className="pvd-card pvd-focus-secondary">
              <div className="pvd-focus-eyebrow">Also</div>
              <div className="pvd-focus-val-secondary pvd-serif">Mobility flow</div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
