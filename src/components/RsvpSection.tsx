import React, { useEffect, useState } from 'react';
import { GRADUATION_CONFIG } from '../data/graduationConfig';

interface RsvpFormData {
  fullName: string;
  contact: string;
  attending: 'yes' | 'no';
  guestsCount: number;
  session: 'ceremony' | 'lunch' | 'both';
  message: string;
}

const STORAGE_KEY = 'grad_invitation_rsvp_v1';

export const RsvpSection: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [error, setError] = useState('');
  const [form, setForm] = useState<RsvpFormData>({
    fullName: '',
    contact: '',
    attending: 'yes',
    guestsCount: 1,
    session: 'both',
    message: '',
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as RsvpFormData;
        if (parsed.fullName) {
          setForm(parsed);
          setStep(4);
        }
      }
    } catch {
      // ignore localStorage errors
    }
  }, []);

  const handleNextFromStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      setError('Cho mình xin tên của bạn nhé.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleNextFromStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStep(3);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore storage errors
    }
    setStep(4);
  };

  const sessionLabels: Record<RsvpFormData['session'], string> = {
    ceremony: 'Lễ trao bằng & chụp ảnh (08:00 – 11:30)',
    lunch: 'Tiệc trưa thân mật (12:00)',
    both: 'Tham dự cả buổi sáng & tiệc trưa',
  };

  return (
    <section className="content-section rsvp-section" id="rsvp">
      <div className="section-container rsvp-grid">
        <div className="rsvp-left">
          <p className="eyebrow">RÉPONDEZ S&apos;IL VOUS PLAÎT</p>
          <h2 className="section-heading rsvp-heading">
            Bạn sẽ đến <br />
            <em>chung vui chứ?</em>
          </h2>
          <p className="section-subcopy">
            Vui lòng xác nhận trước ngày {GRADUATION_CONFIG.rsvpDeadline}. Chỉ mất chưa đầy một phút
            và bạn luôn có thể cập nhật lại phản hồi bất cứ lúc nào.
          </p>
        </div>

        <div className="rsvp-right">
          <div className="rsvp-card">
            {/* Step Progress Dots */}
            {step < 4 && (
              <div className="rsvp-progress" aria-label={`Bước ${step} trên 3`}>
                {[1, 2, 3].map((dot) => (
                  <span
                    key={dot}
                    className={`rsvp-dot ${step === dot ? 'is-current' : ''} ${
                      step > dot ? 'is-done' : ''
                    }`}
                  />
                ))}
              </div>
            )}

            {step === 1 && (
              <form onSubmit={handleNextFromStep1} noValidate>
                <h3 className="rsvp-card-title">
                  Trước hết, mình đang gửi thư cho ai đây?
                </h3>

                <div className="field-group">
                  <label htmlFor="rsvp-name">HỌ VÀ TÊN</label>
                  <input
                    id="rsvp-name"
                    type="text"
                    placeholder="Nguyễn Văn A"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    autoComplete="name"
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="rsvp-contact">SỐ ĐIỆN THOẠI HOẶC EMAIL</label>
                  <input
                    id="rsvp-contact"
                    type="text"
                    placeholder="090x xxx xxx hoặc email@domain.com"
                    value={form.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })}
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

            {step === 2 && (
              <form onSubmit={handleNextFromStep2}>
                <h3 className="rsvp-card-title">
                  Hẹn gặp {form.fullName.split(' ').slice(-1)[0]} vào ngày lễ nhé?
                </h3>

                <div className="choice-pills">
                  <button
                    type="button"
                    className={`choice-pill ${form.attending === 'yes' ? 'is-selected' : ''}`}
                    onClick={() => setForm({ ...form, attending: 'yes' })}
                  >
                    Chắc chắn sẽ đến
                  </button>
                  <button
                    type="button"
                    className={`choice-pill ${form.attending === 'no' ? 'is-selected' : ''}`}
                    onClick={() => setForm({ ...form, attending: 'no' })}
                  >
                    Tiếc quá, mình bận mất rồi
                  </button>
                </div>

                {form.attending === 'yes' && (
                  <>
                    <div className="field-group">
                      <label htmlFor="rsvp-guests">SỐ NGƯỜI THAM DỰ</label>
                      <select
                        id="rsvp-guests"
                        value={form.guestsCount}
                        onChange={(e) => setForm({ ...form, guestsCount: Number(e.target.value) })}
                      >
                        <option value={1}>1 người (Chỉ mình)</option>
                        <option value={2}>2 người</option>
                        <option value={3}>3 người</option>
                        <option value={4}>4 người</option>
                      </select>
                    </div>

                    <div className="field-group">
                      <label htmlFor="rsvp-session">KHUNG GIỜ BẠN SẼ GHÉ</label>
                      <select
                        id="rsvp-session"
                        value={form.session}
                        onChange={(e) =>
                          setForm({ ...form, session: e.target.value as RsvpFormData['session'] })
                        }
                      >
                        <option value="both">{sessionLabels.both}</option>
                        <option value="ceremony">{sessionLabels.ceremony}</option>
                        <option value="lunch">{sessionLabels.lunch}</option>
                      </select>
                    </div>
                  </>
                )}

                <div className="rsvp-actions-row">
                  <button type="button" className="rsvp-back-btn" onClick={() => setStep(1)}>
                    Quay lại
                  </button>
                  <button type="submit" className="rsvp-primary-btn">
                    TIẾP TỤC
                  </button>
                </div>
              </form>
            )}

            {step === 3 && (
              <form onSubmit={handleSubmit}>
                <h3 className="rsvp-card-title">
                  Gửi đôi dòng nhắn nhủ cho tân cử nhân
                </h3>

                <div className="field-group">
                  <label htmlFor="rsvp-message">LỜI CHÚC TỐT NGHIỆP (KHÔNG BẮT BUỘC)</label>
                  <textarea
                    id="rsvp-message"
                    rows={4}
                    placeholder="Chúc mừng Minh Anh tốt nghiệp rực rỡ nhé..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                <div className="rsvp-actions-row">
                  <button type="button" className="rsvp-back-btn" onClick={() => setStep(2)}>
                    Quay lại
                  </button>
                  <button type="submit" className="rsvp-primary-btn">
                    GỬI XÁC NHẬN
                  </button>
                </div>
              </form>
            )}

            {step === 4 && (
              <div className="rsvp-confirmed">
                <div className="rsvp-check-badge" aria-hidden="true">
                  ✓
                </div>
                <p className="rsvp-confirmed-eyebrow">ĐÃ GHI NHẬN PHẢN HỒI</p>
                <h3 className="rsvp-card-title">
                  {form.attending === 'yes'
                    ? `Cảm ơn ${form.fullName}! Rất mong được gặp bạn.`
                    : `Cảm ơn ${form.fullName} đã gửi lời nhắn!`}
                </h3>
                <p className="rsvp-confirmed-meta">
                  {form.attending === 'yes'
                    ? `${form.guestsCount} khách · ${sessionLabels[form.session]}`
                    : 'Hẹn gặp bạn ở một dịp thật gần sau lễ tốt nghiệp nhé.'}
                </p>
                {form.message.trim() && (
                  <blockquote className="rsvp-saved-quote">“{form.message.trim()}”</blockquote>
                )}
                <button type="button" className="rsvp-back-btn" onClick={() => setStep(1)}>
                  Cập nhật lại thông tin
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
