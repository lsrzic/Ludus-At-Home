import { useEffect, useState } from "react";
import "./enter-arena.css";

const READINESS = { score: 78, delta: -12 };
const STREAK = 12;
const VOLUME = "8.4K";

const DAYS = [
  { done: true,  label: "M" },
  { done: true,  label: "T" },
  { done: true,  label: "W" },
  { done: false, label: "T" },
  { done: true,  label: "F" },
  { done: true,  label: "S" },
  { done: false, label: "S" },
];

const PROTOCOLS = [
  {
    id: "all-round-featured",
    type: "All-Round",
    tag: "FULL BODY",
    duration: "42 MIN",
    level: "ADVANCED",
    ready: true,
    gradient: "linear-gradient(160deg, #3A2A10 0%, #1a1408 60%, #111 100%)",
    accentLine: "#D4A84B",
  },
  {
    id: "strength",
    type: "Strength",
    tag: "UPPER BODY",
    duration: "38 MIN",
    level: "HARD",
    ready: false,
    gradient: "linear-gradient(160deg, #1a1f2e 0%, #0f1318 60%, #111 100%)",
    accentLine: "#5A7FA8",
  },
  {
    id: "conditioning",
    type: "Conditioning",
    tag: "CARDIO",
    duration: "25 MIN",
    level: "INTENSE",
    ready: false,
    gradient: "linear-gradient(160deg, #2a1515 0%, #180e0e 60%, #111 100%)",
    accentLine: "#A85A5A",
  },
  {
    id: "all-round-2",
    type: "All-Round",
    tag: "LEGS + CORE",
    duration: "35 MIN",
    level: "MODERATE",
    ready: false,
    gradient: "linear-gradient(160deg, #181f18 0%, #0f150f 60%, #111 100%)",
    accentLine: "#5A8A5A",
  },
];

function getStatusLabel(score: number) {
  if (score >= 85) return "PEAK";
  if (score >= 70) return "SHARP";
  if (score >= 50) return "STEADY";
  if (score >= 30) return "MEASURED";
  return "RECOVERY";
}

export function EnterArena() {
  const [mounted, setMounted] = useState(false);
  const [btnPressed, setBtnPressed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  const statusLabel = getStatusLabel(READINESS.score);
  const deltaSign = READINESS.delta > 0 ? "↑" : "↓";

  return (
    <div className="ea-shell">

      {/* ── Header ── */}
      <header className={`ea-header ${mounted ? "ea-fade-in" : ""}`}>
        <div className="ea-logo-mark">
          <span className="ea-logo-l">L</span>
          <div className="ea-logo-wordmark">
            <span className="ea-logo-top">LUDUS</span>
            <span className="ea-logo-sub">AT HOME</span>
          </div>
        </div>
        <button className="ea-icon-btn" aria-label="Notifications">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M11 3C7.686 3 5 5.686 5 9v4l-1.5 2.5h15L17 13V9c0-3.314-2.686-6-6-6Z" stroke="#8A8A8A" strokeWidth="1.5" strokeLinejoin="round"/>
            <path d="M9 18a2 2 0 0 0 4 0" stroke="#8A8A8A" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </header>

      {/* ── Greeting ── */}
      <section className={`ea-greeting ${mounted ? "ea-slide-up" : ""}`}>
        <p className="ea-greeting-sub">Welcome back</p>
        <h1 className="ea-greeting-main">Let's Train</h1>
      </section>

      {/* ── Stats Row ── */}
      <div className={`ea-stats-row ${mounted ? "ea-slide-up ea-delay-1" : ""}`}>
        <div className="ea-stat-card">
          <div className="ea-stat-top">
            <span className="ea-stat-value">{READINESS.score}</span>
            <span className={`ea-stat-delta ${READINESS.delta < 0 ? "ea-delta-down" : "ea-delta-up"}`}>
              {deltaSign}{Math.abs(READINESS.delta)}
            </span>
          </div>
          <span className="ea-stat-label">READINESS</span>
          <span className="ea-stat-sub">{statusLabel}</span>
        </div>
        <div className="ea-stat-card">
          <div className="ea-stat-top">
            <span className="ea-stat-value">{STREAK}</span>
          </div>
          <span className="ea-stat-label">STREAK</span>
          <span className="ea-stat-sub">DAYS</span>
        </div>
        <div className="ea-stat-card">
          <div className="ea-stat-top">
            <span className="ea-stat-value">{VOLUME}</span>
          </div>
          <span className="ea-stat-label">WEEKLY VOL</span>
          <span className="ea-stat-sub">LBS</span>
        </div>
      </div>

      {/* ── Protocols Section ── */}
      <section className={`ea-protocols-section ${mounted ? "ea-slide-up ea-delay-2" : ""}`}>
        <div className="ea-section-header">
          <span className="ea-section-title">PROTOCOLS</span>
          <button className="ea-see-all">See all</button>
        </div>

        <div className="ea-cards-grid">
          {PROTOCOLS.map((p) => (
            <div
              key={p.id}
              className="ea-card"
              style={{ background: p.gradient }}
            >
              {/* Accent corner line */}
              <div className="ea-card-accent" style={{ background: p.accentLine }} />

              {/* Top badges */}
              <div className="ea-card-badges">
                {p.ready && (
                  <span className="ea-badge-ready">READY</span>
                )}
              </div>

              {/* Gradient overlay + text */}
              <div className="ea-card-footer">
                <div className="ea-card-overlay" />
                <span className="ea-card-tag">{p.tag}</span>
                <span className="ea-card-type">{p.type}</span>
                <div className="ea-card-meta">
                  <span className="ea-card-duration">{p.duration}</span>
                  <span className="ea-card-dot">·</span>
                  <span className="ea-card-level">{p.level}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className={`ea-cta-section ${mounted ? "ea-slide-up ea-delay-3" : ""}`}>
        <button
          className={`ea-cta-btn ${btnPressed ? "ea-cta-pressed" : ""}`}
          onMouseDown={() => setBtnPressed(true)}
          onMouseUp={() => setBtnPressed(false)}
          onMouseLeave={() => setBtnPressed(false)}
          onTouchStart={() => setBtnPressed(true)}
          onTouchEnd={() => setBtnPressed(false)}
        >
          <span className="ea-cta-text">ENTER THE ARENA</span>
        </button>
      </section>

      {/* ── 7-Dot Streak Tracker ── */}
      <section className={`ea-dots-section ${mounted ? "ea-slide-up ea-delay-4" : ""}`}>
        <div className="ea-dots-header">
          <span className="ea-dots-label">THIS WEEK</span>
          <span className="ea-dots-streak">{STREAK} DAY STREAK</span>
        </div>
        <div className="ea-dots-row">
          {DAYS.map((day, i) => (
            <div key={i} className="ea-dot-col">
              <div
                className={`ea-dot ${day.done ? "ea-dot-filled" : "ea-dot-empty"} ${i === 6 ? "ea-dot-today" : ""}`}
              />
              <span className={`ea-dot-label ${i === 6 ? "ea-dot-label-today" : ""}`}>{day.label}</span>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
