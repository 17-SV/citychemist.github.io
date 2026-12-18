/**
 * City Chemist Scheduled Update Pop-Up Controller
 * ------------------------------------------------------------
 * Displays time-windowed update pop-ups (evaluated in IST) configured in
 * `window.CC_UPDATES` via each item's `popup` object.
 *
 * Types:
 *  - "always" (1): Shows once per browser visit/session during the active
 *                  date window (does not repeat when switching pages), with a
 *                  "Do not show again" checkbox persisted in localStorage.
 *  - "once"   (2): Shows only once per user across the active date window
 *                  (persisted in localStorage), without the checkbox.
 *
 * Never appears on Updates pages (updates.html, update.html, /update/*).
 */
(function () {
  'use strict';

  const DELAY_MS = 2000;
  const MIN_NAV_DELAY_MS = 600;
  const ASSET_BASE = window.CC_ASSET_BASE || '';

  const UI = {
    en: {
      close: 'Close update popup',
      readMore: 'Read more',
      dontShowAgain: 'Do not show again'
    },
    hi: {
      close: 'अपडेट पॉप-अप बंद करें',
      readMore: 'और पढ़ें',
      dontShowAgain: 'दोबारा न दिखाएँ'
    }
  };

  function isUpdatesPage() {
    if (document.getElementById('updates-grid') || document.getElementById('update-article-container')) {
      return true;
    }
    const path = (window.location.pathname || '').toLowerCase();
    return /(?:^|\/)updates?(?:\.html)?(?:\/|$)/.test(path);
  }

  function getLang() {
    if (window.CC_I18N && typeof window.CC_I18N.getLang === 'function') {
      return window.CC_I18N.getLang() === 'hi' ? 'hi' : 'en';
    }
    return document.documentElement.lang === 'hi' ? 'hi' : 'en';
  }

  function pick(val, lang) {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      return val[lang] || val.en || '';
    }
    return val || '';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveAsset(path) {
    if (!path) return '';
    if (/^(https?:)?\/\//i.test(path) || path.startsWith('/')) return path;
    return ASSET_BASE + path;
  }

  function getUpdateHref(slug) {
    return `${ASSET_BASE}update/${slug}`;
  }

  function parseIstTimestamp(value, isEnd) {
    if (window.CC_UPDATES_UTIL && typeof window.CC_UPDATES_UTIL.parseIstTimestamp === 'function') {
      return window.CC_UPDATES_UTIL.parseIstTimestamp(value, isEnd);
    }
    if (value === undefined || value === null || value === '') {
      return isEnd ? Infinity : -Infinity;
    }
    const ms = Date.parse(String(value).trim());
    return Number.isNaN(ms) ? NaN : ms;
  }

  function getEffectiveCategory(item) {
    if (window.CC_UPDATES_UTIL && typeof window.CC_UPDATES_UTIL.getEffectiveCategory === 'function') {
      return window.CC_UPDATES_UTIL.getEffectiveCategory(item);
    }
    return (item && item.category) || 'general';
  }

  function normalizePopupType(rawType) {
    if (rawType === 2 || rawType === '2') return 'once';
    const val = String(rawType || 'always').trim().toLowerCase();
    if (val === 'once' || val === 'one-time' || val === 'onetime') return 'once';
    return 'always';
  }

  function getPopupId(item) {
    const p = item.popup || {};
    return String(p.id || `${item.slug}__${p.start || ''}__${p.end || ''}`);
  }

  function storageGet(storage, key) {
    try {
      return storage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function storageSet(storage, key, val) {
    try {
      storage.setItem(key, val);
    } catch (_) {
      /* ignore storage errors in restricted environments */
    }
  }

  function storageRemove(storage, key) {
    try {
      storage.removeItem(key);
    } catch (_) {
      /* ignore storage errors in restricted environments */
    }
  }

  function isWithinIstWindow(popup, nowMs) {
    const startMs = parseIstTimestamp(popup.start, false);
    const endMs = parseIstTimestamp(popup.end, true);
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) return false;
    return nowMs >= startMs && nowMs <= endMs;
  }

  function isPopupEligible(item, nowMs) {
    if (!item || !item.popup || item.popup.enabled === false) return false;
    if (!isWithinIstWindow(item.popup, nowMs)) return false;

    const id = getPopupId(item);
    const type = normalizePopupType(item.popup.type);

    if (type === 'once') {
      return storageGet(window.localStorage, `cc_popup_seen_${id}`) !== '1';
    }

    if (storageGet(window.localStorage, `cc_popup_dismissed_${id}`) === '1') {
      return false;
    }
    if (storageGet(window.sessionStorage, `cc_popup_session_${id}`) === '1') {
      return false;
    }
    return true;
  }

  function findActivePopupItem() {
    if (!Array.isArray(window.CC_UPDATES) || !window.CC_UPDATES.length) return null;
    const nowMs = Date.now();
    const sorted = [...window.CC_UPDATES].sort((a, b) => {
      const pa = a.popup && typeof a.popup.priority === 'number' ? a.popup.priority : 0;
      const pb = b.popup && typeof b.popup.priority === 'number' ? b.popup.priority : 0;
      if (pb !== pa) return pb - pa;
      const da = a.publishedAt ? Date.parse(a.publishedAt) : 0;
      const db = b.publishedAt ? Date.parse(b.publishedAt) : 0;
      return db - da;
    });
    return sorted.find(item => isPopupEligible(item, nowMs)) || null;
  }

  function renderPopupCover(item) {
    const lang = getLang();
    const popup = item.popup || {};
    if (item.coverType === 'showcase-2.0' && !popup.image) {
      return `
        <div class="cc-showcase">
          <div class="cc-showcase-fan">
            <div class="cc-showcase-card cc-showcase-card--1">
              <img src="${resolveAsset('images/updates/update.png')}" alt="Update Page" />
              <span class="cc-showcase-badge cc-showcase-badge--left">Update Page</span>
            </div>
            <div class="cc-showcase-card cc-showcase-card--2">
              <img src="${resolveAsset('images/updates/pop-up.png')}" alt="Pop-ups Page" />
              <span class="cc-showcase-badge cc-showcase-badge--left">Pop-Ups</span>
            </div>
            <div class="cc-showcase-card cc-showcase-card--3">
              <img src="${resolveAsset('images/updates/Dark.jpeg')}" alt="Dark Mode" />
              <span class="cc-showcase-badge cc-showcase-badge--right">Dark Mode</span>
            </div>
            <div class="cc-showcase-card cc-showcase-card--4">
              <img src="${resolveAsset('images/updates/hindi.png')}" alt="Hindi Mode" />
              <span class="cc-showcase-badge cc-showcase-badge--right">Hindi Mode</span>
            </div>
          </div>
        </div>
      `;
    }
    const imgSrc = resolveAsset(popup.image || item.image);
    const imgAlt = pick(popup.imageAlt || item.imageAlt, lang) || pick(popup.heading || item.title, lang);
    return `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(imgAlt)}" />`;
  }

  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
  }

  async function closeTopLayer(dialog) {
    if (!dialog || !dialog.open) return;
    if (dialog.hasAttribute('data-closing')) return;

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = typeof dialog.getAnimations === 'function'
        ? dialog.getAnimations({ subtree: true })
        : [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map(a => a.finished)),
          new Promise(resolve => setTimeout(resolve, 900))
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }

    if (dialog.open) {
      dialog.close();
    }
  }

  function buildPopupContent(dialog, item) {
    const lang = getLang();
    const t = UI[lang];
    const popup = item.popup || {};
    const type = normalizePopupType(popup.type);
    const id = getPopupId(item);

    const heading = pick(popup.heading || item.title, lang);
    const subheading = pick(popup.subheading || item.summary, lang);
    const effectiveCat = getEffectiveCategory(item);
    const isHighlight = effectiveCat === 'pinned' || effectiveCat === 'featured';
    const isReverted = effectiveCat !== item.category;
    const badgeLabel = isReverted ? '' : pick(item.badgeLabel, lang);
    const kicker = pick(item.kicker, lang) || badgeLabel;
    const iconCls = effectiveCat === 'featured'
      ? 'fa-solid fa-sparkles gradient-icon'
      : (isReverted
        ? (effectiveCat === 'timings' ? 'fa-solid fa-clock' : 'fa-solid fa-bell')
        : (item.badgeIcon || 'fa-solid fa-bell'));
    const ctaText = pick(popup.ctaLabel, lang) || t.readMore;
    const href = getUpdateHref(item.slug);

    const wasChecked = dialog.querySelector('.cc-popup-checkbox')?.checked ||
      storageGet(window.localStorage, `cc_popup_dismissed_${id}`) === '1';

    dialog.innerHTML = `
      <div class="cc-popup-card">
        <div class="cc-popup-media">
          ${renderPopupCover(item)}
          <button type="button" class="cc-popup-close" aria-label="${escapeHtml(t.close)}">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
        <div class="cc-popup-body">
          ${isHighlight && badgeLabel ? `
            <span class="cc-popup-badge cc-popup-badge--${escapeHtml(effectiveCat)}">
              <i class="${escapeHtml(iconCls)}" aria-hidden="true"></i>
              <span>${escapeHtml(badgeLabel)}</span>
            </span>
          ` : (kicker ? `<span class="cc-popup-kicker">${escapeHtml(kicker)}</span>` : '')}
          <h1 id="cc-update-popup-title" class="cc-popup-title">${escapeHtml(heading)}</h1>
          ${subheading ? `<p class="cc-popup-subtitle">${escapeHtml(subheading)}</p>` : ''}
          <a href="${escapeHtml(href)}" class="cc-popup-cta">
            <span>${escapeHtml(ctaText)}</span>
            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </a>
        </div>
        ${type === 'always' ? `
          <div class="cc-popup-footer">
            <label class="cc-popup-dontshow">
              <input type="checkbox" class="cc-popup-checkbox"${wasChecked ? ' checked' : ''} />
              <span class="cc-popup-checkbox-box" aria-hidden="true">
                <i class="fa-solid fa-check"></i>
              </span>
              <span class="cc-popup-checkbox-text">${escapeHtml(t.dontShowAgain)}</span>
            </label>
          </div>
        ` : ''}
      </div>
    `;

    const closeBtn = dialog.querySelector('.cc-popup-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        closeTopLayer(dialog);
      });
    }

    const checkbox = dialog.querySelector('.cc-popup-checkbox');
    if (checkbox) {
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          storageSet(window.localStorage, `cc_popup_dismissed_${id}`, '1');
        } else {
          storageRemove(window.localStorage, `cc_popup_dismissed_${id}`);
        }
      });
    }
  }

  function preloadPopupImages(dialog, timeoutMs) {
    const imgs = Array.from(dialog.querySelectorAll('img'));
    if (!imgs.length) return Promise.resolve();

    const loaders = imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });
    });

    return Promise.race([
      Promise.all(loaders),
      new Promise((resolve) => setTimeout(resolve, timeoutMs))
    ]);
  }

  async function showUpdatePopup(item) {
    if (!item || document.querySelector('.cc-update-popup')) return;

    const id = getPopupId(item);
    const type = normalizePopupType(item.popup.type);

    // Record view immediately when displayed so switching pages won't repeat it
    storageSet(window.sessionStorage, `cc_popup_session_${id}`, '1');
    if (type === 'once') {
      storageSet(window.localStorage, `cc_popup_seen_${id}`, '1');
    }

    const dialog = document.createElement('dialog');
    dialog.className = 'cc-update-popup';
    dialog.setAttribute('aria-labelledby', 'cc-update-popup-title');
    dialog.setAttribute('closedby', 'any');

    buildPopupContent(dialog, item);

    // Route Esc and closedby="any" light dismiss through animated close helper
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeTopLayer(dialog);
    });

    // Fallback light dismiss for browsers without <dialog closedby="any"> (e.g. Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) {
          closeTopLayer(dialog);
        }
        pressedOutside = false;
      });
    }

    const onLangChange = () => {
      if (dialog.isConnected) {
        buildPopupContent(dialog, item);
      }
    };
    document.addEventListener('cc:langchange', onLangChange);

    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      document.removeEventListener('cc:langchange', onLangChange);
      setTimeout(() => {
        if (!dialog.open && dialog.isConnected) {
          dialog.remove();
        }
      }, 650);
    });

    document.body.appendChild(dialog);
    await preloadPopupImages(dialog, 2500);
    if (!dialog.isConnected) return;

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function init() {
    if (isUpdatesPage()) return;

    const candidate = findActivePopupItem();
    if (!candidate) return;

    const visitKey = 'cc_eligible_visit_start';
    let visitStart = Number(storageGet(window.sessionStorage, visitKey));
    if (!visitStart || Number.isNaN(visitStart)) {
      visitStart = Date.now();
      storageSet(window.sessionStorage, visitKey, String(visitStart));
    }

    const elapsed = Math.max(0, Date.now() - visitStart);
    const delay = Math.min(DELAY_MS, Math.max(MIN_NAV_DELAY_MS, DELAY_MS - elapsed));

    setTimeout(() => {
      if (isUpdatesPage()) return;
      const activeItem = findActivePopupItem();
      if (activeItem) {
        showUpdatePopup(activeItem);
      }
    }, delay);
  }

  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init, { once: true });
  }
})();
