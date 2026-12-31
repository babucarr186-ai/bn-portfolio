import './new-year-2027.css';

const START = Date.parse('2026-12-31T23:00:00Z');
const END = Date.parse('2027-01-03T23:00:00Z');
const SEEN = 'uncle-apple-new-year-2027-seen';
const COLORS = ['#d6a64f', '#f4d18c', '#fff1cb', '#b62938', '#197957'];

export function celebrateNewYear(now = Date.now()) {
  if (now < START || now >= END || document.getElementById('ua-new-year-2027')) return false;

  // A blocked storage API must never break the storefront.
  for (const kind of ['localStorage', 'sessionStorage']) {
    try {
      const candidate = window[kind];
      if (candidate.getItem(SEEN)) return false;
      candidate.setItem(SEEN, '1');
      break;
    } catch { /* try session storage, or show once for this page load */ }
  }

  const root = document.createElement('div');
  root.id = 'ua-new-year-2027';
  root.className = 'ua-new-year';
  const greeting = document.createElement('div');
  greeting.className = 'ua-new-year__card';
  greeting.setAttribute('role', 'status');
  greeting.setAttribute('aria-live', 'polite');
  const title = document.createElement('strong');
  title.textContent = 'Happy New Year 2027!';
  const message = document.createElement('p');
  message.textContent = 'Thank you for trusting Uncle Apple Store. Wishing you a wonderful year ahead.';
  greeting.append(title, message);
  root.append(greeting);

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion) {
    const confetti = document.createElement('div');
    confetti.className = 'ua-new-year__confetti';
    confetti.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 32; i += 1) {
      const piece = document.createElement('i');
      piece.style.setProperty('--x', `${(i * 37 + 4) % 100}%`);
      piece.style.setProperty('--delay', `${(i % 8) * 55}ms`);
      piece.style.setProperty('--drift', `${((i * 17) % 95) - 47}px`);
      piece.style.setProperty('--color', COLORS[i % COLORS.length]);
      piece.style.setProperty('--rotation', `${i % 2 ? -480 : 480}deg`);
      confetti.append(piece);
    }
    root.prepend(confetti);
  }

  document.body.append(root);
  window.setTimeout(() => root.remove(), Math.min(5000, END - now));
  return true;
}

// The script is only included by the homepage entry point.
if (document.body) celebrateNewYear();
