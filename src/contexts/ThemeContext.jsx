import React, { createContext, useState, useEffect } from 'react';

// eslint-disable-next-line react-refresh/only-export-components
export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('dark-mode');
    return saved === null ? true : saved === 'true';
  });

  const [isCompactMode, setIsCompactMode] = useState(() => {
    return localStorage.getItem('compact-mode') === 'true';
  });

  const [showLootTracker, setShowLootTracker] = useState(() => {
    return localStorage.getItem('show-loot-tracker') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('dark-mode', isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('compact-mode', isCompactMode);
  }, [isCompactMode]);

  useEffect(() => {
    localStorage.setItem('show-loot-tracker', showLootTracker);
  }, [showLootTracker]);

  const themeClass = isDarkMode ? 'theme-dark' : 'theme-light';
  const layoutClass = isCompactMode ? 'compact-mode' : '';

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode,
        toggleTheme: () => setIsDarkMode((prev) => !prev),
        isCompactMode,
        toggleCompact: () => setIsCompactMode((prev) => !prev),
        showLootTracker,
        toggleLootTracker: () => setShowLootTracker((prev) => !prev),
      }}
    >
      <div
        className={`theme-provider-root ${themeClass} ${layoutClass}`}
        style={{ height: '100vh', width: '100vw' }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
