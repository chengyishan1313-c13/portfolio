import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { VisualMotion } from '../data/content';

type FloatMotionProps = {
  children: ReactNode;
  motionType?: VisualMotion;
  className?: string;
  delay?: number;
};

/** 幅度用百分比，随字号缩放；只用 transform，不影响行内排版 */
const LOOP: Record<
  Exclude<VisualMotion, 'none'>,
  {
    animate: Record<string, Array<number | string>>;
    transition: Record<string, unknown>;
  }
> = {
  float: {
    animate: { y: ['0%', '-11%', '0%'], rotate: [0, 4, 0] },
    transition: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
  },
  bob: {
    animate: { y: ['0%', '-14%', '0%'], scale: [1, 1.06, 1] },
    transition: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
  },
  spin: {
    animate: { rotate: [0, 8, -8, 0], y: ['0%', '-7%', '0%'] },
    transition: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
  },
};

export function FloatMotion({
  children,
  motionType = 'float',
  className,
  delay = 0,
}: FloatMotionProps) {
  const reduce = useReducedMotion();

  if (reduce || motionType === 'none') {
    return <span className={className}>{children}</span>;
  }

  const loop = LOOP[motionType];

  return (
    <motion.span
      className={className}
      animate={loop.animate}
      transition={{ ...loop.transition, delay }}
      style={{ willChange: 'transform' }}
    >
      {children}
    </motion.span>
  );
}
