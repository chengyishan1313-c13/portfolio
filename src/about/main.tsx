import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AboutPoster } from './AboutPoster';

const rootEl = document.getElementById('about-root');

if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <AboutPoster />
    </StrictMode>
  );
}
