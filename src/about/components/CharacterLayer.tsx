import { motion, useReducedMotion } from 'framer-motion';
import { character } from '../data/content';

type CharacterLayerProps = {
  className?: string;
};

/** 角落点缀，不参与文字断行，层级低于文字墙 */
export function CharacterLayer({ className = '' }: CharacterLayerProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={`character-layer ${className}`.trim()}
      aria-hidden="true"
      initial={reduce ? false : { opacity: 0, y: 48 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: [0, -10, 0] }}
      transition={
        reduce
          ? { duration: 0 }
          : {
              opacity: { duration: 1.1, delay: 0.8, ease: [0.22, 1, 0.36, 1] },
              y: { duration: 6, delay: 1.9, repeat: Infinity, ease: 'easeInOut' },
            }
      }
    >
      <img
        className="character-layer__img"
        src={character.src}
        alt={character.alt}
        width={640}
        height={800}
        decoding="async"
        draggable={false}
      />
    </motion.div>
  );
}
