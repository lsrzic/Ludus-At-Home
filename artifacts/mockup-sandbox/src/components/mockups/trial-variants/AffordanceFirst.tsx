import { useState, useEffect } from 'react';
import './affordance-first.css';

const PERKS = [
  { 
    id: 1,
    title: 'UNLIMITED WORKOUTS', 
    desc: 'Access every session, every day. Train your way with hundreds of premium routines designed by elite coaches.' 
  },
  { 
    id: 2,
    title: 'AI-PERSONALIZED PLANS', 
    desc: 'Adapts to your goals and progress. Our algorithm tweaks your volume and intensity based on your daily readiness.' 
  },
  { 
    id: 3,
    title: 'PERFORMANCE TRACKING', 
    desc: 'Watch your stats climb week over week. Comprehensive dashboards to keep you accountable and motivated.' 
  },
  { 
    id: 4,
    title: 'CHAMPION PROGRAMS', 
    desc: 'Elite training methods, zero fluff. Learn from the pros with structured multi-week programs.' 
  },
];

export function AffordanceFirst() {
  const [mounted, setMounted] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(1); // First open by default

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleAccordion = (id: number) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  return (
    <div className={`tvb-shell ${mounted ? 'tvb-fade-in' : ''}`}>
      <div className="tvb-scroll-content">
        
        <header className="tvb-header">
          <div className="tvb-badge">
            <span className="tvb-badge-num">7</span>
            <span className="tvb-badge-text">DAYS FREE</span>
          </div>
          <h1 className="tvb-title">ENTER THE ARENA</h1>
          <p className="tvb-subtitle">START FREE. TRAIN LIKE A CHAMPION.</p>
        </header>

        {/* ── Two Top Cards ── */}
        <div className="tvb-top-cards">
          <button className="tvb-btn-primary-card">
            <div className="tvb-card-content">
              <span className="tvb-card-title">Start 7-day free trial</span>
              <span className="tvb-card-subtitle">Recommended</span>
            </div>
            <div className="tvb-card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </button>
          
          <button className="tvb-btn-secondary-card">
            <div className="tvb-card-content">
              <span className="tvb-card-title">Continue with free version</span>
              <span className="tvb-card-subtitle">Limited access</span>
            </div>
            <div className="tvb-card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </button>
        </div>

        {/* ── Pricing Strip ── */}
        <div className="tvb-pricing-strip">
          <span>$0 today</span>
          <span className="tvb-dot">·</span>
          <span>then $9.99/month</span>
          <span className="tvb-dot">·</span>
          <span>cancel anytime</span>
        </div>

        {/* ── Perks Accordion ── */}
        <div className="tvb-perks">
          <h2 className="tvb-section-title">WHAT YOU GET</h2>
          <div className="tvb-accordion-list">
            {PERKS.map(perk => {
              const isExpanded = expandedId === perk.id;
              return (
                <button 
                  key={perk.id} 
                  className={`tvb-accordion-item ${isExpanded ? 'tvb-expanded' : ''}`}
                  onClick={() => toggleAccordion(perk.id)}
                >
                  <div className="tvb-accordion-header">
                    <span className="tvb-accordion-title">{perk.title}</span>
                    <div className={`tvb-accordion-icon ${isExpanded ? 'tvb-icon-rotated' : ''}`}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                  <div className="tvb-accordion-body-wrap">
                    <p className="tvb-accordion-body">{perk.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom padding for sticky bar */}
        <div className="tvb-bottom-spacer" />
      </div>

      {/* ── Sticky Bottom Bar ── */}
      <div className="tvb-sticky-bottom">
        <button className="tvb-btn-primary">
          <span>START FREE TRIAL</span>
        </button>
        <button className="tvb-btn-skip">
          <span>CONTINUE FREE</span>
        </button>
        <p className="tvb-legal">
          Subscription renews automatically. Cancel anytime.
          By continuing you agree to our Terms of Service.
        </p>
      </div>

    </div>
  );
}
