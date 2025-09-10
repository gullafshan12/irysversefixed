import { useEffect } from 'react';
import { useAppStore } from '../store/app-store';

export function useTheme() {
  const { theme, setTheme } = useAppStore();

  useEffect(() => {
    // Load theme from localStorage on mount
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme({ mode: savedTheme });
    }
  }, [setTheme]);

  useEffect(() => {
    // Apply theme to document
    const root = document.documentElement;
    if (theme.mode === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
    
    // Save to localStorage
    localStorage.setItem('theme', theme.mode);
  }, [theme.mode]);

  const toggleTheme = () => {
    setTheme({ mode: theme.mode === 'dark' ? 'light' : 'dark' });
  };

  return {
    theme: theme.mode,
    toggleTheme,
  };
}
