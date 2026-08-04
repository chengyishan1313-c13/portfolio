import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { CharacterLayer } from './components/CharacterLayer';
import { PosterLine } from './components/PosterLine';
import { desktopLines, mobileLines } from './data/content';
import './about.css';

const MOBILE_QUERY = '(max-width: 768px)';

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
  );

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

export function AboutPoster() {
  const isMobile = useIsMobile();
  const lines = isMobile ? mobileLines : desktopLines;

  // 限高的分母：主标题行按 cw 占更多份额
  const rows = lines.reduce((sum, line) => sum + (line.cw ?? 1), 0);

  return (
    <div className="about-poster">
      <div className="about-poster__grain" aria-hidden="true" />

      <div className="about-poster__frame">
        <h1 className="sr-only">成沂珊 — 视频设计师</h1>

        <div className="about-poster__pill" aria-hidden="true">
          <span className="about-poster__pill-left">成沂珊</span>
          <span className="about-poster__pill-right">video designer</span>
        </div>

        <div className="type-wall" style={{ '--rows': rows } as CSSProperties}>
          {lines.map((line, i) => (
            <PosterLine key={line.id} line={line} index={i} />
          ))}
        </div>

        <div className="about-poster__foot">
          <span>排名不分先后。</span>
          <span aria-hidden="true">→</span>
        </div>

        <CharacterLayer />
      </div>
    </div>
  );
}
