const GALLERY_VIDEOS = GALLERY_CONFIG.videos;
const GALLERY_TAG = GALLERY_CONFIG.tag;
const CARD_ROTATIONS = GALLERY_CONFIG.cardRotations;
const PLAY_SCALE = GALLERY_CONFIG.playScale;
const DEFAULT_HOVER_INDEX = GALLERY_CONFIG.defaultHoverIndex;

const POP_DURATION = 960;
const EASE_POP = 'cubic-bezier(0.18, 1.15, 0.32, 1)';

const cardFan = document.getElementById('cardFan');
const playBackdrop = document.getElementById('playBackdrop');
const activeTag = document.getElementById('activeTag');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let isEntering = false;

const ENGAGEMENT_ICONS = {
  views: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5v14l11-7L8 5z" fill="currentColor"/></svg>',
  likes: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.5-7 10-7 10z" stroke="currentColor" stroke-width="1.8"/></svg>',
  comments: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 1 1-3.4-6.8L21 4l-1.4 4.9A8.4 8.4 0 0 1 21 11.5z" stroke="currentColor" stroke-width="1.8"/></svg>',
  shares: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  saves: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4V4z" stroke="currentColor" stroke-width="1.8"/></svg>',
};

let cards = [];
let playingCard = null;
let cardPlaceholder = null;
let playStage = null;

/** 从视口底部附近起跳，落到封面定态高度 */
function getPopStartY() {
  const fanRect = cardFan.getBoundingClientRect();
  const fanCenterY = fanRect.top + fanRect.height / 2;
  const viewportBottom = window.innerHeight - 24;
  return Math.max(220, viewportBottom - fanCenterY);
}

function playEntrance() {
  if (prefersReducedMotion) {
    isEntering = false;
    cardFan.classList.remove('is-entering');
    if (cards[DEFAULT_HOVER_INDEX]) {
      setHoveredCard(cards[DEFAULT_HOVER_INDEX]);
    }
    return;
  }

  const startY = getPopStartY();
  isEntering = true;
  cardFan.classList.add('is-entering');

  cards.forEach((card) => {
    card.style.transition = 'none';
    card.style.transform = `translateY(${startY}px) scale(0.86)`;
  });

  void cardFan.offsetWidth;

  requestAnimationFrame(() => {
    cards.forEach((card) => {
      card.style.transition = `transform ${POP_DURATION}ms ${EASE_POP}`;
      card.style.transform = 'translateY(0) scale(1)';
    });

    window.setTimeout(() => {
      cards.forEach((card) => {
        card.style.transition = '';
        card.style.transform = '';
      });
      isEntering = false;
      cardFan.classList.remove('is-entering');
      if (cards[DEFAULT_HOVER_INDEX]) {
        setHoveredCard(cards[DEFAULT_HOVER_INDEX]);
      }
    }, POP_DURATION + 40);
  });
}

function renderCards() {
  cardFan.classList.add(`card-fan--count-${GALLERY_CONFIG.cardCount}`);
  if (GALLERY_CONFIG.layout === 'flat') {
    cardFan.classList.add('card-fan--flat');
  }

  cardFan.innerHTML = GALLERY_VIDEOS.map((video, index) => `
    <article
      class="video-card"
      data-index="${index}"
      data-bvid="${video.bvid}"
      data-title="${video.title}"
      data-tag="${GALLERY_TAG}"
    >
      <div class="video-card__media">
        <img
          src="${video.cover}"
          alt="${video.title}"
          class="video-card__thumb"
          width="${GALLERY_CONFIG.coverWidth || 575}"
          height="${GALLERY_CONFIG.coverHeight || 1024}"
          loading="eager"
        />
        <div class="video-card__player" hidden></div>
      </div>
    </article>
  `).join('');

  cards = [...document.querySelectorAll('.video-card')];

  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      if (isEntering) return;
      setHoveredCard(card);
    });
    card.addEventListener('click', () => {
      if (isEntering) return;
      playCard(card);
    });
  });

  // 进场结束后再加默认悬停，避免 !important 的 scale 盖掉上弹动画
  playEntrance();
}

function setHoveredCard(card) {
  if (playingCard || isEntering) return;

  cards.forEach((c) => c.classList.remove('video-card--hovered'));
  card.classList.add('video-card--hovered');

  if (activeTag) activeTag.textContent = card.dataset.tag;
}

function getPlayScale(cardWidth) {
  const aspect = GALLERY_CONFIG.cardAspect || 819 / 1024;
  const cardHeight = cardWidth / aspect;
  const hasAnalytics = GALLERY_CONFIG.showAnalytics;
  const usePhone = GALLERY_CONFIG.usePhoneFrame;
  const maxW = hasAnalytics
    ? window.innerWidth * 0.3
    : usePhone
      ? window.innerWidth * 0.42
      : window.innerWidth * 0.92;
  const maxH = usePhone ? window.innerHeight * 0.86 : window.innerHeight * 0.78;
  const maxScaleW = maxW / cardWidth;
  const maxScaleH = maxH / cardHeight;
  return Math.min(PLAY_SCALE, maxScaleW, maxScaleH);
}

