const TIKTOK_VIDEOS = [
  {
    id: 'T-2',
    title: 'T-2',
    bvid: 'BV1HyM46iEaT',
    cover: '../assets/covers/tiktok/T-2.png',
    analytics: {
      posted: 'October 12, 2025, 6:56 PM',
      duration: '6.53s',
      updated: 'Jul 6, 2026',
      engagement: [
        { type: 'views', value: '19K' },
        { type: 'likes', value: '171' },
        { type: 'comments', value: '4' },
        { type: 'shares', value: '176' },
        { type: 'saves', value: '11' },
      ],
      metrics: [
        { label: 'Video views', value: '19.6K', active: true },
        { label: 'Total play time', value: '32h:07m:28s' },
        { label: 'Average watch time', value: '5.7s' },
        { label: 'Watched full video', value: '36.61%' },
        { label: 'New followers', value: '4' },
      ],
    },
  },
  {
    id: 'T-1',
    title: 'T-1',
    bvid: 'BV1nyM46iEs2',
    cover: '../assets/covers/tiktok/T-1.png',
    analytics: {
      posted: 'October 15, 2025, 6:21 PM',
      duration: '6.50s',
      updated: 'Jul 6, 2026',
      engagement: [
        { type: 'views', value: '291K' },
        { type: 'likes', value: '4,222' },
        { type: 'comments', value: '57' },
        { type: 'shares', value: '7,977' },
        { type: 'saves', value: '402' },
      ],
      metrics: [
        { label: 'Video views', value: '291K', active: true },
        { label: 'Total play time', value: '563h:28m' },
        { label: 'Average watch time', value: '6.9s' },
        { label: 'Watched full video', value: '49.1%' },
        { label: 'New followers', value: '66' },
      ],
    },
  },
  {
    id: 'T-3',
    title: 'T-3',
    bvid: 'BV1HyM46iEMP',
    cover: '../assets/covers/tiktok/T-3.png',
    analytics: {
      posted: 'October 21, 2025, 6:48 PM',
      duration: '7.73s',
      updated: 'Jul 6, 2026',
      engagement: [
        { type: 'views', value: '43K' },
        { type: 'likes', value: '1,173' },
        { type: 'comments', value: '4' },
        { type: 'shares', value: '1,782' },
        { type: 'saves', value: '94' },
      ],
      metrics: [
        { label: 'Video views', value: '43.9K', active: true },
        { label: 'Total play time', value: '88h:13m:55s' },
        { label: 'Average watch time', value: '6.9s' },
        { label: 'Watched full video', value: '38.88%' },
        { label: 'New followers', value: '16' },
      ],
    },
  },
];

const GALLERY_CONFIG = {
  videos: TIKTOK_VIDEOS,
  tag: 'TikTok Content',
  layout: 'flat',
  cardRotations: [0, 0, 0],
  cardCount: 3,
  defaultHoverIndex: 1,
  playScale: 2.35,
  cardAspect: 575 / 1024,
  showAnalytics: true,
  usePhoneFrame: true,
  // 旧框备份：'../assets/frames/iphone-frame.png'
  phoneFrameSrc: '../assets/frames/phone-frame-new.png',
  // 高度贴满时的微调放大；1 = 严格贴高
  phoneVideoScale: 1,
};
