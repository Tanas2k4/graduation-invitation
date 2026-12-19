import React, { useState } from 'react';
import { GRADUATION_CONFIG } from '../data/graduationConfig';

export const DressCodeSection: React.FC = () => {
  const palettes = GRADUATION_CONFIG.dressCodePalettes;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const active = palettes[selectedIndex];

  return (
    <section className="content-section dresscode-section" id="dresscode">
      <div className="section-container dresscode-grid">
        <div className="dresscode-left">
          <p className="eyebrow">MÀU SẮC &amp; TRANG PHỤC</p>
          <h2 className="section-heading">
            Hòa nhịp cùng <br />
            <em>sắc màu buổi lễ</em>
          </h2>
          <p className="section-subcopy">
            Xanh sage, hồng bụi, kem champagne &amp; xanh khói
          </p>

          <div className="swatch-row" role="tablist" aria-label="Chọn bảng màu trang phục">
            {palettes.map((palette, idx) => (
              <button
                key={palette.id}
                type="button"
                role="tab"
                aria-selected={idx === selectedIndex}
                className={`swatch-item ${idx === selectedIndex ? 'is-selected' : ''}`}
                onClick={() => setSelectedIndex(idx)}
              >
                <span
                  className="swatch-circle"
                  style={{ backgroundColor: palette.hex }}
                />
                <span className="swatch-name">{palette.name}</span>
              </button>
            ))}
          </div>

          <div className="attire-notes-grid">
            <div className="attire-col">
              <h3 className="attire-col-title">NỮ</h3>
              <ul>
                <li>Váy dài qua gối, áo blouse phối chân váy thanh lịch</li>
                <li>Ưu tiên chất liệu nhẹ nhàng, bay bổng khi chụp ảnh ngoài trời</li>
                <li>Mọi sắc độ trong bảng màu gợi ý đều rất hài hòa</li>
              </ul>
            </div>
            <div className="attire-col">
              <h3 className="attire-col-title">NAM</h3>
              <ul>
                <li>Vest màu than chì, navy, nâu trầm hoặc sơ mi sáng màu</li>
                <li>Quần âu phối giày da hoặc sneaker tối giản sạch sẽ</li>
                <li>Cà vạt hoặc khăn túi điểm xuyết tông màu buổi lễ</li>
              </ul>
            </div>
          </div>

          <p className="attire-footnote">
            <em>Thoải mái là ưu tiên hàng đầu — chỉ cần bạn thấy tự tin nhất!</em>
          </p>
        </div>

        <div className="dresscode-right">
          <div className="attire-preview-card">
            <div className="attire-illustration" aria-hidden="true">
              <svg viewBox="0 0 320 290" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Subtle studio floor shadow */}
                <ellipse cx="160" cy="264" rx="112" ry="10" fill="rgba(42, 36, 28, 0.08)" />

                {/* FEMALE FIGURE (Left) */}
                <g className="figure-female">
                  {/* Hair back */}
                  <ellipse cx="104" cy="60" rx="22" ry="26" fill="#4B3B31" />
                  {/* Head */}
                  <circle cx="104" cy="54" r="15" fill="#DFC3A6" />
                  {/* Neck */}
                  <rect x="99" y="67" width="10" height="12" rx="4" fill="#D5B698" />
                  {/* Dress bodice & sleeves */}
                  <path
                    d="M84 82 C88 76, 120 76, 124 82 L134 114 L122 117 L118 96 L116 128 L92 128 L90 96 L86 117 L74 114 Z"
                    fill={active.dressColor}
                    className="svg-color-transition"
                  />
                  {/* Waist sash */}
                  <rect
                    x="91"
                    y="124"
                    width="26"
                    height="6"
                    rx="2"
                    fill={active.tieColor}
                    className="svg-color-transition"
                  />
                  {/* Flowing A-line skirt */}
                  <path
                    d="M91 130 L117 130 L137 254 C122 259, 86 259, 71 254 Z"
                    fill={active.dressColor}
                    className="svg-color-transition"
                  />
                  {/* Soft skirt fold highlight */}
                  <path
                    d="M104 130 L108 256 L122 255 L112 130 Z"
                    fill="rgba(255,255,255,0.12)"
                  />
                  {/* Shoes */}
                  <ellipse cx="95" cy="259" rx="7" ry="3.5" fill="#B89B78" />
                  <ellipse cx="113" cy="259" rx="7" ry="3.5" fill="#B89B78" />
                </g>

                {/* MALE FIGURE (Right) */}
                <g className="figure-male">
                  {/* Hair */}
                  <path d="M201 44 C203 30, 231 30, 233 44 C230 39, 204 39, 201 44 Z" fill="#322C29" />
                  {/* Head */}
                  <circle cx="217" cy="48" r="15.5" fill="#DEC1A4" />
                  {/* Neck */}
                  <rect x="211" y="61" width="12" height="12" rx="4" fill="#D2B394" />
                  {/* Suit jacket */}
                  <path
                    d="M189 77 C194 71, 240 71, 245 77 L251 154 L238 156 L235 104 L236 168 L198 168 L199 104 L196 156 L183 154 Z"
                    fill={active.suitColor}
                    className="svg-color-transition"
                  />
                  {/* White shirt V-neck */}
                  <polygon points="207,74 227,74 217,118" fill="#FAF6EE" />
                  {/* Tie */}
                  <polygon
                    points="214,77 220,77 221,112 217,120 213,112"
                    fill={active.tieColor}
                    className="svg-color-transition"
                  />
                  {/* Pocket square */}
                  <polygon
                    points="226,102 234,102 231,96"
                    fill={active.tieColor}
                    className="svg-color-transition"
                  />
                  {/* Trousers */}
                  <path
                    d="M198 166 L236 166 L234 256 L220 256 L217 190 L214 256 L200 256 Z"
                    fill={active.suitColor}
                    className="svg-color-transition"
                  />
                  {/* Center crease shadow */}
                  <line x1="217" y1="168" x2="217" y2="192" stroke="rgba(0,0,0,0.28)" strokeWidth="1.5" />
                  {/* Shoes */}
                  <ellipse cx="206" cy="259" rx="9" ry="4" fill="#23201E" />
                  <ellipse cx="228" cy="259" rx="9" ry="4" fill="#23201E" />
                </g>
              </svg>
            </div>

            <div className="attire-preview-footer">
              <p className="attire-preview-caption">{active.labelLine}</p>
              <div className="preview-mini-dots">
                {palettes.map((palette, idx) => (
                  <button
                    key={palette.id}
                    type="button"
                    aria-label={palette.name}
                    className={`mini-dot ${idx === selectedIndex ? 'is-active' : ''}`}
                    style={{ backgroundColor: palette.hex }}
                    onClick={() => setSelectedIndex(idx)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
