const playBackdrop = document.getElementById('playBackdrop');
const bottomFade = document.getElementById('bottomFade');
const decksRoot = document.getElementById('decksRoot');
const BOTTOM_FADE_SCROLL = 220;

const PLAY_SCALE = 3;
const STACK_TILT = 16.5;
const POP_DURATION = 960;
const HOLD_MS = 320;
const SPREAD_DURATION = 780;
const EASE_POP = 'cubic-bezier(0.18, 1.15, 0.32, 1)';
const EASE_SPREAD = 'cubic-bezier(0.2, 0.9, 0.28, 1)';
const EASE_HOVER = 'cubic-bezier(0.34, 1.2, 0.64, 1)';
const SECOND_DECK_DELAY = 420;

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let playingCard = null;
let cardPlaceholder = null;
let activeDeck = null;
const decks = [];

function isCompact() {
  return window.innerWidth <= 768;
}

class CardDeck {
  constructor(config, { startDelay = 0 } = {}) {
    this.config = config;
    this.startDelay = startDelay;
    this.cards = [];
    this.focusIndex = -1;
    this.isUnfolded = false;
    this.section = null;
    this.cardFan = null;
  }

  getCardWidth() {
    const sample = this.cards[0];
    return sample ? sample.offsetWidth : 160;
  }

  getPopStartY() {
    const fanRect = this.cardFan.getBoundingClientRect();
    const fanCenterY = fanRect.top + fanRect.height / 2;
    const viewportBottom = window.innerHeight - 24;
    return Math.max(220, viewportBottom - fanCenterY);
  }

  getPose(index, total, { stacked = false, hovered = false, popping = false } = {}) {
    const mid = (total - 1) / 2;
    const offset = index - mid;
    const width = this.getCardWidth();

    if (popping) {
      return {
        x: 0,
        y: this.getPopStartY(),
        rotate: STACK_TILT,
        scale: 0.86,
        z: index + 1,
      };
    }

    if (stacked) {
      return {
        x: index * 0.35,
        y: -index * 0.45,
        rotate: STACK_TILT,
        scale: 1,
        z: index + 1,
      };
    }

    if (isCompact()) {
      const step = Math.min(46, Math.max(30, width * 0.34));
      return {
        x: offset * step,
        y: Math.abs(offset) * 2 + (hovered ? -12 : 0),
        rotate: offset * 2.4,
        scale: hovered ? 1.07 : 1,
        z: hovered ? 40 : 10 + index,
      };
    }

    const step = width * 0.52;
    const rotateStep = 5.2;
    return {
      x: offset * step,
      y: Math.pow(Math.abs(offset), 1.25) * 7 + (hovered ? -20 : 0),
      rotate: offset * rotateStep,
      scale: hovered ? 1.09 : 1,
      z: hovered ? 40 : 10 + index,
    };
  }

  applyPose(card, pose, { animate = true, delay = 0, duration = 420, ease = EASE_SPREAD } = {}) {
    const transform = `
      translate(-50%, -50%)
      translate(${pose.x}px, ${pose.y}px)
      rotate(${pose.rotate}deg)
      scale(${pose.scale})
    `;

    card.style.zIndex = String(pose.z);
    card.style.transition = animate
      ? `transform ${duration}ms ${ease} ${delay}ms, box-shadow 280ms ${EASE_HOVER}`
      : 'none';
    card.style.transform = transform;
  }

  layoutFan({ hoveredIndex = null, animate = true } = {}) {
    if (playingCard) return;

    this.cards.forEach((card, index) => {
      const hovered = hoveredIndex === index;
      const pose = this.getPose(index, this.cards.length, {
        stacked: !this.isUnfolded,
        hovered: this.isUnfolded && hovered,
      });
      this.applyPose(card, pose, {
        animate,
        duration: hovered ? 340 : 480,
        ease: EASE_HOVER,
      });
      card.classList.toggle('video-card--hovered', hovered);
      card.setAttribute('aria-selected', String(hovered));
    });
  }

  setHover(index) {
    if (playingCard || !this.isUnfolded) return;
    this.focusIndex = Math.max(0, Math.min(this.cards.length - 1, index));
    this.layoutFan({ hoveredIndex: this.focusIndex });
  }

  clearHover() {
    if (playingCard || !this.isUnfolded) return;
    this.focusIndex = -1;
    this.layoutFan({ hoveredIndex: null });
  }

