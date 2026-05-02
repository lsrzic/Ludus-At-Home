import React from 'react';
import './accessibility-first.css';

export function AccessibilityFirst() {
  return (
    <div className="tvc-shell">
      <span className="tvc-eyebrow">FREE TRIAL</span>
      
      <h1 className="tvc-headline">Start your 7-day free trial</h1>
      <p className="tvc-subhead">Train like a champion with full access to our complete fitness system. Cancel anytime.</p>
      
      <div className="tvc-perks">
        <div className="tvc-perk">
          <div className="tvc-perk-icon-wrapper">
            <svg className="tvc-perk-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
          </div>
          <div className="tvc-perk-content">
            <h2 className="tvc-perk-title">Unlimited workouts</h2>
            <p className="tvc-perk-desc">Access every session, every day</p>
          </div>
        </div>

        <div className="tvc-perk">
          <div className="tvc-perk-icon-wrapper">
            <svg className="tvc-perk-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <circle cx="12" cy="12" r="6"></circle>
              <circle cx="12" cy="12" r="2"></circle>
            </svg>
          </div>
          <div className="tvc-perk-content">
            <h2 className="tvc-perk-title">Personalized plans</h2>
            <p className="tvc-perk-desc">Adapts to your goals and progress</p>
          </div>
        </div>

        <div className="tvc-perk">
          <div className="tvc-perk-icon-wrapper">
            <svg className="tvc-perk-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10"></line>
              <line x1="12" y1="20" x2="12" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="14"></line>
            </svg>
          </div>
          <div className="tvc-perk-content">
            <h2 className="tvc-perk-title">Performance tracking</h2>
            <p className="tvc-perk-desc">Watch your stats climb week over week</p>
          </div>
        </div>
      </div>

      <div className="tvc-pricing-container">
        <div className="tvc-pricing-row">
          <span className="tvc-pricing-label">Today</span>
          <span className="tvc-pricing-value">$0</span>
        </div>
        <div className="tvc-pricing-row">
          <span className="tvc-pricing-label">After 7 days</span>
          <span className="tvc-pricing-value">$9.99 / month</span>
        </div>
        <div className="tvc-pricing-row">
          <span className="tvc-pricing-label">Cancel anytime</span>
          <span className="tvc-pricing-value">Free</span>
        </div>
      </div>

      <div className="tvc-pricing-note">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--tvc-success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span className="tvc-pricing-note-text">No charge until your trial ends</span>
      </div>

      <div className="tvc-actions">
        <button className="tvc-btn tvc-btn-primary">
          Start my 7-day free trial
        </button>
        <button className="tvc-btn tvc-btn-secondary">
          Skip and use the free version
        </button>
      </div>

      <p className="tvc-legal">
        Subscription renews automatically. Cancel anytime. By continuing you agree to our Terms of Service.
      </p>
    </div>
  );
}
