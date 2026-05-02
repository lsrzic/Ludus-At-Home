import React, { useState, useEffect } from 'react';
import './conversion-stack.css';

export function ConversionStack() {
  const [btnPressed, setBtnPressed] = useState(false);
  const [isAnnual, setIsAnnual] = useState(true);
  
  // Fake countdown
  const [time, setTime] = useState("23:47:12");
  
  useEffect(() => {
    const timer = setInterval(() => {
      // Just toggle the seconds slightly to look alive
      setTime(prev => {
        const parts = prev.split(':');
        let s = parseInt(parts[2], 10) - 1;
        let m = parseInt(parts[1], 10);
        if (s < 0) {
          s = 59;
          m -= 1;
        }
        return `${parts[0]}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="tvcs-shell">
      {/* 1. Urgency Strip */}
      <div className="tvcs-urgency">
        🕒 LIMITED — OFFER ENDS IN {time}
      </div>

      <div className="tvcs-content">
        {/* 2. Press Logos */}
        <div className="tvcs-press">
          MEN'S HEALTH · GQ · WIRED · THE NEW YORK TIMES · TECHCRUNCH
        </div>

        {/* 3. & 4. Header area */}
        <div className="tvcs-hero-header">
          <div className="tvcs-stars-row">
            <div className="tvcs-stars">★★★★★</div>
            <div className="tvcs-stars-text">4.9 — JOINED BY 2,400,000+ ATHLETES</div>
          </div>
          <h1 className="tvcs-headline">Get Premium</h1>
        </div>

        {/* 5. Plan Comparison */}
        <table className="tvcs-table">
          <thead>
            <tr>
              <th></th>
              <th className="tvcs-col-free">FREE</th>
              <th className="tvcs-col-premium">
                PREMIUM
                <span className="tvcs-best-value">BEST VALUE</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Unlimited Plans</td>
              <td><span className="tvcs-cross">✗</span></td>
              <td><span className="tvcs-check">✓</span></td>
            </tr>
            <tr>
              <td>AI Coach</td>
              <td><span className="tvcs-cross">✗</span></td>
              <td><span className="tvcs-check">✓</span></td>
            </tr>
            <tr>
              <td>Form Tracking</td>
              <td><span className="tvcs-cross">✗</span></td>
              <td><span className="tvcs-check">✓</span></td>
            </tr>
            <tr>
              <td>Custom Programs</td>
              <td><span className="tvcs-cross">✗</span></td>
              <td><span className="tvcs-check">✓</span></td>
            </tr>
            <tr>
              <td>Priority Support</td>
              <td><span className="tvcs-cross">✗</span></td>
              <td><span className="tvcs-check">✓</span></td>
            </tr>
          </tbody>
        </table>

        {/* 6. Billing Toggle */}
        <div className="tvcs-billing">
          <div className="tvcs-toggle-wrap">
            <div className={`tvcs-toggle-pill ${isAnnual ? 'tvcs-right' : ''}`} />
            <button 
              className={`tvcs-toggle-btn ${!isAnnual ? 'tvcs-active' : ''}`}
              onClick={() => setIsAnnual(false)}
            >
              MONTHLY
            </button>
            <button 
              className={`tvcs-toggle-btn ${isAnnual ? 'tvcs-active' : ''}`}
              onClick={() => setIsAnnual(true)}
            >
              ANNUAL
            </button>
            <div className="tvcs-save-badge">SAVE 60%</div>
          </div>
          
          <div className="tvcs-price-display">
            {isAnnual ? (
              <>
                <span className="tvcs-price-main">$3.99/MONTH BILLED ANNUALLY ($47.88/YR)</span>
                <span className="tvcs-price-strike">$9.99/mo</span>
              </>
            ) : (
              <span className="tvcs-price-main">$9.99/MONTH</span>
            )}
          </div>
        </div>

        {/* 7. Money-back Guarantee */}
        <div className="tvcs-trust-seal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <span className="tvcs-trust-text">30-DAY MONEY BACK GUARANTEE</span>
        </div>

        {/* 8. Testimonial */}
        <div className="tvcs-testimonial">
          <div className="tvcs-test-header">
            <div className="tvcs-avatar">MK</div>
            <div className="tvcs-stars">★★★★★</div>
          </div>
          <p className="tvcs-quote">"Lost 18 lbs in 4 months. The AI coach actually adjusts to my recovery — feels like a real trainer."</p>
          <div className="tvcs-author">— MARCUS K., LOS ANGELES · MEMBER 14 MONTHS</div>
        </div>

        {/* 9. CTA */}
        <div className="tvcs-cta-area">
          <button 
            className="tvcs-cta-btn"
            style={{ transform: btnPressed ? 'scale(0.98)' : 'scale(1)', opacity: btnPressed ? 0.9 : 1 }}
            onMouseDown={() => setBtnPressed(true)}
            onMouseUp={() => setBtnPressed(false)}
            onMouseLeave={() => setBtnPressed(false)}
            onTouchStart={() => setBtnPressed(true)}
            onTouchEnd={() => setBtnPressed(false)}
          >
            START MY 7-DAY FREE TRIAL
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffc003" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
          
          <div className="tvcs-guarantees">
            <div className="tvcs-guarantee-item">
              <span className="tvcs-guarantee-check">✓</span> NO CHARGE FOR 7 DAYS
            </div>
            <div className="tvcs-guarantee-item">
              <span className="tvcs-guarantee-check">✓</span> CANCEL ANYTIME
            </div>
            <div className="tvcs-guarantee-item">
              <span className="tvcs-guarantee-check">✓</span> FULL REFUND IF NOT SATISFIED
            </div>
          </div>
        </div>

        {/* 10. App Badges */}
        <div className="tvcs-app-badges">
          <div className="tvcs-badges-row">
            <div className="tvcs-badge-mock"> App Store</div>
            <div className="tvcs-badge-mock">▶ Google Play</div>
          </div>
          <div className="tvcs-reviews">★ 4.9 · 124K REVIEWS</div>
        </div>

        {/* 11. Mini FAQ */}
        <div className="tvcs-faq">
          <div className="tvcs-faq-row">
            <span>When am I charged?</span>
            <span className="tvcs-faq-plus">+</span>
          </div>
          <div className="tvcs-faq-row">
            <span>Can I really cancel anytime?</span>
            <span className="tvcs-faq-plus">+</span>
          </div>
          <div className="tvcs-faq-row">
            <span>What if I don't like it?</span>
            <span className="tvcs-faq-plus">+</span>
          </div>
        </div>

        {/* 12. Footer */}
        <div className="tvcs-footer">
          SUBSCRIPTION AUTO-RENEWS. MANAGE IN APP STORE.<br />
          TERMS · PRIVACY
        </div>

      </div>
    </div>
  );
}
