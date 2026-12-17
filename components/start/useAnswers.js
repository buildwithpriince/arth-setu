'use client';

import { useSyncExternalStore } from 'react';
import { EMPTY_ANSWERS } from './answers';

const STORAGE_KEY = 'answers';

// Kept outside React, so the first page and the report share the same answers.
let current = null;
const listeners = new Set();

// The answers stay on this phone and are gone when the tab closes.
export function readAnswers() {
  if (current) return current;
  try {
    current = { ...EMPTY_ANSWERS, ...JSON.parse(sessionStorage.getItem(STORAGE_KEY)) };
  } catch (error) {
    console.warn('The saved answers could not be read.', error);
    current = EMPTY_ANSWERS;
  }
  return current;
}

export function setAnswers(answers) {
  current = answers;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  } catch (error) {
    console.warn('The answers could not be saved. They are lost if the page is refreshed.', error);
  }
  listeners.forEach((listener) => listener());
}

// An example stops being one when the user changes a number.
export function changeAnswers(changes) {
  setAnswers({ ...readAnswers(), ...changes, is_example: false });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// The server cannot see the saved answers, so the page starts with beforeLoading.
export function useAnswers(beforeLoading = EMPTY_ANSWERS) {
  return useSyncExternalStore(subscribe, readAnswers, () => beforeLoading);
}