function createPhoneShell(card) {
  const scale = Number(GALLERY_CONFIG.phoneVideoScale) || 1;
  const aspect = Number(GALLERY_CONFIG.cardAspect) || 575 / 1024;
  const shell = document.createElement('div');
  shell.className = 'phone-shell';
  shell.style.setProperty('--phone-video-scale', String(scale));
  shell.style.setProperty('--phone-video-aspect', String(aspect));
  shell.innerHTML = `
    <div class="phone-shell__screen"></div>
    <img
      class="phone-shell__frame"
      src="${GALLERY_CONFIG.phoneFrameSrc}"
      alt=""
      draggable="false"
    />
  `;
  // 清掉播放流程里写过的 inline 宽高/定位，避免和屏幕绝对铺满冲突
  card.style.width = '';
  card.style.height = '';
  card.style.position = '';
  card.style.margin = '';
  card.style.transform = '';
  card.style.transition = '';
  shell.querySelector('.phone-shell__screen').appendChild(card);
  return shell;
}

function loadPlayer(card) {
  const player = card.querySelector('.video-card__player');
  const thumb = card.querySelector('.video-card__thumb');
  const { bvid } = card.dataset;

  player.innerHTML = `
    <iframe
      src="https://player.bilibili.com/player.html?bvid=${bvid}&high_quality=1&danmaku=0&autoplay=1"
      allowfullscreen
      allow="autoplay; fullscreen"
      scrolling="no"
    ></iframe>
  `;

  thumb.hidden = true;
  player.hidden = false;
}

function renderAnalyticsEngage(data) {
  const views = data.engagement.find((item) => item.type === 'views');
  const others = data.engagement.filter((item) => item.type !== 'views');
  const engagement = others.map((item) => `
    <li class="analytics-engage__item">
      <span class="analytics-engage__icon">${ENGAGEMENT_ICONS[item.type] || ''}</span>
      <span class="analytics-engage__value">${item.value}</span>
    </li>
  `).join('');

  return `
    <aside class="play-analytics play-analytics--engage" aria-label="视频互动数据">
      <div class="analytics-hero">
        <span class="analytics-hero__star" aria-hidden="true"></span>
        <hr class="analytics-hero__rule" />
        <p class="analytics-hero__value">${views ? views.value : '—'}</p>
        <p class="analytics-hero__label">Video views</p>
      </div>
      <ul class="analytics-engage">${engagement}</ul>
      <div class="analytics-meta">
        <p class="analytics-posted">Posted ${data.posted}</p>
        <p class="analytics-duration">Duration ${data.duration}</p>
      </div>
    </aside>
  `;
}

function renderAnalyticsMetrics(data) {
  const metrics = data.metrics
    .filter((m) => !m.active)
    .map((m) => `
      <div class="analytics-metric">
        <span class="analytics-metric__label">${m.label}</span>
        <span class="analytics-metric__value">${m.value}</span>
      </div>
    `).join('');

  return `
    <aside class="play-analytics play-analytics--metrics" aria-label="关键指标">
      <p class="analytics-label">Key metrics</p>
      <p class="analytics-updated">Updated on ${data.updated}</p>
      <div class="analytics-metrics">${metrics}</div>
    </aside>
  `;
}

function destroyPlayStage() {
  if (playStage) {
    playStage.remove();
    playStage = null;
  }
}

function restoreCardToFan(card) {
  destroyPlayStage();
  if (cardPlaceholder && cardPlaceholder.parentNode) {
    cardPlaceholder.parentNode.insertBefore(card, cardPlaceholder);
    cardPlaceholder.remove();
    cardPlaceholder = null;
  }
}

function resetCardStyles(card) {
  card.style.cssText = '';
  card.classList.remove('video-card--playing');
  restoreCardToFan(card);
}

function stopCard(card) {
  const player = card.querySelector('.video-card__player');
  const thumb = card.querySelector('.video-card__thumb');

  player.innerHTML = '';
  player.hidden = true;
  thumb.hidden = false;
  resetCardStyles(card);
}

function closePlayback() {
  if (!playingCard) return;

  const index = Number(playingCard.dataset.index);
  stopCard(playingCard);
  playingCard = null;
  document.body.classList.remove('is-playing');
  setHoveredCard(cards[index]);
}

