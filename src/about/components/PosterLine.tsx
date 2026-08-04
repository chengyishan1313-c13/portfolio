import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import { VisualSlot } from './VisualSlot';
import { visuals } from '../data/content';
import type { PosterLineData } from '../data/content';

type PosterLineProps = {
  line: PosterLineData;
  index: number;
};

const REVEAL_BASE = 0.1;
const REVEAL_STEP = 0.07;
const REVEAL_DURATION = 0.9;

export function PosterLine({ line, index }: PosterLineProps) {
  const reduce = useReducedMotion();
  const [revealed, setRevealed] = useState(false);

  const revealDelay = REVEAL_BASE + index * REVEAL_STEP;
  const loopStart = revealDelay + REVEAL_DURATION;

  const tokens = line.tokens.map((token, i) => {
    if (token.type === 'slot') {
      return (
        <VisualSlot
          key={`${line.id}-${i}`}
          config={visuals[token.slot]}
          delay={loopStart + i * 0.08}
        />
      );
    }

    const classes = [
      'w',
      token.font === 'serif' ? 'w--serif' : '',
      token.weight === 'light' ? 'w--light' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <span key={`${line.id}-${i}`} className={classes}>
        {token.value}
      </span>
    );
  });

  const style = { '--u': line.u, '--cw': line.cw ?? 1 } as CSSProperties;

  if (reduce) {
    return (
      <div className="type-line is-revealed" style={style}>
        <div className="type-line__inner">{tokens}</div>
      </div>
    );
  }

  return (
    <div className={`type-line${revealed ? ' is-revealed' : ''}`} style={style}>
      <motion.div
        className="type-line__inner"
        initial={{ y: '110%' }}
        animate={{ y: '0%' }}
        transition={{
          duration: REVEAL_DURATION,
          delay: revealDelay,
          ease: [0.22, 1, 0.36, 1],
        }}
        onAnimationComplete={() => setRevealed(true)}
      >
        {tokens}
      </motion.div>
    </div>
  );
}
