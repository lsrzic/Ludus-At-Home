import React, { useState } from 'react';
import './hierarchy-first-sharp.css';

export function HierarchyFirstSharp() {
  const [btnPressed, setBtnPressed] = useState(false);

  return (
    <div className="tva1-shell">
      
      {/* ── THE OFFER ── */}
      <section className="tva1-offer-section">
        <div className="tva1-eyebrow">
          <div className="tva1-eyebrow-square" />
          The Offer
        </div>
        <h1 className="tva1-offer-title">
          <span className="tva1-offer-title-top">7 DAYS</span>
          <span className="tva1-offer-title-bottom">FREE</span>
        </h1>
        <div className="tva1-offer-subtitle">Then $9.99 / month</div>
      </section>

      <div className="tva1-divider" />

      {/* ── THE VALUE ── */}
      <section className="tva1-value-section">
        <div className="tva1-eyebrow">
          <div className="tva1-eyebrow-square" />
          What You Get
        </div>
        
        <div className="tva1-perks-list">
          <div className="tva1-perk-row">
            <span className="tva1-perk-num">01.</span>
            <span className="tva1-perk-label">Unlimited Plans</span>
          </div>
          
          <div className="tva1-perk-row">
            <span className="tva1-perk-num">02.</span>
            <span className="tva1-perk-label">AI Coach</span>
          </div>

          <div className="tva1-perk-row">
            <span className="tva1-perk-num">03.</span>
            <span className="tva1-perk-label">Form Tracking</span>
          </div>

          <div className="tva1-perk-row">
            <span className="tva1-perk-num">04.</span>
            <span className="tva1-perk-label">Cancel Anytime</span>
          </div>
        </div>
      </section>

      <div className="tva1-divider" />

      {/* ── THE ACTION ── */}
      <section className="tva1-action-section">
        <div className="tva1-price-recap">
          $0 today · $9.99/mo after · cancel anytime
        </div>
        
        <button 
          className="tva1-cta-btn"
          onMouseDown={() => setBtnPressed(true)}
          onMouseUp={() => setBtnPressed(false)}
          onMouseLeave={() => setBtnPressed(false)}
          onTouchStart={() => setBtnPressed(true)}
          onTouchEnd={() => setBtnPressed(false)}
        >
          <span className="tva1-cta-text">Start Free Trial</span>
        </button>

        <button className="tva1-skip-btn">
          <span className="tva1-skip-text">Continue without trial</span>
        </button>

        <div className="tva1-legal">
          Subscription renews automatically. Cancel anytime.<br/>
          By continuing you agree to our Terms of Service.
        </div>
      </section>

    </div>
  );
}
