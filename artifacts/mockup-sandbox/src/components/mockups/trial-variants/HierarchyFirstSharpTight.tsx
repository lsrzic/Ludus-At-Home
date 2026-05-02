import React, { useState } from 'react';
import './hierarchy-first-sharp-tight.css';

export function HierarchyFirstSharpTight() {
  const [btnPressed, setBtnPressed] = useState(false);

  return (
    <div className="tvst-shell">
      
      {/* ── HEADER ── */}
      <header className="tvst-header">
        <div className="tvst-header-back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </div>
        <div className="tvst-header-title">Trial</div>
        <div className="tvst-header-step">1/3</div>
      </header>

      {/* ── THE OFFER ── */}
      <section className="tvst-offer-section">
        <div className="tvst-eyebrow-wrap">
          <div className="tvst-eyebrow">
            <div className="tvst-eyebrow-square" />
            The Offer
          </div>
          <div className="tvst-eyebrow-counter">01 / 03</div>
        </div>
        <h1 className="tvst-offer-title">
          7 DAYS FREE
        </h1>
      </section>

      <div className="tvst-divider" />

      {/* ── THE VALUE ── */}
      <section className="tvst-value-section">
        <div className="tvst-eyebrow-wrap">
          <div className="tvst-eyebrow">
            <div className="tvst-eyebrow-square" />
            What You Get
          </div>
          <div className="tvst-eyebrow-counter">02 / 03</div>
        </div>
        
        <div className="tvst-perks-list">
          <div className="tvst-perk-row">
            <span className="tvst-perk-num">01.</span>
            <div className="tvst-perk-content">
              <span className="tvst-perk-label">Unlimited Plans</span>
              <span className="tvst-perk-desc">Every program, all difficulty levels.</span>
            </div>
          </div>
          
          <div className="tvst-perk-row">
            <span className="tvst-perk-num">02.</span>
            <div className="tvst-perk-content">
              <span className="tvst-perk-label">AI Coach</span>
              <span className="tvst-perk-desc">Real-time guidance that adapts to your recovery.</span>
            </div>
          </div>

          <div className="tvst-perk-row">
            <span className="tvst-perk-num">03.</span>
            <div className="tvst-perk-content">
              <span className="tvst-perk-label">Form Tracking</span>
              <span className="tvst-perk-desc">Camera-based feedback on every rep.</span>
            </div>
          </div>

          <div className="tvst-perk-row">
            <span className="tvst-perk-num">04.</span>
            <div className="tvst-perk-content">
              <span className="tvst-perk-label">Cancel Anytime</span>
              <span className="tvst-perk-desc">Two taps. No retention emails.</span>
            </div>
          </div>
        </div>
      </section>

      <div className="tvst-divider" />

      {/* ── THE ACTION & TERMS ── */}
      <section className="tvst-action-section">
        <div className="tvst-eyebrow-wrap" style={{ marginBottom: '24px' }}>
          <div className="tvst-eyebrow">
            <div className="tvst-eyebrow-square" />
            Terms
          </div>
          <div className="tvst-eyebrow-counter">03 / 03</div>
        </div>

        <div className="tvst-price-recap">
          $0 TODAY · <span className="crimson">$9.99/MO AFTER</span> · CANCEL ANYTIME
        </div>
        
        <button 
          className="tvst-cta-btn"
          onMouseDown={() => setBtnPressed(true)}
          onMouseUp={() => setBtnPressed(false)}
          onMouseLeave={() => setBtnPressed(false)}
          onTouchStart={() => setBtnPressed(true)}
          onTouchEnd={() => setBtnPressed(false)}
        >
          <span className="tvst-cta-text">Start Free Trial →</span>
        </button>

        <button className="tvst-skip-btn">
          <span className="tvst-skip-text">‹ Continue without trial</span>
        </button>

        <div className="tvst-legal">
          Subscription renews automatically. Cancel anytime.<br/>
          By continuing you agree to our Terms of Service.
        </div>
      </section>

    </div>
  );
}
