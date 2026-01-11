import { useState, useEffect } from 'react';

// A function to get the initial value from localStorage or use a default
function getSavedValue(key, initialValue) {
  const savedValue = JSON.parse(localStorage.getItem(key));
  if (savedValue) return savedValue;

  // If the initial value is a function, call it
  if (initialValue instanceof Function) return initialValue();

  return initialValue;
}

export function useLocalStorage(key, initialValue) {
  // Use our getter function to set the initial state
  const [value, setValue] = useState(() => {
    return getSavedValue(key, initialValue);
  });

  // Use useEffect to update localStorage whenever the value changes
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [value]); // Only re-run if the 'value' changes

  return [value, setValue];
}