import React, { useState } from 'react';
import { currentTheme, toggleTheme } from '../lib/theme';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme);
  const label = theme === 'dark' ? '밝은 화면으로' : '어두운 화면으로';
  return (
    <button type="button" className="theme-btn" aria-label={label} title={label} onClick={() => setTheme(toggleTheme())}>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
      </svg>
    </button>
  );
}
