'use client';

import { useEffect, useSyncExternalStore } from 'react';
import enAdvice from '@/messages/en/advice.json';
import enChat from '@/messages/en/chat.json';
import enScreens from '@/messages/en/screens.json';
import guAdvice from '@/messages/gu/advice.json';
import guChat from '@/messages/gu/chat.json';
import guScreens from '@/messages/gu/screens.json';
import hiAdvice from '@/messages/hi/advice.json';
import hiChat from '@/messages/hi/chat.json';
import hiScreens from '@/messages/hi/screens.json';
import { DEFAULT_LANGUAGE, isLanguage, translate } from './translate';

const STORAGE_KEY = 'language';
const MESSAGES = {
  screens: { en: enScreens, hi: hiScreens, gu: guScreens },
  chat: { en: enChat, hi: hiChat, gu: guChat },
  advice: { en: enAdvice, hi: hiAdvice, gu: guAdvice },
};

// Kept outside React, so every component on the page shares one choice.
let current = null;
const listeners = new Set();

function readLanguage() {
  if (current) return current;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    current = isLanguage(saved) ? saved : DEFAULT_LANGUAGE;
  } catch {
    // Some browsers block storage. The choice then lasts until the page closes.
    current = DEFAULT_LANGUAGE;
  }
  return current;
}

function setLanguage(language) {
  current = language;
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch (error) {
    console.warn('The language choice could not be saved.', error);
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// file is 'screens', 'chat' or 'advice', the name of a file in messages/.
export function useLanguage(file) {
  // The server cannot see the saved choice, so it starts with English.
  const language = useSyncExternalStore(subscribe, readLanguage, () => DEFAULT_LANGUAGE);

  // Screen readers need this to pick the right voice.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = (key, values) => translate(MESSAGES[file], language, key, values);
  return { language, setLanguage, t };
}
