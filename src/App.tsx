import React, { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { GRADUATION_CONFIG } from './data/graduationConfig';
import { SceneCanvas, ScrollPhases } from './three/SceneCanvas';
import { Navbar } from './components/Navbar';
import { Countdown } from './components/Countdown';
import { RsvpSection } from './components/RsvpSection';
import { clamp01, smoothstep } from './utils/math';

function getTrackProgress(el: HTMLDivElement | null, vh: number): number {
  if (!el) return 0;
  const scrollable = Math.max(1, el.offsetHeight - vh);
  return clamp01(-el.getBoundingClientRect().top / scrollable);
}

function updateInterlude(
  el: HTMLDivElement | null,
  progress: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number,
  scaleBoost: number
): void {
  if (!el) return;
  const fadeIn = smoothstep(inStart, inEnd, progress);
  const fadeOut = 1 - smoothstep(outStart, outEnd, progress);
  const opacity = clamp01(fadeIn * fadeOut);
  const shiftY = (1 - fadeIn) * 24 - (1 - fadeOut) * 18;
  const scale = 0.97 + fadeIn * 0.03 + (1 - fadeOut) * scaleBoost;
  el.style.opacity = String(opacity);
  el.style.transform = `translate3d(0, ${shiftY}px, 0) scale(${scale})`;
}

export const App: React.FC = () => {
  // Scroll section refs for exact viewport-relative progress calculation
  const envelopeTrackRef = useRef<HTMLDivElement | null>(null);
  const storyTrackRef = useRef<HTMLDivElement | null>(null);
  const saveDateSectionRef = useRef<HTMLElement | null>(null);
  const quoteSectionRef = useRef<HTMLElement | null>(null);

  // Interlude text refs (updated directly in RAF for smooth 60fps transitions)
  const journeyIntroRef = useRef<HTMLDivElement | null>(null);
  const andNowRef = useRef<HTMLDivElement | null>(null);

  const phasesRef = useRef<ScrollPhases>({
    envelopeProgress: 0,
    storyProgress: 0,
    saveDateProgress: 0,
    restProgress: 0,
    totalProgress: 0,
  });

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    let rafId = 0;

    const updateScrollPhases = () => {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const totalProgress = clamp01(scrollY / maxScroll);

      const envelopeProgress = getTrackProgress(envelopeTrackRef.current, vh);
      const storyProgress = getTrackProgress(storyTrackRef.current, vh);

      let saveDateProgress = 0;
      let restProgress = 0;
      const saveEl = saveDateSectionRef.current;
      const quoteEl = quoteSectionRef.current;
      if (quoteEl) {
        const quoteTop = quoteEl.getBoundingClientRect().top + scrollY;
        if (saveEl) {
          const saveTop = saveEl.getBoundingClientRect().top + scrollY;
          const span = Math.max(1, quoteTop - saveTop + vh * 0.15);
          saveDateProgress = clamp01((scrollY - (saveTop - vh * 0.45)) / span);
        }
        restProgress = clamp01((scrollY - quoteTop) / Math.max(1, maxScroll - quoteTop));
      }

      phasesRef.current = {
        envelopeProgress,
        storyProgress,
        saveDateProgress,
        restProgress,
        totalProgress,
      };

      updateInterlude(journeyIntroRef.current, storyProgress, 0.0, 0.065, 0.115, 0.195, 0.05);
      updateInterlude(andNowRef.current, storyProgress, 0.835, 0.895, 0.945, 1.0, 0.04);
    };

    const raf = (time: number) => {
      lenis.raf(time);
      updateScrollPhases();
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div id="top" className="app-shell">
      {/* Persistent 60fps Three.js WebGL Layer */}
      <SceneCanvas phasesRef={phasesRef} />

      {/* Minimal Fixed Header */}
      <Navbar />

      {/* Main Scrollable Narrative */}
      <main className="page-content">
        {/* =================================================================
            ACT 1: 3D ENVELOPE OPENING TRACK
        ================================================================= */}
        <div ref={envelopeTrackRef} className="scroll-track envelope-track">
          <div className="sticky-stage" />
        </div>

        {/* =================================================================
            ACT 2: 3D POLAROID STORY TUNNEL TRACK + POETIC INTERLUDES
        ================================================================= */}
        <div ref={storyTrackRef} className="scroll-track story-track">
          <div className="sticky-stage">
            <div ref={journeyIntroRef} className="story-interlude" style={{ opacity: 0 }}>
              <p className="interlude-text">Cùng nhìn lại hành trình...</p>
            </div>

            <div ref={andNowRef} className="story-interlude" style={{ opacity: 0 }}>
              <p className="interlude-text">Và giờ đây...</p>
            </div>
          </div>
        </div>

        {/* =================================================================
            ACT 3: SAVE THE DATE + LIVE COUNTDOWN (Below 3D Mortarboard/Rings)
        ================================================================= */}
        <section
          ref={saveDateSectionRef}
          className="content-section save-date-section"
          id="save-the-date"
        >
          <div className="save-date-spacer" aria-hidden="true" />
          <div className="save-date-body">
            <h2 className="hero-date-display">{GRADUATION_CONFIG.dateDisplayCompact}</h2>
            <p className="save-date-subtitle">
              {GRADUATION_CONFIG.dateDisplayFull} — {GRADUATION_CONFIG.venueShort}
            </p>
            <Countdown targetISO={GRADUATION_CONFIG.eventDateISO} />
          </div>
        </section>

        {/* =================================================================
            ACT 4: EDITORIAL QUOTE (3D Emblem glides smoothly to upper-right)
        ================================================================= */}
        <section ref={quoteSectionRef} className="content-section quote-section">
          <div className="section-container quote-inner">
            <blockquote className="editorial-quote">{GRADUATION_CONFIG.quote}</blockquote>
            <p className="quote-author">
              <span className="quote-dash" aria-hidden="true" />
              <span>{GRADUATION_CONFIG.quoteAuthor}</span>
              <span className="quote-dash" aria-hidden="true" />
            </p>
          </div>
        </section>

        {/* =================================================================
            ACT 5: CEREMONY TIMELINE
        ================================================================= */}
        <section className="content-section timeline-section" id="timeline">
          <div className="section-container">
            <h2 className="section-heading">Lịch trình buổi lễ</h2>

            <div className="timeline-list">
              {GRADUATION_CONFIG.timeline.map((item) => (
                <div key={item.time} className="timeline-row">
                  <div className="timeline-rail" aria-hidden="true">
                    <span className="timeline-dot" />
                  </div>
                  <div className="timeline-time">{item.time}</div>
                  <div className="timeline-detail">
                    <h3 className="timeline-title">{item.title}</h3>
                    <p className="timeline-desc">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            ACT 6: VENUE & PRACTICAL INFO GRID
        ================================================================= */}
        <section className="content-section venue-section" id="venue">
          <div className="section-container">
            <p className="eyebrow">ĐỊA ĐIỂM &amp; THÔNG TIN CẦN BIẾT</p>
            <h2 className="section-heading">{GRADUATION_CONFIG.venueTitle}</h2>
            <p className="venue-address">
              {GRADUATION_CONFIG.venueAddress} ·{' '}
              <a
                href={GRADUATION_CONFIG.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="maps-link"
              >
                Mở trên Google Maps
              </a>
            </p>

            <div className="info-cards-grid">
              {GRADUATION_CONFIG.infoCards.map((card) => (
                <div key={card.label} className="info-card">
                  <h3 className="info-card-label">{card.label}</h3>
                  <p className="info-card-text">{card.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            ACT 7: MULTI-STEP RSVP FORM
        ================================================================= */}
        <RsvpSection />
      </main>
    </div>
  );
};

export default App;