  spreadCards() {
    this.isUnfolded = true;
    this.cardFan.classList.add('is-unfolding');

    this.cards.forEach((card, index) => {
      const pose = this.getPose(index, this.cards.length, { stacked: false });
      const fromRight = this.cards.length - 1 - index;
      const delay = fromRight * 18;
      this.applyPose(card, pose, {
        animate: true,
        delay,
        duration: SPREAD_DURATION,
        ease: EASE_SPREAD,
      });
    });

    const totalTime = SPREAD_DURATION + 18 * (this.cards.length - 1) + 40;
    window.setTimeout(() => {
      this.cardFan.classList.remove('is-unfolding');
      this.cardFan.classList.add('is-unfolded');
    }, totalTime);
  }

  unfoldFan() {
    if (prefersReducedMotion) {
      this.isUnfolded = true;
      this.layoutFan({ hoveredIndex: null, animate: false });
      this.cardFan.classList.add('is-unfolded');
      return;
    }

    this.isUnfolded = false;

    this.cards.forEach((card, index) => {
      const pose = this.getPose(index, this.cards.length, { popping: true });
      this.applyPose(card, pose, { animate: false });
    });

    void this.cardFan.offsetWidth;

    const start = () => {
      requestAnimationFrame(() => {
        this.cards.forEach((card, index) => {
          const pose = this.getPose(index, this.cards.length, { stacked: true });
          this.applyPose(card, pose, {
            animate: true,
            duration: POP_DURATION,
            ease: EASE_POP,
          });
        });

        window.setTimeout(() => {
          this.spreadCards();
        }, POP_DURATION + HOLD_MS);
      });
    };

    if (this.startDelay > 0) {
      window.setTimeout(start, this.startDelay);
    } else {
      start();
    }
  }

  mount(parent) {
    this.section = document.createElement('section');
    this.section.className = 'deck-section';
    this.section.dataset.deck = this.config.id;
    const labelHtml = this.config.label
      ? `<h2 class="deck-section__label">${this.config.label}</h2>`
      : '';
    this.section.innerHTML = `
      ${labelHtml}
      <div class="card-fan card-fan--deck" role="listbox" aria-label="${this.config.ariaLabel}" tabindex="0"></div>
    `;
    parent.appendChild(this.section);
    this.cardFan = this.section.querySelector('.card-fan');

    this.cardFan.innerHTML = this.config.videos.map((video, index) => `
      <article
        class="video-card"
        data-index="${index}"
        data-bvid="${video.bvid}"
        data-title="${video.title}"
        data-tag="${this.config.tag}"
        data-deck="${this.config.id}"
        role="option"
        tabindex="0"
        aria-label="${video.title}"
        aria-selected="false"
      >
        <div class="video-card__media">
          <img
            src="${video.cover}"
            alt="${video.title}"
            class="video-card__thumb"
            width="819"
            height="1024"
            loading="eager"
          />
          <div class="video-card__player" hidden></div>
        </div>
      </article>
    `).join('');

    this.cards = [...this.cardFan.querySelectorAll('.video-card')];

    this.cards.forEach((card) => {
      card.addEventListener('mouseenter', () => {
        if (!this.isUnfolded || this.cardFan.classList.contains('is-unfolding')) return;
        this.setHover(Number(card.dataset.index));
      });
      card.addEventListener('focus', () => {
        if (!this.isUnfolded || this.cardFan.classList.contains('is-unfolding')) return;
        this.setHover(Number(card.dataset.index));
      });
      card.addEventListener('click', () => {
        if (!this.isUnfolded || this.cardFan.classList.contains('is-unfolding')) return;
        playCard(card, this);
      });
      card.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        if (!this.isUnfolded || this.cardFan.classList.contains('is-unfolding')) return;
        playCard(card, this);
      });
    });

    this.cardFan.addEventListener('mouseleave', () => {
      if (!this.isUnfolded || this.cardFan.classList.contains('is-unfolding')) return;
      this.clearHover();
    });

    this.cardFan.addEventListener('keydown', (event) => {
      if (!this.isUnfolded || playingCard) return;

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        this.setHover(Math.max(0, (this.focusIndex < 0 ? 0 : this.focusIndex) - 1));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        this.setHover(Math.min(this.cards.length - 1, (this.focusIndex < 0 ? -1 : this.focusIndex) + 1));
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (this.focusIndex >= 0) playCard(this.cards[this.focusIndex], this);
      }
    });

    this.unfoldFan();
  }

  relayoutAfterPlay(index) {
    this.layoutFan({ hoveredIndex: index });
  }
}

