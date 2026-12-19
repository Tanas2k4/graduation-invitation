import React, { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { GRADUATION_CONFIG } from './data/graduationConfig';
import { SceneCanvas, ScrollPhases } from './three/SceneCanvas';
import { Navbar } from './components/Navbar';
import { Countdown } from './components/Countdown';
import { DressCodeSection } from './components/DressCodeSection';
import { RsvpSection } from './components/RsvpSection';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export const App: React.FC = () => {
  const lenisRef = useRef<Lenis | null>(null);

  // Scroll section refs for exact viewport-relative progress calculation
  const envelopeTrackRef = useRef<HTMLDivElement | null>(null);
  const storyTrackRef = useRef<HTMLDivElement | null>(null);
  const saveDateSectionRef = useRef<HTMLElement | null>(null);
  const quoteSectionRef = useRef<HTMLElement | null>(null);

  // Direct DOM refs for 60fps scroll-driven HTML overlays (avoids React re-renders per frame)
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const breakSealCueRef = useRef<HTMLDivElement | null>(null);
  const envelopeNoteRef = useRef<HTMLDivElement | null>(null);
  const formalCardRef = useRef<HTMLDivElement | null>(null);
  const storyCardRefs = useRef<Array<HTMLDivElement | null>>([]);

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
    lenisRef.current = lenis;

    let rafId = 0;

    const updateScrollPhases = () => {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const totalProgress = clamp01(scrollY / maxScroll);

      // 1. Envelope Track progress (0..1 across sticky track)
      let envelopeProgress = 0;
      const envEl = envelopeTrackRef.current;
      if (envEl) {
        const rect = envEl.getBoundingClientRect();
        const scrollable = Math.max(1, envEl.offsetHeight - vh);
        envelopeProgress = clamp01(-rect.top / scrollable);
      }

      // 2. Story Track progress (0..1 across sticky polaroid tunnel)
      let storyProgress = 0;
      const storyEl = storyTrackRef.current;
      if (storyEl) {
        const rect = storyEl.getBoundingClientRect();
        const scrollable = Math.max(1, storyEl.offsetHeight - vh);
        storyProgress = clamp01(-rect.top / scrollable);
      }

      // 3. Save the Date -> Quote transition progress
      let saveDateProgress = 0;
      const saveEl = saveDateSectionRef.current;
      const quoteEl = quoteSectionRef.current;
      if (saveEl && quoteEl) {
        const saveTop = saveEl.getBoundingClientRect().top + scrollY;
        const quoteTop = quoteEl.getBoundingClientRect().top + scrollY;
        const span = Math.max(1, quoteTop - saveTop + vh * 0.15);
        saveDateProgress = clamp01((scrollY - (saveTop - vh * 0.45)) / span);
      }

      // 4. Rest of page after Quote
      let restProgress = 0;
      if (quoteEl) {
        const quoteTop = quoteEl.getBoundingClientRect().top + scrollY;
        const span = Math.max(1, maxScroll - quoteTop);
        restProgress = clamp01((scrollY - quoteTop) / span);
      }

      phasesRef.current = {
        envelopeProgress,
        storyProgress,
        saveDateProgress,
        restProgress,
        totalProgress,
      };

      // --- Update Pinned Hero / Envelope HTML Overlays ---
      if (heroCopyRef.current) {
        const heroOpacity = 1 - smoothstep(0.01, 0.15, envelopeProgress);
        const heroShift = smoothstep(0.0, 0.16, envelopeProgress) * -28;
        heroCopyRef.current.style.opacity = String(heroOpacity);
        heroCopyRef.current.style.transform = `translate3d(0, ${heroShift}px, 0)`;
        heroCopyRef.current.style.pointerEvents = heroOpacity > 0.1 ? 'auto' : 'none';
      }

      if (breakSealCueRef.current) {
        const cueOpacity =
          smoothstep(0.11, 0.18, envelopeProgress) * (1 - smoothstep(0.24, 0.31, envelopeProgress));
        breakSealCueRef.current.style.opacity = String(cueOpacity);
      }

      if (envelopeNoteRef.current) {
        const noteOpacity =
          smoothstep(0.32, 0.44, envelopeProgress) * (1 - smoothstep(0.62, 0.73, envelopeProgress));
        const noteY = (1 - smoothstep(0.32, 0.46, envelopeProgress)) * 24;
        envelopeNoteRef.current.style.opacity = String(noteOpacity);
        envelopeNoteRef.current.style.transform = `translate3d(0, ${noteY}px, 0)`;
      }

      if (formalCardRef.current) {
        const cardIn = smoothstep(0.7, 0.82, envelopeProgress);
        const cardOut = 1 - smoothstep(0.92, 1.0, envelopeProgress);
        const cardOpacity = cardIn * cardOut;
        const cardScale = 0.94 + cardIn * 0.06 - (1 - cardOut) * 0.04;
        const cardY = (1 - cardIn) * 28 - (1 - cardOut) * 32;
        formalCardRef.current.style.opacity = String(cardOpacity);
        formalCardRef.current.style.transform = `translate3d(0, ${cardY}px, 0) scale(${cardScale})`;
        formalCardRef.current.style.pointerEvents = cardOpacity > 0.3 ? 'auto' : 'none';
      }

      // --- Update 4 Glassmorphic Story Milestone Cards synchronized with 3D Polaroids ---
      // Each milestone peaks when its corresponding Polaroid reaches z ≈ +1.0
      const milestonesCount = GRADUATION_CONFIG.milestones.length;
      for (let i = 0; i < milestonesCount; i++) {
        const cardEl = storyCardRefs.current[i];
        if (!cardEl) continue;
        // Polaroid z = -i * 7.8 + lerp(-4.5, 29.5, storyProgress)
        // Reaches z = 1.0 when storyProgress = (1.0 + 4.5 + i * 7.8) / 34.0
        const centerP = (5.5 + i * 7.8) / 34.0;
        const fadeIn = smoothstep(centerP - 0.11, centerP - 0.03, storyProgress);
        const fadeOut = 1 - smoothstep(centerP + 0.045, centerP + 0.12, storyProgress);
        const opacity = clamp01(fadeIn * fadeOut);
        const yOffset = (1 - fadeIn) * 32 - (1 - fadeOut) * 26;
        cardEl.style.opacity = String(opacity);
        cardEl.style.transform = `translate3d(0, ${yOffset}px, 0)`;
        cardEl.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
      }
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
      lenisRef.current = null;
    };
  }, []);

  const handleJumpToRsvp = () => {
    const rsvpEl = document.getElementById('rsvp');
    if (rsvpEl && lenisRef.current) {
      lenisRef.current.scrollTo(rsvpEl, { duration: 1.8 });
    } else if (rsvpEl) {
      rsvpEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="top" className="app-shell">
      {/* Persistent 60fps Three.js WebGL Layer */}
      <SceneCanvas phasesRef={phasesRef} />

      {/* Minimal Fixed Header */}
      <Navbar onJumpToRsvp={handleJumpToRsvp} />

      {/* Main Scrollable Narrative */}
      <main className="page-content">
        {/* =================================================================
            ACT 1: HERO + 3D ENVELOPE OPENING TRACK
        ================================================================= */}
        <div ref={envelopeTrackRef} className="scroll-track envelope-track">
          <div className="sticky-stage">
            {/* Initial Hero Copy (Left side while sage envelope floats on right) */}
            <div ref={heroCopyRef} className="hero-copy">
              <p className="eyebrow">{GRADUATION_CONFIG.heroEyebrow}</p>
              <h1 className="hero-title">
                {GRADUATION_CONFIG.heroTitleStart}
                <br />
                <em>{GRADUATION_CONFIG.heroTitleItalic}</em>
              </h1>
              <div className="scroll-cue">
                <span className="scroll-cue-arrow" aria-hidden="true">
                  →
                </span>
                <span>{GRADUATION_CONFIG.heroScrollHint}</span>
              </div>
            </div>

            {/* Brief "Break the Seal" whisper */}
            <div ref={breakSealCueRef} className="break-seal-cue" style={{ opacity: 0 }}>
              MỞ DẤU SÁP · BREAK THE SEAL
            </div>

            {/* Poetic Narrative Note while the card slides out */}
            <div ref={envelopeNoteRef} className="envelope-side-note" style={{ opacity: 0 }}>
              <p>{GRADUATION_CONFIG.envelopeStoryNote}</p>
            </div>

            {/* Crisp Editorial Formal Invitation Card (Seamless handoff from 3D rising card) */}
            <div
              ref={formalCardRef}
              className="formal-card-stage"
              style={{ opacity: 0, pointerEvents: 'none' }}
            >
              <article className="formal-invitation-card">
                <div className="formal-card-inner">
                  {/* Corner gold dots */}
                  <span className="corner-dot tl" aria-hidden="true" />
                  <span className="corner-dot tr" aria-hidden="true" />
                  <span className="corner-dot bl" aria-hidden="true" />
                  <span className="corner-dot br" aria-hidden="true" />

                  {/* Ornamental Laurel Branch SVG */}
                  <svg
                    className="laurel-svg"
                    viewBox="0 0 180 32"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M16 18 Q90 8 164 18"
                      stroke="#B89250"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    {[-54, -34, -14, 14, 34, 54].map((offset, idx) => {
                      const cx = 90 + offset;
                      const dir = offset < 0 ? -1 : 1;
                      return (
                        <g key={idx} fill="#B89250">
                          <ellipse
                            cx={cx}
                            cy={10}
                            rx="5.5"
                            ry="2.3"
                            transform={`rotate(${dir * 26} ${cx} 10)`}
                          />
                          <ellipse
                            cx={cx - dir * 3}
                            cy={21}
                            rx="5"
                            ry="2.1"
                            transform={`rotate(${-dir * 24} ${cx - dir * 3} 21)`}
                          />
                        </g>
                      );
                    })}
                  </svg>

                  <p className="card-eyebrow">
                    TRÂN TRỌNG KÍNH MỜI · {GRADUATION_CONFIG.classYear}
                  </p>

                  <h2 className="card-graduate-name">{GRADUATION_CONFIG.shortName}</h2>
                  <p className="card-degree">{GRADUATION_CONFIG.degree}</p>

                  <div className="card-divider" />

                  <p className="card-invite-copy">
                    HÂN HẠNH ĐÓN TIẾP BẠN ĐẾN THAM DỰ BUỔI LỄ TỐT NGHIỆP ĐẠI HỌC VÀ CÙNG CHUNG VUI
                    TRONG NGÀY ĐÁNG NHỚ NÀY
                  </p>

                  <p className="card-date-main">{GRADUATION_CONFIG.dateDisplayFull}</p>
                  <p className="card-time-sub">{GRADUATION_CONFIG.timeDisplay}</p>

                  <p className="card-venue-main">{GRADUATION_CONFIG.venueShort}</p>
                  <p className="card-venue-sub">268 Lý Thường Kiệt · TP. Hồ Chí Minh</p>

                  <p className="card-rsvp-foot">
                    XIN VUI LÒNG PHẢN HỒI TRƯỚC {GRADUATION_CONFIG.rsvpDeadline.toUpperCase()}
                  </p>
                </div>
              </article>

              <div className="card-bottom-cue">
                <span>TIẾP TỤC CUỘN · HÀNH TRÌNH 4 NĂM</span>
                <span className="down-chevron" aria-hidden="true">
                  ⌄
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================
            ACT 2: 3D POLAROID STORY TUNNEL TRACK
        ================================================================= */}
        <div ref={storyTrackRef} className="scroll-track story-track">
          <div className="sticky-stage">
            {GRADUATION_CONFIG.milestones.map((milestone, idx) => (
              <div
                key={milestone.id}
                ref={(el) => {
                  storyCardRefs.current[idx] = el;
                }}
                className={`story-glass-card ${
                  milestone.side === 'right' ? 'align-right' : 'align-left'
                }`}
                style={{ opacity: 0, pointerEvents: 'none' }}
              >
                <div className="story-card-header">
                  <span className="story-year">{milestone.year}</span>
                  <span className="story-index">{milestone.id}</span>
                </div>
                <h3 className="story-title">{milestone.title}</h3>
                <p className="story-desc">{milestone.description}</p>
              </div>
            ))}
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
            <p className="eyebrow">SAVE THE DATE</p>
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
            <p className="quote-author">{GRADUATION_CONFIG.quoteAuthor}</p>
          </div>
        </section>

        {/* =================================================================
            ACT 5: CEREMONY TIMELINE
        ================================================================= */}
        <section className="content-section timeline-section" id="timeline">
          <div className="section-container">
            <p className="eyebrow">LỊCH TRÌNH BUỔI LỄ</p>
            <h2 className="section-heading">
              Từ giây phút nhận bằng <br />
              <em>đến những khung hình kỷ niệm</em>
            </h2>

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
            ACT 7: INTERACTIVE DRESS CODE & COLOR MOTIF
        ================================================================= */}
        <DressCodeSection />

        {/* =================================================================
            ACT 8: MULTI-STEP RSVP FORM
        ================================================================= */}
        <RsvpSection />

        {/* =================================================================
            FOOTER
        ================================================================= */}
        <footer className="site-footer">
          <div className="footer-inner">
            <h2 className="footer-signature">{GRADUATION_CONFIG.graduateName}</h2>
            <p className="footer-meta">
              {GRADUATION_CONFIG.dateDisplayCompact} · {GRADUATION_CONFIG.venueShort}
            </p>
            <p className="footer-hashtag">{GRADUATION_CONFIG.hashtag}</p>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;
