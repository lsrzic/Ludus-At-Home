import React, { useState } from 'react';
import './hierarchy-first-pricing.css';

export function HierarchyFirstPricing() {
  const [btnPressed, setBtnPressed] = useState(false);

  return (
    <div className="tva2-shell">
      
      {/* ── THE OFFER ── */}
      <section className="tva2-offer-section">
        <div className="tva2-eyebrow">
          <div className="tva2-eyebrow-dash" />
          The Offer
        </div>
        <h1 className="tva2-offer-title">7 Days Free</h1>
        <div className="tva2-offer-subtitle">Then <span>$9.99 / month</span></div>
        
        <div className="tva2-pricing-card">
          <div className="tva2-pricing-row">
            <span className="tva2-pricing-label">Today</span>
            <span className="tva2-pricing-value">$0</span>
          </div>
          <div className="tva2-pricing-row">
            <span className="tva2-pricing-label">After 7 Days</span>
            <span className="tva2-pricing-value tva2-crimson-text">$9.99 / month</span>
          </div>
          <div className="tva2-pricing-row">
            <span className="tva2-pricing-label">Cancel</span>
            <span className="tva2-pricing-value">Anytime</span>
          </div>
        </div>
      </section>

      <div className="tva2-divider" />

      {/* ── THE VALUE ── */}
      <section className="tva2-value-section">
        <div className="tva2-eyebrow">
          <div className="tva2-eyebrow-dash" />
          What You Get
        </div>
        
        <div className="tva2-perks-list">
          <div className="tva2-perk-row">
            <div className="tva2-perk-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <div className="tva2-perk-content">
              <span className="tva2-perk-title">Unlimited Plans</span>
              <span className="tva2-perk-desc">Train any session, any time</span>
            </div>
          </div>
          
          <div className="tva2-perk-row">
            <div className="tva2-perk-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
              </svg>
            </div>
            <div className="tva2-perk-content">
              <span className="tva2-perk-title">AI Coach</span>
              <span className="tva2-perk-desc">Real-time feedback & adaptation</span>
            </div>
          </div>

          <div className="tva2-perk-row">
            <div className="tva2-perk-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 20V10" />
                <path d="M12 20V4" />
                <path d="M6 20v-6" />
              </svg>
            </div>
            <div className="tva2-perk-content">
              <span className="tva2-perk-title">Form Tracking</span>
              <span className="tva2-perk-desc">Detailed analytics & metrics</span>
            </div>
          </div>

          <div className="tva2-perk-row">
            <div className="tva2-perk-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
            </div>
            <div className="tva2-perk-content">
              <span className="tva2-perk-title">Cancel Anytime</span>
              <span className="tva2-perk-desc">No commitments or hidden fees</span>
            </div>
          </div>
        </div>
      </section>

      <div className="tva2-divider" />

      {/* ── THE ACTION ── */}
      <section className="tva2-action-section">
        <div className="tva2-confidence-line">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          No charge until your trial ends
        </div>
        
        <button 
          className="tva2-cta-btn"
          onMouseDown={() => setBtnPressed(true)}
          onMouseUp={() => setBtnPressed(false)}
          onMouseLeave={() => setBtnPressed(false)}
          onTouchStart={() => setBtnPressed(true)}
          onTouchEnd={() => setBtnPressed(false)}
        >
          <span className="tva2-cta-text">Start Free Trial</span>
        </button>

        <button className="tva2-skip-btn">
          <span className="tva2-skip-text">Skip and continue free</span>
        </button>

        <div className="tva2-legal">
          Subscription renews automatically. Cancel anytime.<br/>
          By continuing you agree to our Terms of Service.
        </div>
      </section>

    </div>
  );
}
