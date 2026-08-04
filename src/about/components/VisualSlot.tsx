import { FloatMotion } from './FloatMotion';
import type { VisualSlotConfig } from '../data/content';

type VisualSlotProps = {
  config: VisualSlotConfig;
  className?: string;
  delay?: number;
};

/** 内联基线元素：尺寸用 em，跟随所在行字号缩放，始终与文字等高 */
export function VisualSlot({ config, className = '', delay = 0 }: VisualSlotProps) {
  const classes = ['visual-slot', `visual-slot--${config.size ?? 'md'}`, className]
    .filter(Boolean)
    .join(' ');

  const inner =
    config.kind === 'image' && config.src ? (
      <img
        className="visual-slot__img"
        src={config.src}
        alt={config.alt ?? ''}
        draggable={false}
      />
    ) : (
      <span className="visual-slot__emoji" role="img" aria-label={config.alt || config.id}>
        {config.emoji}
      </span>
    );

  return (
    <FloatMotion className={classes} motionType={config.motion ?? 'float'} delay={delay}>
      {inner}
    </FloatMotion>
  );
}
