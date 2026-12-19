import React, { useState } from 'react';
import { GRADUATION_CONFIG } from '../data/graduationConfig';
import { ambientPiano } from '../utils/audio';

interface NavbarProps {
  onJumpToRsvp: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onJumpToRsvp }) => {
  const [soundOn, setSoundOn] = useState(false);

  const handleSoundToggle = () => {
    const playing = ambientPiano.toggle();
    setSoundOn(playing);
  };

  return (
    <header className="top-nav">
      <a href="#top" className="nav-monogram" aria-label={GRADUATION_CONFIG.graduateName}>
        {GRADUATION_CONFIG.monogram}
      </a>

      <div className="nav-date">{GRADUATION_CONFIG.dateDisplayCompact}</div>

      <div className="nav-actions">
        <button
          type="button"
          className={`nav-sound-btn ${soundOn ? 'is-active' : ''}`}
          onClick={handleSoundToggle}
          aria-label={soundOn ? 'Tắt nhạc nền' : 'Bật nhạc nền piano'}
          title={soundOn ? 'Tắt nhạc nền' : 'Bật nhạc nền piano nhẹ'}
        >
          <span className="sound-bars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>

        <button type="button" className="nav-rsvp-btn" onClick={onJumpToRsvp}>
          RSVP
        </button>
      </div>
    </header>
  );
};
