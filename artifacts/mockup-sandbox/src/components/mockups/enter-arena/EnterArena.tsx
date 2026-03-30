import { useEffect, useRef, useState } from "react";
import "./enter-arena.css";

const SCORE = 78;
const DELTA = 5;
const STREAK = 12;
const PROTOCOL = {
  code: "PWR-039",
  type: "POWER / STRENGTH",
  duration: "39 MIN",
  sets: 5,
  status: "ACTIVE",
};

const DAYS = [
  { done: true, label: "M" },
  { done: true, label: "T" },
  { done: false, label: "W" },
  { done: true, label: "T" },
  { done: true, label: "F" },
  { done: true, label: "S" },
  { done: false, label: "S" },
];

function getCoachLine(score: number) {
  if (score >= 80) return "The iron is ready. So are you.";
  if (score >= 60) return "Earned ground is never given back.";
  if (score >= 40) return "The body protests. The will decides.";
  return "Even gladiators bleed. Show up anyway.";
}

function getStatusLabel(score: number) {
  if (score >= 85) return "PEAK";
  if (score >= 70) return "SHARP";
  if (score >= 50) return "STEADY";
  if (score >= 30) return "MEASURED";
  return "RECOVERY";
}

function getStatusColor(score: number) {
  if (score >= 80) return "#4AE88A";
  if (score >= 60) return "#C8983C";
  if (score >= 40) return "#E8C870";
  return "#E85D4A";
}

