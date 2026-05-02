import React, { useEffect, useState } from 'react';
import './lab-report.css';

export function LabReport() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activity = [
    true, true, true, false, true, true,
    true, false, true, true, true, true,
    false, true, true, true, true, false,
    true, true, true, true, true, true,
    true, true, true, true, true, true,
  ];

  const currentStreak = 12;
  const streakStart = activity.length - currentStreak;

  const rows: boolean[][] = [];
  for (let row = 0; row < 5; row++) {
    rows.push(activity.slice(row * 6, row * 6 + 6));
  }

  return (
    <div className="pvl-root">
      {/* 1. Header */}
      <header className="pvl-header">
        <div className="pvl-header-left">
          <button className="pvl-back-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <span className="pvl-header-title">PERFORMANCE ARC</span>
        </div>
        <span className="pvl-mono pvl-header-sys">REPORT · 30D</span>
      </header>

      {/* 2. Streak Hero + Stats */}
      <div className="pvl-hero">
        <div className="pvl-streak-title">
          <div className="pvl-streak-marker" />
          <div className="pvl-streak-text">
            <span className="pvl-mono pvl-streak-num">12</span>
            <span>DAY STREAK</span>
          </div>
        </div>
        
        <div className="pvl-stats-row">
          <div className="pvl-stat-col">
            <span className="pvl-mono pvl-stat-val">18</span>
            <span className="pvl-stat-lbl">SESSIONS</span>
          </div>
          <div className="pvl-divider" />
          <div className="pvl-stat-col">
            <span className="pvl-mono pvl-stat-val">2,340</span>
            <span className="pvl-stat-lbl">REPS</span>
          </div>
          <div className="pvl-divider" />
          <div className="pvl-stat-col">
            <span className="pvl-mono pvl-stat-val">32</span>
            <span className="pvl-stat-lbl">MIN AVG</span>
          </div>
        </div>
      </div>

      {/* 3. 30-Day Activity */}
      <div className="pvl-card pvl-heatmap-card">
        <span className="pvl-sys-label">30D ACTIVITY · LOG</span>
        
        <div className="pvl-heatmap-grid">
          {rows.map((row, ri) => (
            <div key={ri} className="pvl-heatmap-row">
              {row.map((active, ci) => {
                const idx = ri * 6 + ci;
                const inStreak = active && idx >= streakStart;
                let c = "pvl-heatmap-cell";
                if (active) c += " active";
                if (inStreak) c += " streak";
                return <div key={ci} className={c} />;
              })}
            </div>
          ))}
        </div>

        <div className="pvl-heatmap-stats">
          <div className="pvl-heatmap-stat">
            <span className="pvl-mono pvl-heatmap-stat-num">14</span>
            <span className="pvl-heatmap-stat-lbl">LONGEST</span>
          </div>
          <div className="pvl-heatmap-div" />
          <div className="pvl-heatmap-stat">
            <span className="pvl-mono pvl-heatmap-stat-num">12</span>
            <span className="pvl-heatmap-stat-lbl">CURRENT</span>
          </div>
        </div>
      </div>

      {/* 4. Coach L */}
      <div className="pvl-card pvl-coach-card">
        <div className="pvl-coach-accent" />
        <span className="pvl-coach-lbl">ANALYSIS</span>
        <p className="pvl-coach-text">
          <span className="pvl-coach-glyph">» </span>
          You're putting in the work — consistency is the foundation everything else gets built on. Keep showing up and the results will follow.
        </p>
      </div>

      {/* 5. Recent Wins */}
      <div className="pvl-section">
        <span className="pvl-sys-label">OBSERVED WINS</span>
        <div className="pvl-wins-list">
          <div className="pvl-win-item">
            <span className="pvl-win-bullet">+</span>
            <span className="pvl-win-text">12-day training streak — serious consistency.</span>
          </div>
          <div className="pvl-win-item">
            <span className="pvl-win-bullet">+</span>
            <span className="pvl-win-text">Volume up 14% over last 10 sessions.</span>
          </div>
          <div className="pvl-win-item">
            <span className="pvl-win-bullet">+</span>
            <span className="pvl-win-text">16 sessions this month — well above average.</span>
          </div>
        </div>
      </div>

      {/* 6. Today's Focus */}
      <div className="pvl-section">
        <span className="pvl-sys-label">RECOMMENDED FOCUS · TODAY</span>
        <div className="pvl-focus-row">
          <div className="pvl-focus-pri">
            <div className="pvl-coach-accent" />
            <span className="pvl-sys-label">PRIMARY · 1</span>
            <span className="pvl-focus-val">Strength</span>
          </div>
          <div className="pvl-focus-sec">
            <span className="pvl-sys-label">SECONDARY · 2</span>
            <span className="pvl-focus-val-sm">Mobility Flow</span>
          </div>
        </div>
      </div>

    </div>
  );
}