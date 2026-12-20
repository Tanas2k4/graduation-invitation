import React, { useEffect, useState } from 'react';
import {
  CardVariant,
  generateDownloadableCardPng,
  generatePersonalizedCardPng,
  slugifyFilename,
} from '../utils/cardGenerator';
import { launchGraduationCelebration } from '../utils/confetti';

interface SavedRsvp {
  fullName: string;
  variant: CardVariant;
}

const STORAGE_KEY = 'grad_invitation_rsvp_v2';

export const RsvpSection: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isLeaving, setIsLeaving] = useState(false);
  const [fullName, setFullName] = useState('');
  const [variant, setVariant] = useState<CardVariant>('invite');
  const [cardUrl, setCardUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  // Restore saved state if guest already filled it out earlier
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SavedRsvp;
        if (parsed.fullName && (parsed.variant === 'invite' || parsed.variant === 'raincheck')) {
          setFullName(parsed.fullName);
          setVariant(parsed.variant);
          setStep(3);
          void generatePersonalizedCardPng(parsed.fullName, parsed.variant).then((url) => {
            setCardUrl(url);
          });
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const transitionToStep = (nextStep: 1 | 2 | 3) => {
    if (isLeaving) return;
    setIsLeaving(true);
    window.setTimeout(() => {
      setStep(nextStep);
      setIsLeaving(false);
    }, 300);
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Cho mình xin họ và tên của bạn nhé.');
      return;
    }
    setError('');
    transitionToStep(2);
  };

  const handleSelectOption = async (chosen: CardVariant) => {
    if (isLeaving || isGenerating) return;
    const cleanName = fullName.trim();
    setVariant(chosen);
    setIsLeaving(true);
    setIsGenerating(true);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ fullName: cleanName, variant: chosen } satisfies SavedRsvp)
      );
    } catch {
      // ignore storage errors
    }

    try {
      // Pre-render PNG in parallel with the soft 340ms blur-fade out
      const [dataUrl] = await Promise.all([
        generatePersonalizedCardPng(cleanName, chosen),
        new Promise<void>((resolve) => window.setTimeout(resolve, 340)),
      ]);
      setCardUrl(dataUrl);
      setStep(3);
      if (chosen === 'invite') {
        // Fire soft HUTECH-champagne confetti & mini tossed caps right as the invitation card blooms
        window.setTimeout(() => launchGraduationCelebration(), 160);
      }
    } finally {
      setIsGenerating(false);
      setIsLeaving(false);
    }
  };

  const handleDownload = async () => {
    if (!fullName.trim()) return;
    const exportUrl = await generateDownloadableCardPng(fullName.trim(), variant);
    const slug = slugifyFilename(fullName);
    const prefix = variant === 'invite' ? 'thiep-moi-tot-nghiep' : 'phieu-hen-nhau';
    const link = document.createElement('a');
    link.href = exportUrl;
    link.download = `${prefix}-${slug}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const firstName = fullName.trim().split(/\s+/).slice(-1)[0] || 'bạn';

  return (
    <section className="content-section rsvp-section" id="rsvp">
      {step < 3 ? (
        <div
          className={`section-container rsvp-grid ${
            isLeaving && isGenerating ? 'is-exiting-to-card' : 'is-grid-entering'
          }`}
        >
          <div className="rsvp-left">
            <h2 className="section-heading rsvp-heading">
              Bạn sẽ đến <br />
              <em>chung vui chứ?</em>
            </h2>
          </div>

          <div className="rsvp-right">
            <div className="rsvp-card">
              <div className="rsvp-progress" aria-label={`Bước ${step} trên 2`}>
                {[1, 2].map((dot) => (
                  <span
                    key={dot}
                    className={`rsvp-dot ${step === dot ? 'is-current' : ''} ${
                      step > dot ? 'is-done' : ''
                    }`}
                  />
                ))}
              </div>

              <div
                key={step}
                className={`rsvp-step-pane ${isLeaving ? 'is-leaving' : 'is-entering'}`}
              >
                {/* STEP 1: ONLY FULL NAME */}
                {step === 1 && (
                  <form onSubmit={handleStep1Submit} noValidate>
                    <h3 className="rsvp-card-title">
                      Trước hết, cho mình biết tên của bạn nhé?
                    </h3>

                    <div className="field-group">
                      <label htmlFor="rsvp-name">HỌ VÀ TÊN</label>
                      <input
                        id="rsvp-name"
                        type="text"
                        placeholder="Nhập họ và tên của bạn..."
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        autoComplete="name"
                      />
                    </div>

                    {error && <p className="field-error">{error}</p>}

                    <div className="rsvp-actions-row">
                      <span />
                      <button type="submit" className="rsvp-primary-btn">
                        TIẾP TỤC
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 2: ONLY 2 CHOICE BUTTONS */}
                {step === 2 && (
                  <div>
                    <h3 className="rsvp-card-title">
                      Hẹn gặp {firstName} ngày 16/01/2027 nhé?
                    </h3>

                    <div className="choice-buttons-stack">
                      <button
                        type="button"
                        className="choice-action-btn is-primary"
                        disabled={isGenerating}
                        onClick={() => void handleSelectOption('invite')}
                      >
                        <span className="choice-btn-main">Chắc chắn sẽ đến chung vui</span>
                        <span className="choice-btn-sub">Nhận thiệp mời cá nhân hóa có tên bạn</span>
                      </button>

                      <button
                        type="button"
                        className="choice-action-btn"
                        disabled={isGenerating}
                        onClick={() => void handleSelectOption('raincheck')}
                      >
                        <span className="choice-btn-main">Tiếc quá, mình bận mất rồi</span>
                        <span className="choice-btn-sub">Nhận thư cảm ơn &amp; phiếu hẹn kèo nhậu</span>
                      </button>
                    </div>

                    <div className="rsvp-actions-row">
                      <button
                        type="button"
                        className="rsvp-back-btn"
                        disabled={isGenerating}
                        onClick={() => transitionToStep(1)}
                      >
                        ← Sửa lại tên
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* STEP 3: ONLY THE GENERATED CARD CENTERED + 2 SMALL SQUARE BUTTONS ON HOVER BELOW */
        <div
          className={`section-container generated-card-solo ${
            isLeaving ? 'is-card-leaving' : 'is-card-entering'
          }`}
        >
          <div className="generated-card-hover-zone">
            <div className="generated-card-frame">
              {!cardUrl ? (
                <div className="card-loading-state">Đang tạo tấm thiệp dành riêng cho bạn...</div>
              ) : (
                <>
                  <div className="generated-card-clip">
                    <img
                      src={cardUrl}
                      alt={
                        variant === 'invite'
                          ? `Thiệp mời tốt nghiệp dành cho ${fullName}`
                          : `Thư cảm ơn và phiếu hẹn kèo nhậu dành cho ${fullName}`
                      }
                      className="generated-card-img"
                    />
                  </div>

                  {/* Large graduation cap lands playfully onto the outer top-right corner of the paper */}
                  {variant === 'invite' && (
                    <svg
                      className="corner-grad-cap-svg"
                      viewBox="-150 -90 310 320"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="capBoardGrad" x1="-124" y1="-48" x2="124" y2="48" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#2B4B78" />
                          <stop offset="50%" stopColor="#1B3152" />
                          <stop offset="100%" stopColor="#101F36" />
                        </linearGradient>
                        <filter id="capDropShadow" x="-40%" y="-40%" width="180%" height="180%">
                          <feDropShadow dx="-4" dy="10" stdDeviation="10" floodColor="#142642" floodOpacity="0.28" />
                        </filter>
                      </defs>

                      <g filter="url(#capDropShadow)">
                        <g transform="rotate(32)">
                          <path d="M-66 6 L-56 60 Q0 82 56 60 L66 6 Z" fill="#192E4E" />
                          <path
                            d="M-56 55 Q0 76 56 55"
                            stroke="#D4AA52"
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            d="M0 -48 L126 0 L0 44 L-126 0 Z"
                            fill="url(#capBoardGrad)"
                            stroke="#DFB864"
                            strokeWidth="3.5"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M-110 0 L0 -40 L110 0"
                            stroke="rgba(255,255,255,0.16)"
                            strokeWidth="2"
                            fill="none"
                          />
                          <circle cx="0" cy="-2" r="8.5" fill="#ECC775" />
                        </g>

                        <path
                          d="M2 -2 Q72 16 86 62 Q96 108 86 160"
                          stroke="#C99B3E"
                          strokeWidth="4.6"
                          strokeLinecap="round"
                          fill="none"
                        />
                        <circle cx="86" cy="162" r="7.5" fill="#DFB55B" />
                        <path
                          d="M86 168 L74 206 M86 168 L82 210 M86 168 L90 209 M86 168 L98 204"
                          stroke="#C99B3E"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </g>
                    </svg>
                  )}
                </>
              )}
            </div>

            {cardUrl && (
              <div className="card-bottom-actions">
                <button
                  type="button"
                  className="card-square-btn is-outline"
                  onClick={() => transitionToStep(1)}
                  aria-label="Sửa tên hoặc đổi lựa chọn"
                  title="Sửa thông tin"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="card-square-btn is-solid"
                  onClick={() => void handleDownload()}
                  aria-label="Tải ảnh thiệp (.png)"
                  title="Tải ảnh thiệp"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3v12" />
                    <path d="m7 10 5 5 5-5" />
                    <path d="M5 19h14" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
