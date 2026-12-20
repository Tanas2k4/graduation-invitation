import React, { useState } from 'react';
import { GRADUATION_CONFIG } from '../data/graduationConfig';
import { ambientPiano } from '../utils/audio';

export const Navbar: React.FC = () => {
  const [soundOn, setSoundOn] = useState(false);

  const handleSoundToggle = () => {
    const playing = ambientPiano.toggle();
    setSoundOn(playing);
  };

  return (
    <header className="top-nav">
      <a href="#top" className="nav-monogram" aria-label={GRADUATION_CONFIG.graduateName}>
        <svg
          className="nav-cap-icon"
          viewBox="0 0 36 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M18 3L3 10.5L18 18L33 10.5L18 3Z"
            fill="#1B3152"
            stroke="#1B3152"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 14V20.5C9.5 22.8 13.3 24.5 18 24.5C22.7 24.5 26.5 22.8 26.5 20.5V14"
            stroke="#1B3152"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M30 12V20.5"
            stroke="#B08535"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="30" cy="21.5" r="1.7" fill="#B08535" />
        </svg>
      </a>

      <div className="nav-date">Graduation Invitation</div>

      <div className="nav-actions">
        <button
          type="button"
          className={`nav-sound-btn ${soundOn ? 'is-active' : ''}`}
          onClick={handleSoundToggle}
          aria-label={soundOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          title={soundOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
        >
          <svg
            className="music-note-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </svg>
        </button>
      </div>
    </header>
  );
};
