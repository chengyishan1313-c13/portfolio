export type VisualKind = 'emoji' | 'image';
export type VisualSize = 'sm' | 'md' | 'lg' | 'xl';
export type VisualMotion = 'float' | 'spin' | 'bob' | 'none';

export type VisualSlotConfig = {
  id: string;
  kind: VisualKind;
  emoji?: string;
  src?: string;
  alt?: string;
  size?: VisualSize;
  motion?: VisualMotion;
};

/**
 * Swap any slot from emoji → image later by changing kind/src only.
 * Example:
 *   cat: { id: 'cat', kind: 'image', src: '/assets/dashun.png', alt: '大顺', size: 'lg', motion: 'bob' }
 */
export const visuals = {
  mood: { id: 'mood', kind: 'emoji', emoji: '😁😄', alt: '开心', size: 'lg', motion: 'float' },
  idea: { id: 'idea', kind: 'emoji', emoji: '💡', alt: '创意', size: 'md', motion: 'bob' },
  script: { id: 'script', kind: 'emoji', emoji: '💻', alt: '脚本', size: 'md', motion: 'float' },
  slacking: { id: 'slacking', kind: 'emoji', emoji: '🤫', alt: '摸鱼', size: 'md', motion: 'spin' },
  cat: { id: 'cat', kind: 'emoji', emoji: '🐱', alt: '狸花猫', size: 'lg', motion: 'bob' },
  sleep: { id: 'sleep', kind: 'emoji', emoji: '😴🐱', alt: '睡大觉', size: 'lg', motion: 'float' },
  drama: { id: 'drama', kind: 'emoji', emoji: '🎬', alt: '追剧', size: 'md', motion: 'spin' },
  gossip: { id: 'gossip', kind: 'emoji', emoji: '👄👂', alt: '八卦', size: 'lg', motion: 'bob' },
} satisfies Record<string, VisualSlotConfig>;

export type VisualId = keyof typeof visuals;

export const character = {
  src: '/assets/hero-character.png',
  alt: '',
};

export type LineToken =
  | { type: 'text'; value: string; font?: 'serif'; weight?: 'light' }
  | { type: 'slot'; slot: VisualId };

export type PosterLineData = {
  id: string;
  /** 该行占多少个「字宽」，中文字记 1，单个 emoji 记 1.15。字号 = 行宽 / u */
  u: number;
  /** 限高倍数，主标题行给更大的上限 */
  cw?: number;
  tokens: LineToken[];
};

/** 桌面：7 行，u 控制在 9–21 之间，避免出现字距过散的短行 */
export const desktopLines: PosterLineData[] = [
  {
    id: 'greeting',
    u: 10.3,
    tokens: [
      { type: 'text', value: '你好，我是', weight: 'light' },
      { type: 'slot', slot: 'mood' },
      { type: 'text', value: '成沂珊' },
    ],
  },
  {
    id: 'role',
    u: 5,
    cw: 2.2,
    tokens: [{ type: 'text', value: '视频设计师' }],
  },
  {
    id: 'craft-idea',
    u: 16.2,
    tokens: [
      { type: 'text', value: '每天除了做视频，还会想一点', weight: 'light' },
      { type: 'slot', slot: 'idea' },
      { type: 'text', value: '创意' },
    ],
  },
  {
    id: 'craft-script',
    u: 12.3,
    tokens: [
      { type: 'text', value: '写一点', weight: 'light' },
      { type: 'slot', slot: 'script' },
      { type: 'text', value: '脚本' },
      { type: 'text', value: '，摸一点', weight: 'light' },
      { type: 'slot', slot: 'slacking' },
      { type: 'text', value: '鱼' },
    ],
  },
  {
    id: 'cat',
    u: 9.2,
    tokens: [
      { type: 'text', value: '尊贵的', weight: 'light' },
      { type: 'slot', slot: 'cat' },
      { type: 'text', value: '狸花猫车主', font: 'serif' },
    ],
  },
  {
    id: 'life-sleep',
    u: 18.3,
    tokens: [
      { type: 'text', value: '最幸福的生活就是：在家跟咪', weight: 'light' },
      { type: 'slot', slot: 'sleep' },
      { type: 'text', value: '睡大觉' },
    ],
  },
  {
    id: 'life-drama',
    u: 20.45,
    tokens: [
      { type: 'text', value: '边吃零食边', weight: 'light' },
      { type: 'slot', slot: 'drama' },
      { type: 'text', value: '追剧' },
      { type: 'text', value: '，跟朋友一起', weight: 'light' },
      { type: 'slot', slot: 'gossip' },
      { type: 'text', value: '吃饭八卦' },
    ],
  },
];

/** 移动：10 行，窄屏下拆短，让字号靠宽度铺满而不是被限高压小 */
export const mobileLines: PosterLineData[] = [
  {
    id: 'greeting',
    u: 10.3,
    tokens: [
      { type: 'text', value: '你好，我是', weight: 'light' },
      { type: 'slot', slot: 'mood' },
      { type: 'text', value: '成沂珊' },
    ],
  },
  {
    id: 'role',
    u: 5,
    cw: 1.6,
    tokens: [{ type: 'text', value: '视频设计师' }],
  },
  {
    id: 'daily',
    u: 8,
    tokens: [{ type: 'text', value: '每天除了做视频，', weight: 'light' }],
  },
  {
    id: 'craft-idea',
    u: 8.15,
    tokens: [
      { type: 'text', value: '还会想一点', weight: 'light' },
      { type: 'slot', slot: 'idea' },
      { type: 'text', value: '创意' },
    ],
  },
  {
    id: 'craft-script',
    u: 12.3,
    tokens: [
      { type: 'text', value: '写一点', weight: 'light' },
      { type: 'slot', slot: 'script' },
      { type: 'text', value: '脚本' },
      { type: 'text', value: '，摸一点', weight: 'light' },
      { type: 'slot', slot: 'slacking' },
      { type: 'text', value: '鱼' },
    ],
  },
  {
    id: 'cat',
    u: 9.15,
    tokens: [
      { type: 'text', value: '尊贵的', weight: 'light' },
      { type: 'slot', slot: 'cat' },
      { type: 'text', value: '狸花猫车主', font: 'serif' },
    ],
  },
  {
    id: 'life-head',
    u: 9,
    tokens: [{ type: 'text', value: '最幸福的生活就是：', weight: 'light' }],
  },
  {
    id: 'life-sleep',
    u: 9.3,
    tokens: [
      { type: 'text', value: '在家跟咪', weight: 'light' },
      { type: 'slot', slot: 'sleep' },
      { type: 'text', value: '睡大觉' },
    ],
  },
  {
    id: 'life-drama',
    u: 8.15,
    tokens: [
      { type: 'text', value: '边吃零食边', weight: 'light' },
      { type: 'slot', slot: 'drama' },
      { type: 'text', value: '追剧' },
    ],
  },
  {
    id: 'life-gossip',
    u: 11.3,
    tokens: [
      { type: 'text', value: '跟朋友一起', weight: 'light' },
      { type: 'slot', slot: 'gossip' },
      { type: 'text', value: '吃饭八卦' },
    ],
  },
];