function animateToCenter(target, scale, deltaX, deltaY, rotation) {
  target.style.transition = 'none';
  target.style.transform = `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px)) rotate(${rotation}deg) scale(1)`;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      target.style.transition = 'transform 0.55s cubic-bezier(0.34, 1.1, 0.64, 1), opacity 0.4s ease';
      target.style.transform = 'translate(-50%, -50%) rotate(0deg) scale(1)';
      target.style.opacity = '1';
    });
  });

  const centerCol = target.querySelector('.play-stage__center');
  if (centerCol) {
    return;
  } else {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        target.style.transition = 'transform 0.55s cubic-bezier(0.34, 1.1, 0.64, 1)';
        target.style.transform = `translate(-50%, -50%) rotate(0deg) scale(${scale})`;
      });
    });
  }
}

function playCard(card) {
  if (!card.dataset.bvid) return;
  if (playingCard === card) return;

  if (playingCard) {
    stopCard(playingCard);
  }

  setHoveredCard(card);
  loadPlayer(card);

  const index = Number(card.dataset.index);
  const video = GALLERY_VIDEOS[index];
  const rotation = CARD_ROTATIONS[index] || 0;
  const first = card.getBoundingClientRect();
  const scale = getPlayScale(first.width);
  const deltaX = first.left + first.width / 2 - window.innerWidth / 2;
  const deltaY = first.top + first.height / 2 - window.innerHeight / 2;
  const hasAnalytics = GALLERY_CONFIG.showAnalytics && video.analytics;

  card.classList.add('video-card--playing');
  document.body.classList.add('is-playing');
  playingCard = card;

  cardPlaceholder = document.createComment('card-placeholder');
  card.parentNode.insertBefore(cardPlaceholder, card);

  card.style.width = `${first.width}px`;
  card.style.margin = '0';
  card.style.position = 'relative';
  card.style.transform = 'none';

  const usePhoneFrame = GALLERY_CONFIG.usePhoneFrame;

  if (hasAnalytics) {
    const phoneAspect = 1450 / 2936;
    const targetHeight = Math.min(window.innerHeight * 0.78, first.height * scale * 1.05);
    const targetWidth = usePhoneFrame
      ? Math.min(window.innerWidth * 0.28, targetHeight * phoneAspect)
      : first.width * scale;

    playStage = document.createElement('div');
    playStage.className = 'play-stage';
    playStage.innerHTML = `
      <div class="play-stage__center"></div>
      <div class="play-stage__analytics">
        ${renderAnalyticsEngage(video.analytics)}
        ${renderAnalyticsMetrics(video.analytics)}
      </div>
    `;
    const center = playStage.querySelector('.play-stage__center');
    const mount = usePhoneFrame ? createPhoneShell(card) : card;
    if (usePhoneFrame) {
      mount.style.width = `${targetWidth}px`;
      center.appendChild(mount);
    } else {
      center.appendChild(card);
    }
    document.body.appendChild(playStage);

    center.style.transition = 'none';
    center.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
    if (!usePhoneFrame) {
      card.style.transition = 'none';
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        center.style.transition = 'transform 0.55s cubic-bezier(0.34, 1.1, 0.64, 1)';
        center.style.transform = 'translate(0, 0)';
        if (usePhoneFrame) {
          mount.classList.add('is-framed');
        } else {
          card.style.transition = 'width 0.55s cubic-bezier(0.34, 1.1, 0.64, 1)';
          card.style.width = `${targetWidth}px`;
        }
      });
    });
  } else if (usePhoneFrame) {
    const phoneAspect = 1450 / 2936;
    const startHeight = first.height;
    const startWidth = startHeight * phoneAspect;
    const targetHeight = Math.min(window.innerHeight * 0.86, startHeight * scale * 1.08);
    const targetWidth = Math.min(window.innerWidth * 0.42, targetHeight * phoneAspect);
    const shellScale = startWidth / targetWidth;

    const shell = createPhoneShell(card);
    playStage = document.createElement('div');
    playStage.className = 'phone-stage';
    playStage.appendChild(shell);
    document.body.appendChild(playStage);

    shell.style.width = `${targetWidth}px`;
    playStage.style.transition = 'none';
    playStage.style.transform = `translate(-50%, -50%) translate(${deltaX}px, ${deltaY}px) scale(${shellScale})`;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        playStage.style.transition = 'transform 0.55s cubic-bezier(0.34, 1.1, 0.64, 1)';
        playStage.style.transform = 'translate(-50%, -50%) scale(1)';
        shell.classList.add('is-framed');
      });
    });
  } else {
    document.body.appendChild(card);
    card.style.position = 'fixed';
    card.style.left = '50%';
    card.style.top = '50%';
    card.style.zIndex = '200';
    card.style.transformOrigin = 'center center';
    animateToCenter(card, scale, deltaX, deltaY, rotation);
  }
}

playBackdrop.addEventListener('click', closePlayback);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePlayback();
});

renderCards();
