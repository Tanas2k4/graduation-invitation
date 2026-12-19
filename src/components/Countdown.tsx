import React, { useEffect, useState } from 'react';

interface CountdownProps {
  targetISO: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(targetMs: number): TimeLeft {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export const Countdown: React.FC<CountdownProps> = ({ targetISO }) => {
  const targetMs = new Date(targetISO).getTime();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft(targetMs));

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(targetMs));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="countdown-grid" role="timer" aria-live="polite">
      <div className="countdown-cell">
        <span className="countdown-value">{timeLeft.days}</span>
        <span className="countdown-label">NGÀY</span>
      </div>
      <div className="countdown-cell">
        <span className="countdown-value">{pad(timeLeft.hours)}</span>
        <span className="countdown-label">GIỜ</span>
      </div>
      <div className="countdown-cell">
        <span className="countdown-value">{pad(timeLeft.minutes)}</span>
        <span className="countdown-label">PHÚT</span>
      </div>
      <div className="countdown-cell">
        <span className="countdown-value">{pad(timeLeft.seconds)}</span>
        <span className="countdown-label">GIÂY</span>
      </div>
    </div>
  );
};
