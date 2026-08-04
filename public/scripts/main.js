// ── 滚动进度条 ──
const progressBar = document.querySelector('.scroll-progress__bar');

function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${progress}%`;
}

// ── 导航高亮（Intersection Observer）──
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');

const observerOptions = {
  root: null,
  rootMargin: '-40% 0px -40% 0px',
  threshold: 0,
};

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const id = entry.target.dataset.section;
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.dataset.section === id);
      });
    }
  });
}, observerOptions);

sections.forEach((section) => sectionObserver.observe(section));

// ── 滚动渐入动画 ──
const revealElements = document.querySelectorAll(
  '.work-module, .timeline__item, .skill-group, .contact-link'
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealElements.forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = `${(i % 4) * 0.08}s`;
  revealObserver.observe(el);
});

// ── 平滑锚点滚动 ──
document.querySelectorAll('.site-header a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ── 顶部导航栏滚动状态 ──
const siteHeader = document.querySelector('.site-header');

function updateHeader() {
  siteHeader.classList.toggle('is-scrolled', window.scrollY > 10);
}

// ── 事件监听 ──
window.addEventListener('scroll', () => {
  updateProgress();
  updateHeader();
}, { passive: true });

updateProgress();
updateHeader();

window.addEventListener('resize', () => {
  if (document.body.classList.contains('is-past-playing')) {
    updatePastWorkLine();
  }
}, { passive: true });

// ── Past Work 标注弹窗 ──
const PAST_WORK_BVID = 'BV14j411a7a4';
const pastWorkModule = document.getElementById('pastWorkModule');
const pastWorkOverlay = document.getElementById('pastWorkOverlay');
const pastWorkScrim = document.getElementById('pastWorkScrim');
const pastWorkClose = document.getElementById('pastWorkClose');
const pastWorkPopup = document.getElementById('pastWorkPopup');
const pastWorkPlayer = document.getElementById('pastWorkPlayer');
const pastWorkLine = document.getElementById('pastWorkLine');

function updatePastWorkLine() {
  if (!pastWorkModule || !pastWorkPopup || !pastWorkLine) return;

  const moduleRect = pastWorkModule.getBoundingClientRect();
  const popupRect = pastWorkPopup.getBoundingClientRect();

  const startX = moduleRect.right - 18;
  const startY = moduleRect.bottom - 18;
  const endX = popupRect.left;
  const endY = popupRect.top + Math.min(28, popupRect.height * 0.35);
  const midX = startX + (endX - startX) * 0.45;

  pastWorkLine.setAttribute('viewBox', `0 0 ${window.innerWidth} ${window.innerHeight}`);
  pastWorkLine.innerHTML = `
    <path d="M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}" />
  `;
}

function openPastWorkPopup() {
  if (!pastWorkOverlay || !pastWorkPlayer) return;

  pastWorkOverlay.hidden = false;
  document.body.classList.add('is-past-playing');

  pastWorkPlayer.innerHTML = `
    <iframe
      src="https://player.bilibili.com/player.html?bvid=${PAST_WORK_BVID}&high_quality=1&danmaku=0&autoplay=1"
      allowfullscreen
      allow="autoplay; fullscreen"
      scrolling="no"
    ></iframe>
  `;

  requestAnimationFrame(() => {
    requestAnimationFrame(updatePastWorkLine);
  });
}

function closePastWorkPopup() {
  if (!pastWorkOverlay || !pastWorkPlayer) return;

  document.body.classList.remove('is-past-playing');
  pastWorkPlayer.innerHTML = '';
  pastWorkLine.innerHTML = '';
  pastWorkOverlay.hidden = true;
}

if (pastWorkModule) {
  pastWorkModule.addEventListener('click', openPastWorkPopup);
  pastWorkModule.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPastWorkPopup();
    }
  });
}

pastWorkScrim?.addEventListener('click', closePastWorkPopup);
pastWorkClose?.addEventListener('click', closePastWorkPopup);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('is-past-playing')) {
    closePastWorkPopup();
  }
});

window.addEventListener('scroll', () => {
  if (document.body.classList.contains('is-past-playing')) {
    updatePastWorkLine();
  }
}, { passive: true });

// ── 联系方式复制 ──
document.querySelectorAll('.contact-link--copy').forEach((el) => {
  const hint = el.querySelector('.contact-link__hint');

  el.addEventListener('click', async () => {
    const value = el.dataset.copy;
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const input = document.createElement('textarea');
      input.value = value;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }

    el.classList.add('is-copied');
    if (hint) hint.textContent = '已复制';

    window.clearTimeout(el._copyTimer);
    el._copyTimer = window.setTimeout(() => {
      el.classList.remove('is-copied');
      if (hint) hint.textContent = '复制';
    }, 1600);
  });
});

// ── Hero：点击图像缩小 + 下方打字机文案 ──
(function initHeroBio() {
  const hero = document.querySelector('.hero');
  const shot = document.getElementById('heroShot');
  const bio = document.getElementById('heroBio');
  if (!hero || !shot || !bio) return;

  // （0.5s）/ (0.2s) 只表示停顿，不会出现在最终文案里
  const lineTemplates = [
    '你好，我是成沂珊 😁😄（0.5s）视频设计师✌️(0.2s)每天除了做视频，',
    '还会想一点创意 💡（0.2s）写一点脚本 💻（0.2s）摸一点鱼 🤫 （0.2s）也是尊贵的狸花猫车主 🐱（0.5s）',
    '最幸福的生活就是：在家跟咪睡大觉 😴🐱（0.2s）边吃零食边追剧 🎬（0.2s）跟朋友一起吃饭八卦 👄👂（0.5s）',
  ];

  const PAUSE_RE = /[（(]\s*(\d+(?:\.\d+)?)\s*s\s*[）)]/gi;
  const CHAR_MS = 70;
  const allLineEls = bio.querySelectorAll('[data-type-line]');
  const textLineEls = [...allLineEls].filter((el) => el.dataset.typeKind !== 'image');
  const bioGuideImg = bio.querySelector('.hero__bio-guide');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let opened = false;

  function graphemes(text) {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      return Array.from(
        new Intl.Segmenter('zh', { granularity: 'grapheme' }).segment(text),
        (s) => s.segment
      );
    }
    return Array.from(text);
  }

  function visibleText(template) {
    return template.replace(PAUSE_RE, '');
  }

  function parseTokens(template) {
    const tokens = [];
    let lastIndex = 0;
    const re = new RegExp(PAUSE_RE.source, 'gi');
    let match;

    while ((match = re.exec(template)) !== null) {
      const before = template.slice(lastIndex, match.index);
      graphemes(before).forEach((g) => {
        tokens.push({ type: 'char', value: g });
      });
      tokens.push({ type: 'pause', ms: parseFloat(match[1], 10) * 1000 });
      lastIndex = match.index + match[0].length;
    }

    graphemes(template.slice(lastIndex)).forEach((g) => {
      tokens.push({ type: 'char', value: g });
    });

    return tokens;
  }

  function hideBioGuide() {
    if (!bioGuideImg) return;
    bioGuideImg.hidden = true;
    bioGuideImg.classList.remove('is-visible');
  }

  function showBioGuide() {
    if (!bioGuideImg) return;
    bioGuideImg.hidden = false;
    // 下一帧再加 class，保证 fade-in 生效
    requestAnimationFrame(() => {
      bioGuideImg.classList.add('is-visible');
    });
  }

  function clearLines() {
    textLineEls.forEach((el) => {
      el.textContent = '';
    });
    hideBioGuide();
  }

  function showFull() {
    lineTemplates.forEach((template, i) => {
      if (textLineEls[i]) textLineEls[i].textContent = visibleText(template);
    });
    showBioGuide();
  }

  function typeLines() {
    clearLines();
    const lineTokens = lineTemplates.map(parseTokens);
    let lineIndex = 0;
    let tokenIndex = 0;
    let typed = '';

    const cursor = document.createElement('span');
    cursor.className = 'hero__bio-cursor';
    cursor.setAttribute('aria-hidden', 'true');

    function placeCursor(target) {
      cursor.remove();
      if (target) target.appendChild(cursor);
    }

    function renderLine(el, text) {
      if (!el.firstChild || el.firstChild.nodeType !== Node.TEXT_NODE) {
        el.textContent = '';
        el.appendChild(document.createTextNode(''));
      }
      el.firstChild.nodeValue = text;
      placeCursor(el);
    }

    function tick() {
      if (lineIndex >= lineTokens.length) {
        cursor.remove();
        // 与原先开始打「排名不分先后」同一时机：正文结束后立刻出现
        showBioGuide();
        return;
      }

      const tokens = lineTokens[lineIndex];
      const el = textLineEls[lineIndex];
      if (!el) return;

      if (tokenIndex >= tokens.length) {
        placeCursor(null);
        lineIndex += 1;
        tokenIndex = 0;
        typed = '';
        window.setTimeout(tick, CHAR_MS * 2);
        return;
      }

      const token = tokens[tokenIndex];
      tokenIndex += 1;

      if (token.type === 'pause') {
        placeCursor(el);
        window.setTimeout(tick, token.ms);
        return;
      }

      typed += token.value;
      renderLine(el, typed);
      window.setTimeout(tick, CHAR_MS);
    }

    tick();
  }

  shot.addEventListener('click', () => {
    if (opened) return;
    opened = true;

    hero.classList.add('is-open');
    shot.setAttribute('aria-expanded', 'true');
    shot.setAttribute('aria-label', '自我介绍');
    bio.hidden = false;

    if (reduceMotion) {
      showFull();
      return;
    }

    typeLines();
  });
})();
