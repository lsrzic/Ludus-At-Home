import React, { useState } from 'react';
import './hierarchy-first-sharp-mag.css';

export function HierarchyFirstSharpMag() {
  const [btnPressed, setBtnPressed] = useState(false);

  return (
    <div className="tvsm-shell">
      <div className="tvsm-frame">
        {/* ── MASTHEAD ── */}
        <div className="tvsm-masthead">
          <div className="tvsm-masthead-left">LUDUS · TRIAL EDITION</div>
          <div className="tvsm-masthead-right">ISSUE 01 · MMXXVI</div>
        </div>

        <div className="tvsm-content">
          {/* ── THE OFFER ── */}
          <section className="tvsm-offer-section">
            <div className="tvsm-eyebrow">
              <span className="tvsm-eyebrow-roman">I.</span> The Offer
            </div>
            
            <div className="tvsm-headline-lockup">
              <span className="tvsm-chapter-mark">I.</span>
              <h1 className="tvsm-offer-title">7 DAYS FREE</h1>
            </div>
            
            <div className="tvsm-price-chyron">
              $0 — <span className="tvsm-price-chyron-highlight">$9.99/MO</span> — CANCEL
            </div>
          </section>

          {/* ── THE VALUE ── */}
          <section className="tvsm-value-section">
            <div className="tvsm-eyebrow">
              <span className="tvsm-eyebrow-roman">II.</span> What's Included
            </div>
            
            <div className="tvsm-perks-list">
              <div className="tvsm-perk-row">
                <span className="tvsm-perk-num">01.</span>
                <div className="tvsm-perk-content">
                  <span className="tvsm-perk-label">Unlimited Plans</span>
                  <span className="tvsm-perk-desc">· every program</span>
                </div>
              </div>
              
              <div className="tvsm-perk-row">
                <span className="tvsm-perk-num">02.</span>
                <div className="tvsm-perk-content">
                  <span className="tvsm-perk-label">AI Coach</span>
                  <span className="tvsm-perk-desc">· real-time</span>
                </div>
              </div>

              <div className="tvsm-perk-row">
                <span className="tvsm-perk-num">03.</span>
                <div className="tvsm-perk-content">
                  <span className="tvsm-perk-label">Form Tracking</span>
                  <span className="tvsm-perk-desc">· every rep</span>
                </div>
              </div>

              <div className="tvsm-perk-row">
                <span className="tvsm-perk-num">04.</span>
                <div className="tvsm-perk-content">
                  <span className="tvsm-perk-label">Cancel Anytime</span>
                  <span className="tvsm-perk-desc">· two taps</span>
                </div>
              </div>
            </div>
          </section>

          {/* ── THE ACTION ── */}
          <section className="tvsm-action-section">
            <button 
              className="tvsm-cta-btn"
              onMouseDown={() => setBtnPressed(true)}
              onMouseUp={() => setBtnPressed(false)}
              onMouseLeave={() => setBtnPressed(false)}
              onTouchStart={() => setBtnPressed(true)}
              onTouchEnd={() => setBtnPressed(false)}
            >
              <span className="tvsm-cta-text">Start Free Trial</span>
              <svg className="tvsm-cta-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>

            <button className="tvsm-skip-btn">
              <span className="tvsm-skip-text">Or Continue Free</span>
              <span className="tvsm-skip-arrow">→</span>
            </button>

            <div className="tvsm-eyebrow" style={{ marginTop: 0, justifyContent: 'center' }}>
              <span className="tvsm-eyebrow-roman">III.</span> The Fine Print
            </div>
            
            <div className="tvsm-legal">
              Subscription renews automatically. Cancel anytime.<br/>
              By continuing you agree to our Terms of Service.
            </div>
          </section>

          {/* ── COLOPHON ── */}
          <div className="tvsm-colophon">
            LUDUS AT HOME · ROME · <span className="tvsm-colophon-roman">MMXXVI</span>
          </div>
        </div>
      </div>
    </div>
  );
}
