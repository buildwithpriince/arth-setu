// The browser's names for what went wrong, turned into the messages we show.
const PROBLEMS = {
  'not-allowed': 'blocked', 'service-not-allowed': 'blocked', 'audio-capture': 'blocked',
  'no-speech': 'silent', aborted: 'silent',
};
// Village speakers may pause to think, so the mic waits this long before it stops.
const SILENCE_MS = 8000;

const speechApi = () => window.SpeechRecognition || window.webkitSpeechRecognition;

// Starts the mic. onDone gets { text, problem }, and problem is null when something was heard.
// Returns a function that stops the mic, or null when the browser cannot listen.
export function listen(lang, { onText, onDone }) {
  const SpeechApi = speechApi();
  if (!SpeechApi) return null;
  const recognition = new SpeechApi();
  let text = '';
  let problem = 'silent';
  let timer;
  recognition.lang = lang;
  recognition.interimResults = true;
  // Chrome on Android repeats every word when it listens on and on, so there it stops at the first pause.
  recognition.continuous = !/android/i.test(navigator.userAgent);
  recognition.onresult = ({ results }) => {
    text = Array.from(results, ([best]) => best.transcript).join(' ').trim();
    onText(text);
    clearTimeout(timer);
    timer = setTimeout(() => recognition.stop(), SILENCE_MS);
  };
  recognition.onerror = ({ error }) => {
    console.warn('The browser could not listen.', error);
    problem = PROBLEMS[error] ?? 'failed';
  };
  // The browser always sends this last, also after an error.
  recognition.onend = () => {
    clearTimeout(timer);
    onDone({ text, problem: text ? null : problem });
  };
  recognition.start();
  return () => recognition.stop();
}