export function EnterArena() {
  const [mounted, setMounted] = useState(false);
  const [scanDone, setScanDone] = useState(false);
  const [btnHover, setBtnHover] = useState(false);
  const [btnPressed, setBtnPressed] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setMounted(true), 80);
    const t2 = setTimeout(() => setScanDone(true), 1500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const statusLabel = getStatusLabel(SCORE);
  const statusColor = getStatusColor(SCORE);
  const coachLine = getCoachLine(SCORE);

  return (
    <div className="ea-shell">
      {/* Ambient background glow */}
      <div className="ea-bg-glow" />

      {/* ── Header ── */}
      <header className={`ea-header ${mounted ? "ea-fade-in" : ""}`}>
        <div className="ea-logo-mark">
          <span className="ea-logo-l">L</span>
          <div className="ea-logo-wordmark">
            <span className="ea-logo-top">LUDUS</span>
            <span className="ea-logo-sub">AT HOME</span>
          </div>
        </div>
        <button className="ea-icon-btn" aria-label="Progress">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="10" width="3" height="8" rx="1" fill="#C8983C"/>
            <rect x="7" y="6" width="3" height="12" rx="1" fill="#C8983C" opacity="0.7"/>
            <rect x="12" y="3" width="3" height="15" rx="1" fill="#C8983C" opacity="0.45"/>
            <rect x="17" y="8" width="3" height="10" rx="1" fill="#C8983C" opacity="0.25"/>
          </svg>
        </button>
      </header>

      {/* ── Readiness Score — architectural, not decorative ── */}
      <section className={`ea-readiness ${mounted ? "ea-slide-up" : ""}`}>
        <div className="ea-readiness-label">
          <span className="ea-eyebrow">COMBAT READINESS</span>
          <span className="ea-divider-line" />
          <span className="ea-delta" style={{ color: DELTA > 0 ? "#4AE88A" : "#E85D4A" }}>
            {DELTA > 0 ? "↑" : "↓"}{Math.abs(DELTA)}
          </span>
        </div>

        <div className="ea-score-row">
          <span className="ea-score-number">{SCORE}</span>
          <div className="ea-score-meta">
            <span className="ea-status-badge" style={{ color: statusColor, borderColor: statusColor }}>
              {statusLabel}
            </span>
            <span className="ea-score-max">/ 100</span>
          </div>
        </div>

        {/* Architectural scan bar */}
        <div className="ea-scan-track">
          <div
            className="ea-scan-fill"
            style={{
              width: mounted ? `${SCORE}%` : "0%",
              backgroundColor: statusColor,
            }}
          />
          <div
            className="ea-scan-cursor"
            style={{
              left: mounted ? `${SCORE}%` : "0%",
              borderColor: statusColor,
              boxShadow: mounted ? `0 0 8px ${statusColor}60` : "none",
            }}
          />
        </div>

        <p className="ea-coach-line">
          <em>{coachLine}</em>
        </p>
      </section>

      {/* ── Mission Brief (Protocol Card) ── */}
      <section className={`ea-mission ${mounted ? "ea-slide-up ea-delay-1" : ""}`}>
        <div className="ea-mission-stripe" />
        <div className="ea-mission-body">
          <div className="ea-mission-top">
            <div>
              <div className="ea-eyebrow ea-eyebrow-dim">MISSION BRIEF</div>
              <div className="ea-mission-code">{PROTOCOL.code}</div>
            </div>
            <div className="ea-mission-meta-right">
              <span className="ea-mission-active-dot" />
              <span className="ea-mission-status">STATUS: {PROTOCOL.status}</span>
            </div>
          </div>

          <div className="ea-mission-name">{PROTOCOL.type}</div>

          <div className="ea-mission-specs">
            <div className="ea-spec">
              <span className="ea-spec-val">{PROTOCOL.duration}</span>
              <span className="ea-spec-key">DURATION</span>
            </div>
            <div className="ea-spec-divider" />
            <div className="ea-spec">
              <span className="ea-spec-val">{PROTOCOL.sets}</span>
              <span className="ea-spec-key">CIRCUITS</span>
            </div>
            <div className="ea-spec-divider" />
            <div className="ea-spec">
              <span className="ea-spec-val">HIGH</span>
              <span className="ea-spec-key">INTENSITY</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA — the emotional climax ── */}
      <section className={`ea-cta-section ${mounted ? "ea-slide-up ea-delay-2" : ""}`}>
        <button
          className={`ea-cta-btn ${btnHover ? "ea-cta-hover" : ""} ${btnPressed ? "ea-cta-pressed" : ""}`}
          onMouseEnter={() => setBtnHover(true)}
          onMouseLeave={() => { setBtnHover(false); setBtnPressed(false); }}
          onMouseDown={() => setBtnPressed(true)}
          onMouseUp={() => setBtnPressed(false)}
          onTouchStart={() => setBtnPressed(true)}
          onTouchEnd={() => setBtnPressed(false)}
        >
          <span className="ea-cta-text">ENTER THE ARENA</span>
          <div className="ea-cta-sweep" />
        </button>
        <p className="ea-cta-whisper">The gates have been opened.</p>
      </section>

      {/* ── Legacy Tracker ── */}
      <section className={`ea-legacy ${mounted ? "ea-slide-up ea-delay-3" : ""}`}>
        <div className="ea-legacy-header">
          <span className="ea-eyebrow ea-eyebrow-dim">LEGACY BUILT</span>
          <span className="ea-legacy-count">{STREAK} CONSECUTIVE DAYS</span>
        </div>
        <div className="ea-legacy-bars">
          {DAYS.map((day, i) => (
            <div key={i} className="ea-bar-col">
              <div className="ea-bar-track">
                <div
                  className="ea-bar-fill"
                  style={{
                    height: day.done ? (mounted ? "100%" : "0%") : "0%",
                    transitionDelay: mounted ? `${800 + i * 80}ms` : "0ms",
                    backgroundColor: i === 6
                      ? day.done ? "#E8C870" : "transparent"
                      : day.done ? "#C8983C" : "transparent",
                    border: i === 6 && !day.done ? "1px solid #C8983C" : "none",
                  }}
                />
              </div>
              <span className={`ea-bar-label ${i === 6 ? "ea-bar-today" : ""}`}>{day.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
