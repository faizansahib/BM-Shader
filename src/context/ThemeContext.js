// src/context/ThemeContext.js
import React, { createContext, useState, useContext } from 'react';

// Create a default theme to use as fallback
const defaultTheme = {
  colors: {
    primary: '#6366F1',
    primaryLight: '#818CF8',
    secondary: '#10B981',
    danger: '#EF4444',
    warning: '#F59E0B',
    background: '#F8FAFC',
    card: '#FFFFFF',
    text: '#334155',
    textSecondary: '#64748B',
    border: '#E2E8F0',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  typography: {
    h1: { fontSize: 32, fontWeight: 'bold' },
    h2: { fontSize: 24, fontWeight: '600' },
    h3: { fontSize: 20, fontWeight: '600' },
    body: { fontSize: 16 },
    caption: { fontSize: 14 },
  },
  isDarkMode: false,
  toggleTheme: () => {},
};

const ThemeContext = createContext(defaultTheme);

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const theme = {
    colors: {
      primary: '#6366F1',
      primaryLight: '#818CF8',
      secondary: '#10B981',
      danger: '#EF4444',
      warning: '#F59E0B',
      background: isDarkMode ? '#0F172A' : '#F8FAFC',
      card: isDarkMode ? '#1E293B' : '#FFFFFF',
      text: isDarkMode ? '#F1F5F9' : '#334155',
      textSecondary: isDarkMode ? '#94A3B8' : '#64748B',
      border: isDarkMode ? '#334155' : '#E2E8F0',
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
    },
    typography: {
      h1: { fontSize: 32, fontWeight: 'bold' },
      h2: { fontSize: 24, fontWeight: '600' },
      h3: { fontSize: 20, fontWeight: '600' },
      body: { fontSize: 16 },
      caption: { fontSize: 14 },
    },
    isDarkMode,
    toggleTheme: () => setIsDarkMode(!isDarkMode),
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  
  // Return default theme if context is not available
  if (!context) {
    console.warn('useTheme must be used within a ThemeProvider');
    return defaultTheme;
  }
  
  return context;
};