function getPlayScale(cardWidth) {
  const aspect = 819 / 1024;
  const cardHeight = cardWidth / aspect;
  const maxScaleW = (window.innerWidth * 0.92) / cardWidth;
  const maxScaleH = (window.innerHeight * 0.88) / cardHeight;
  return Math.min(PLAY_SCALE, maxScaleW, maxScaleH) * 0.8;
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

function restoreCardToFan(card) {
  if (cardPlaceholder && cardPlaceholder.parentNode) {
    cardPlaceholder.parentNode.insertBefore(card, cardPlaceholder);
    cardPlaceholder.remove();
    cardPlaceholder = null;
  }
}

function resetCardStyles(card, deck) {
  card.style.cssText = '';
  card.classList.remove('video-card--playing');
  restoreCardToFan(card);
  deck.relayoutAfterPlay(Number(card.dataset.index));
}

function stopCard(card) {
  const deck = decks.find((d) => d.config.id === card.dataset.deck) || activeDeck;
  const player = card.querySelector('.video-card__player');
  const thumb = card.querySelector('.video-card__thumb');

  player.innerHTML = '';
  player.hidden = true;
  thumb.hidden = false;
  resetCardStyles(card, deck);
}

function closePlayback() {
  if (!playingCard) return;

  const index = Number(playingCard.dataset.index);
  const deck = activeDeck;
  stopCard(playingCard);
  playingCard = null;
  document.body.classList.remove('is-playing');
  updateBottomFade();
  if (deck) deck.setHover(index);
  activeDeck = null;
}

function playCard(card, deck) {
  if (playingCard === card) return;

  if (playingCard) {
    stopCard(playingCard);
  }

  activeDeck = deck;
  deck.setHover(Number(card.dataset.index));
  loadPlayer(card);

  const first = card.getBoundingClientRect();
  const scale = getPlayScale(first.width);

  const deltaX = first.left + first.width / 2 - window.innerWidth / 2;
  const deltaY = first.top + first.height / 2 - window.innerHeight / 2;

  card.classList.add('video-card--playing');
  document.body.classList.add('is-playing');
  playingCard = card;

  cardPlaceholder = document.createComment('card-placeholder');
  card.parentNode.insertBefore(cardPlaceholder, card);
  document.body.appendChild(card);

  card.style.position = 'fixed';
  card.style.left = '50%';
  card.style.top = '50%';
  card.style.width = `${first.width}px`;
  card.style.margin = '0';
  card.style.zIndex = '200';
  card.style.transformOrigin = 'center center';
  card.style.transition = 'none';
  card.style.opacity = '1';
  card.style.transform = `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px)) scale(1)`;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      card.style.transition = 'transform 0.55s cubic-bezier(0.34, 1.1, 0.64, 1)';
      card.style.transform = `translate(-50%, -50%) rotate(0deg) scale(${scale})`;
    });
  });
}

function initDecks() {
  decksRoot.innerHTML = '';
  GOOGLE_ADS_DECKS.forEach((config, index) => {
    const deck = new CardDeck(config, {
      startDelay: index === 0 ? 0 : SECOND_DECK_DELAY,
    });
    deck.mount(decksRoot);
    decks.push(deck);
  });

  window.addEventListener('resize', () => {
    if (playingCard) return;
    decks.forEach((deck) => {
      if (!deck.isUnfolded) return;
      const hovered = deck.cards.find((card) => card.classList.contains('video-card--hovered'));
      deck.layoutFan({
        hoveredIndex: hovered ? Number(hovered.dataset.index) : null,
        animate: false,
      });
    });
  });
}

function updateBottomFade() {
  if (!bottomFade || document.body.classList.contains('is-playing')) return;
  const progress = Math.min(1, Math.max(0, window.scrollY / BOTTOM_FADE_SCROLL));
  bottomFade.style.opacity = String(1 - progress);
}

playBackdrop.addEventListener('click', closePlayback);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePlayback();
});

window.addEventListener('scroll', updateBottomFade, { passive: true });
updateBottomFade();

initDecks();
