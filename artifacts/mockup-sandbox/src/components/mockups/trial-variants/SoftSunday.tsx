import React, { useState } from 'react';
import './soft-sunday.css';

export function SoftSunday() {
  const [btnPressed, setBtnPressed] = useState(false);

  return (
    <div className="tvss-shell">
      <div className="tvss-blob-container" />
      
      <div className="tvss-content">
        <div className="tvss-hero-art">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        </div>

        <section className="tvss-offer-section">
          <h1 className="tvss-offer-title">Try Ludus free for 7 days.</h1>
          <p className="tvss-offer-subtitle">We think you'll love it. If not, cancel anytime — no awkward emails, no questions.</p>
        </section>

        <section className="tvss-value-section">
          <h2 className="tvss-section-header">What's included</h2>
          <div className="tvss-perks-list">
            <div className="tvss-perk-card">
              <div className="tvss-perk-emoji">🏋️‍♀️</div>
              <div className="tvss-perk-text">
                <span className="tvss-perk-title">Unlimited workouts</span>
                <span className="tvss-perk-desc">Access to all plans and programs</span>
              </div>
            </div>
            
            <div className="tvss-perk-card">
              <div className="tvss-perk-emoji">🤖</div>
              <div className="tvss-perk-text">
                <span className="tvss-perk-title">Your own AI coach</span>
                <span className="tvss-perk-desc">Personalized guidance and pacing</span>
              </div>
            </div>

            <div className="tvss-perk-card">
              <div className="tvss-perk-emoji">📐</div>
              <div className="tvss-perk-text">
                <span className="tvss-perk-title">Form feedback</span>
                <span className="tvss-perk-desc">Real-time tracking and corrections</span>
              </div>
            </div>

            <div className="tvss-perk-card">
              <div className="tvss-perk-emoji">✌️</div>
              <div className="tvss-perk-text">
                <span className="tvss-perk-title">Cancel anytime</span>
                <span className="tvss-perk-desc">No commitments or hidden fees</span>
              </div>
            </div>
          </div>
        </section>

        <section className="tvss-pricing-section">
          <h2 className="tvss-section-header" style={{ marginBottom: '8px' }}>Pricing</h2>
          <div className="tvss-pricing-line">
            Free for 7 days, then $9.99/month.<br />Cancel whenever.
          </div>
        </section>

        <section className="tvss-action-section">
          <button 
            className="tvss-cta-btn"
            style={btnPressed ? { transform: 'translateY(0)', boxShadow: '0 4px 12px rgba(232, 153, 104, 0.35)' } : {}}
            onMouseDown={() => setBtnPressed(true)}
            onMouseUp={() => setBtnPressed(false)}
            onMouseLeave={() => setBtnPressed(false)}
            onTouchStart={() => setBtnPressed(true)}
            onTouchEnd={() => setBtnPressed(false)}
          >
            <span className="tvss-cta-text">Start my free trial</span>
          </button>

          <div className="tvss-reassurance-row">
            <span className="tvss-reassurance-item tvss-reassurance-green">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              No charge today
            </span>
            <span className="tvss-reassurance-item tvss-reassurance-clay">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
              Cancel in two taps
            </span>
          </div>

          <button className="tvss-skip-btn">
            <span className="tvss-skip-text">Maybe later</span>
          </button>

          <div className="tvss-legal">
            By continuing you agree to our Terms
          </div>
        </section>
      </div>
    </div>
  );
}
