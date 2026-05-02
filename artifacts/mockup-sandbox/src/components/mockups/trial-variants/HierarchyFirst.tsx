import React, { useState } from 'react';
import './hierarchy-first.css';

export function HierarchyFirst() {
  const [btnPressed, setBtnPressed] = useState(false);

  return (
    <div className="tva-shell">
      
      {/* ── THE OFFER ── */}
      <section className="tva-offer-section">
        <div className="tva-eyebrow">The Offer</div>
        <h1 className="tva-offer-title">7 Days Free</h1>
        <div className="tva-offer-subtitle">Then $9.99 / month</div>
        <div className="tva-offer-desc">Train like a champion. Cancel anytime.</div>
      </section>

      <div className="tva-divider" />

      {/* ── THE VALUE ── */}
      <section className="tva-value-section">
        <div className="tva-eyebrow">What You Get</div>
        
        <div className="tva-perks-grid">
          <div className="tva-perk-item">
            <div className="tva-perk-icon-wrap">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <span className="tva-perk-label">Unlimited Plans</span>
          </div>
          
          <div className="tva-perk-item">
            <div className="tva-perk-icon-wrap">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
              </svg>
            </div>
            <span className="tva-perk-label">AI Coach</span>
          </div>

          <div className="tva-perk-item">
            <div className="tva-perk-icon-wrap">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 20V10" />
                <path d="M12 20V4" />
                <path d="M6 20v-6" />
              </svg>
            </div>
            <span className="tva-perk-label">Form Tracking</span>
          </div>

          <div className="tva-perk-item">
            <div className="tva-perk-icon-wrap">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
            </div>
            <span className="tva-perk-label">Cancel Anytime</span>
          </div>
        </div>
      </section>

      <div className="tva-divider" />

      {/* ── THE ACTION ── */}
      <section className="tva-action-section">
        <div className="tva-eyebrow" style={{ width: '100%', textAlign: 'left' }}>Get Started</div>
        
        <button 
          className="tva-cta-btn"
          style={{ opacity: btnPressed ? 0.8 : 1 }}
          onMouseDown={() => setBtnPressed(true)}
          onMouseUp={() => setBtnPressed(false)}
          onMouseLeave={() => setBtnPressed(false)}
          onTouchStart={() => setBtnPressed(true)}
          onTouchEnd={() => setBtnPressed(false)}
        >
          <span className="tva-cta-text">Start Free Trial</span>
        </button>

        <button className="tva-skip-btn">
          <span className="tva-skip-text">No thanks, continue without trial</span>
        </button>

        <div className="tva-legal">
          Subscription renews automatically. Cancel anytime.<br/>
          By continuing you agree to our Terms of Service.
        </div>
      </section>

    </div>
  );
}
