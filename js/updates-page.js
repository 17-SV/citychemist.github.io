(function () {
  const ASSET_BASE = window.CC_ASSET_BASE || '';

  const UI = {
    en: {
      all: 'All',
      pinned: 'Pinned Update',
      featured: 'Featured Update',
      timings: 'Timings Update',
      general: 'General Update',
      readUpdate: 'Read the update',
      backToUpdates: 'Back to Updates',
      updatesCrumb: 'UPDATES',
      publisher: 'City Chemist',
      highlightsTitle: 'TLDR;',
      storeHelpTitle: 'Need medicines or store assistance?',
      storeHelpText: 'Visit us at C-16 & C-17, Nehru Colony Rd, Dehradun.',
      callNow: 'Call Now',
      whatsapp: 'WhatsApp',
      directions: 'Directions',
      moreUpdates: 'More Updates',
      notFoundTitle: 'Update Not Found',
      notFoundText: 'The update you are looking for could not be found or may have been moved.',
      emptyFilter: 'No updates in this category yet.'
    },
    hi: {
      all: 'सभी',
      pinned: 'पिन किया गया अपडेट',
      featured: 'मुख्य अपडेट',
      timings: 'समय अपडेट',
      general: 'सामान्य अपडेट',
      readUpdate: 'पूरी जानकारी पढ़ें',
      backToUpdates: 'सभी अपडेट पर वापस जाएँ',
      updatesCrumb: 'अपडेट',
      publisher: 'सिटी केमिस्ट',
      highlightsTitle: 'संक्षेप में (TLDR;)',
      storeHelpTitle: 'दवाइयों या स्टोर सहायता की आवश्यकता है?',
      storeHelpText: 'C-16 और C-17, नेहरू कॉलोनी रोड, देहरादून पर पधारें।',
      callNow: 'कॉल करें',
      whatsapp: 'व्हाट्सएप',
      directions: 'दिशा-निर्देश',
      moreUpdates: 'अन्य अपडेट',
      notFoundTitle: 'अपडेट नहीं मिला',
      notFoundText: 'आप जिस अपडेट को खोज रहे हैं वह उपलब्ध नहीं है या हटा दिया गया है।',
      emptyFilter: 'इस श्रेणी में अभी कोई अपडेट नहीं है।'
    }
  };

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

  function resolveAsset(path) {
    if (!path) return '';
    if (/^(https?:)?\/\//i.test(path) || path.startsWith('/')) return path;
    return ASSET_BASE + path;
  }

  function getUpdateHref(slug) {
    return `${ASSET_BASE}update/${slug}`;
  }

  function getUpdatesListHref() {
    return `${ASSET_BASE}updates`;
  }

  function getEffectiveCategory(item) {
    if (window.CC_UPDATES_UTIL && typeof window.CC_UPDATES_UTIL.getEffectiveCategory === 'function') {
      return window.CC_UPDATES_UTIL.getEffectiveCategory(item);
    }
    return (item && item.category) || 'general';
  }

  function getCategoryPriority(cat) {
    if (window.CC_UPDATES_UTIL && typeof window.CC_UPDATES_UTIL.getCategoryPriority === 'function') {
      return window.CC_UPDATES_UTIL.getCategoryPriority(cat);
    }
    if (cat === 'pinned') return 2;
    if (cat === 'featured') return 1;
    return 0;
  }

  function getCardPresentation(item, lang, t) {
    const effectiveCat = getEffectiveCategory(item);
    const isHighlight = effectiveCat === 'pinned' || effectiveCat === 'featured';
    const isReverted = effectiveCat !== item.category;
    const badgeLabel = isReverted
      ? (t[effectiveCat] || t.general)
      : (pick(item.badgeLabel, lang) || t[effectiveCat] || t.general);
    const iconCls = effectiveCat === 'featured'
      ? 'fa-solid fa-sparkles gradient-icon'
      : (isReverted
        ? (effectiveCat === 'timings' ? 'fa-solid fa-clock' : 'fa-solid fa-newspaper')
        : (item.badgeIcon || (effectiveCat === 'pinned' ? 'fa-solid fa-thumbtack' : 'fa-solid fa-newspaper')));
    return { effectiveCat, isHighlight, badgeLabel, iconCls };
  }

  function getSortedUpdates() {
    if (!Array.isArray(window.CC_UPDATES)) return [];
    return [...window.CC_UPDATES].sort((a, b) => {
      const pa = getCategoryPriority(getEffectiveCategory(a));
      const pb = getCategoryPriority(getEffectiveCategory(b));
      if (pb !== pa) return pb - pa;
      const da = a.publishedAt ? Date.parse(a.publishedAt) : 0;
      const db = b.publishedAt ? Date.parse(b.publishedAt) : 0;
      return db - da;
    });
  }

  function renderBodyBlocks(blocks) {
    if (!Array.isArray(blocks)) return '';
    return blocks.map(raw => {
      const html = String(raw).replace(/\{ASSET\}/g, ASSET_BASE);
      const trimmed = html.trim();
      if (/^<(h2|h3|figure|div|ul|ol|table|blockquote)\b/i.test(trimmed)) {
        return trimmed;
      }
      return `<p>${trimmed}</p>`;
    }).join('');
  }

  function renderCoverMedia(item) {
    if (item.coverType === 'showcase-2.0') {
      return `
        <div class="cc-showcase">
          <div class="cc-showcase-fan">
            <div class="cc-showcase-card cc-showcase-card--1">
              <img src="${resolveAsset('images/updates/update.png')}" alt="Update Page" loading="lazy" />
              <span class="cc-showcase-badge cc-showcase-badge--left">Update Page</span>
            </div>
            <div class="cc-showcase-card cc-showcase-card--2">
              <img src="${resolveAsset('images/updates/pop-up.png')}" alt="Photos Page" loading="lazy" />
              <span class="cc-showcase-badge cc-showcase-badge--left">Pop-Ups</span>
            </div>
            <div class="cc-showcase-card cc-showcase-card--3">
              <img src="${resolveAsset('images/updates/Dark.jpeg')}" alt="Dark Mode" loading="lazy" />
              <span class="cc-showcase-badge cc-showcase-badge--right">Dark Mode</span>
            </div>
            <div class="cc-showcase-card cc-showcase-card--4">
              <img src="${resolveAsset('images/updates/hindi.png')}" alt="Hindi Mode" loading="lazy" />
              <span class="cc-showcase-badge cc-showcase-badge--right">Hindi Mode</span>
            </div>
          </div>
        </div>
      `;
    }
    const lang = getLang();
    const imgAlt = pick(item.imageAlt, lang) || pick(item.title, lang);
    return `<img src="${resolveAsset(item.image)}" alt="${imgAlt}" loading="lazy" />`;
  }

  function renderUpdatesListing() {
    const grid = document.getElementById('updates-grid');
    if (!grid || !Array.isArray(window.CC_UPDATES)) return;

    const lang = getLang();
    const t = UI[lang];
    const items = getSortedUpdates();

    grid.innerHTML = items.map(item => {
      const title = pick(item.title, lang);
      const summary = pick(item.summary, lang);
      const { effectiveCat, isHighlight, badgeLabel, iconCls } = getCardPresentation(item, lang, t);
      const kickerLabel = pick(item.kicker, lang) || badgeLabel;
      const date = pick(item.date, lang);
      const readTime = pick(item.readTime, lang);

      return `
        <a class="update-card update-card--${effectiveCat}" href="${getUpdateHref(item.slug)}">
          ${isHighlight ? `
            <span class="update-card-tag update-card-tag--${effectiveCat}">
              <i class="${iconCls}"></i>
              <span>${badgeLabel}</span>
            </span>
          ` : ''}
          <div class="update-card-media">
            ${renderCoverMedia(item)}
          </div>
          <div class="update-card-body">
            <span class="update-card-kicker">${kickerLabel}</span>
            <h3 class="update-card-title">${title}</h3>
            <p class="update-card-summary">${summary}</p>
            <p class="update-card-meta">${date} &middot; ${readTime}</p>
            <span class="update-card-cta">
              <span>${t.readUpdate}</span>
              <i class="fa-solid fa-arrow-right"></i>
            </span>
          </div>
        </a>
      `;
    }).join('');
  }

  function renderUpdateDetail() {
    const container = document.getElementById('update-article-container');
    if (!container || !Array.isArray(window.CC_UPDATES)) return;

    const lang = getLang();
    const t = UI[lang];
    const params = new URLSearchParams(window.location.search);
    const slug = window.UPDATE_SLUG || params.get('id') || params.get('slug') || '';
    const item = window.CC_UPDATES.find(u => u.slug === slug);

    if (!item) {
      container.innerHTML = `
        <div class="update-article-notfound">
          <a href="${getUpdatesListHref()}" class="update-back-link">
            <i class="fa-solid fa-arrow-left"></i>
            <span>${t.backToUpdates}</span>
          </a>
          <h1 class="update-article-title">${t.notFoundTitle}</h1>
          <p class="update-article-lead">${t.notFoundText}</p>
        </div>
      `;
      return;
    }

    const title = pick(item.title, lang);
    const summary = pick(item.summary, lang);
    const { badgeLabel } = getCardPresentation(item, lang, t);
    const crumbLabel = pick(item.kicker, lang) || badgeLabel;
    const date = pick(item.date, lang);
    const readTime = pick(item.readTime, lang);
    const imgAlt = pick(item.imageAlt, lang) || title;
    const highlights = pick(item.highlights, lang);
    const paragraphs = pick(item.body, lang);

    document.title = `${title} – City Chemist`;

    const related = getSortedUpdates().filter(u => u.slug !== item.slug).slice(0, 3);

    container.innerHTML = `
      <article class="update-article">
        <a href="${getUpdatesListHref()}" class="update-back-link">
          <i class="fa-solid fa-arrow-left"></i>
          <span>${t.backToUpdates}</span>
        </a>

        <div class="update-article-hero${item.coverType === 'showcase-2.0' ? ' update-article-hero--showcase' : ''}">
          ${item.coverType === 'showcase-2.0' ? renderCoverMedia(item) : `<img src="${resolveAsset(item.image)}" alt="${imgAlt}" />`}
        </div>

        <div class="update-article-crumb">
          <a href="${getUpdatesListHref()}">${t.updatesCrumb}</a>
          <span>/</span>
          <span class="update-article-crumb-cat">${crumbLabel.toUpperCase()}</span>
        </div>

        <h1 class="update-article-title">${title}</h1>
        <p class="update-article-lead">${summary}</p>

        <div class="update-article-author">
          <img src="${resolveAsset('images/brand/log.png')}" alt="City Chemist" class="update-article-avatar" />
          <div class="update-article-author-meta">
            <strong>${t.publisher}</strong>
            <span>${date} &middot; ${readTime}</span>
          </div>
        </div>

        ${Array.isArray(highlights) && highlights.length ? `
          <div class="update-article-highlights">
            <h2><i class="fa-solid fa-bolt"></i> ${t.highlightsTitle}</h2>
            <ul>
              ${highlights.map(h => `<li>${h}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        <div class="update-article-body">
          ${renderBodyBlocks(paragraphs)}
        </div>

        <div class="update-article-support">
          <div>
            <h3>${t.storeHelpTitle}</h3>
            <p>${t.storeHelpText}</p>
          </div>
          <div class="update-article-support-actions">
            <a href="tel:+919719156959" class="update-support-btn"><i class="fa-light fa-phone"></i> ${t.callNow}</a>
            <a href="https://wa.me/+919719156959" class="update-support-btn"><i class="fa-brands fa-whatsapp"></i> ${t.whatsapp}</a>
            <a href="https://maps.app.goo.gl/U8eF2ad7RJfA4qww9" class="update-support-btn"><i class="fa-solid fa-location-dot"></i> ${t.directions}</a>
          </div>
        </div>
      </article>

      ${related.length ? `
        <section class="update-related">
          <h2 class="update-related-heading">${t.moreUpdates}</h2>
          <div class="updates-grid updates-grid--related">
            ${related.map(r => {
      const { effectiveCat, isHighlight, badgeLabel: relBadge, iconCls: relIconCls } = getCardPresentation(r, lang, t);
      return `
              <a class="update-card update-card--${effectiveCat}" href="${getUpdateHref(r.slug)}">
                ${isHighlight ? `
                  <span class="update-card-tag update-card-tag--${effectiveCat}">
                    <i class="${relIconCls}"></i>
                    <span>${relBadge}</span>
                  </span>
                ` : ''}
                <div class="update-card-media">
                  ${renderCoverMedia(r)}
                </div>
                <div class="update-card-body">
                  <span class="update-card-kicker">${pick(r.kicker, lang) || relBadge}</span>
                  <h3 class="update-card-title">${pick(r.title, lang)}</h3>
                  <p class="update-card-meta">${pick(r.date, lang)} &middot; ${pick(r.readTime, lang)}</p>
                  <span class="update-card-cta">
                    <span>${t.readUpdate}</span>
                    <i class="fa-solid fa-arrow-right"></i>
                  </span>
                </div>
              </a>
            `;
    }).join('')}
          </div>
        </section>
      ` : ''}
    `;
    wireInlineControls(container, lang);
  }

  function wireInlineControls(container, lang) {
    const themeMount = container.querySelector('[data-inline-theme-mount]');
    if (themeMount) {
      const currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const themeHint = lang === 'hi' ? 'अभी बदलकर देखें' : 'Try switching now';
      themeMount.innerHTML = `
        <div class="theme-switch" role="group" aria-label="Theme switcher">
          <button type="button" class="theme-btn${currentTheme === 'light' ? ' active' : ''}" data-inline-theme="light">
            <i class="fa-solid fa-sun"></i> <span>${lang === 'hi' ? 'लाइट' : 'Light'}</span>
          </button>
          <button type="button" class="theme-btn${currentTheme === 'dark' ? ' active' : ''}" data-inline-theme="dark">
            <i class="fa-solid fa-moon"></i> <span>${lang === 'hi' ? 'डार्क' : 'Dark'}</span>
          </button>
        </div>
        <span class="update-inline-hint">${themeHint}</span>
      `;
      themeMount.querySelectorAll('[data-inline-theme]').forEach(btn => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.inlineTheme;
          const sidebarBtn = document.querySelector(`.sidebar-controls [data-theme-value="${next}"]`);
          if (sidebarBtn) {
            sidebarBtn.click();
          } else {
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('cc_theme', next);
          }
          themeMount.querySelectorAll('[data-inline-theme]').forEach(b => {
            b.classList.toggle('active', b.dataset.inlineTheme === next);
          });
        });
      });
    }

    const langMount = container.querySelector('[data-inline-lang-mount]');
    if (langMount) {
      const globeSvg = `<svg class="lang-globe-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><line x1="2.5" y1="12" x2="21.5" y2="12"/></svg>`;
      const currentName = lang === 'hi' ? 'हिन्दी' : 'English';
      const currentRegion = lang === 'hi' ? 'भारत' : 'India';
      const langHint = lang === 'hi' ? 'अभी हिंदी या अंग्रेजी आज़माएँ' : 'Try Hindi now';

      langMount.innerHTML = `
        <div class="lang-picker">
          <div class="lang-menu" role="menu" aria-label="Select language">
            <button type="button" class="lang-option${lang === 'en' ? ' active' : ''}" data-lang="en" role="menuitem">
              <span class="lang-opt-text"><strong>English</strong> <span>India</span></span>
              <i class="fa-solid fa-check lang-check"></i>
            </button>
            <button type="button" class="lang-option${lang === 'hi' ? ' active' : ''}" data-lang="hi" role="menuitem">
              <span class="lang-opt-text"><strong>हिन्दी</strong> <span>भारत</span></span>
              <i class="fa-solid fa-check lang-check"></i>
            </button>
          </div>
          <button type="button" class="lang-toggle" aria-haspopup="menu" aria-expanded="false" aria-label="Select language">
            ${globeSvg}
            <span class="lang-current"><strong>${currentName}</strong> <span class="lang-region">${currentRegion}</span></span>
            <i class="fa-solid fa-chevron-up lang-caret"></i>
          </button>
        </div>
        <span class="update-inline-hint">${langHint}</span>
      `;

      const picker = langMount.querySelector('.lang-picker');
      const toggleBtn = langMount.querySelector('.lang-toggle');
      if (picker && toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const isOpen = picker.classList.toggle('open');
          toggleBtn.setAttribute('aria-expanded', String(isOpen));
        });

        langMount.querySelectorAll('.lang-option').forEach(opt => {
          opt.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetLang = opt.dataset.lang;
            const sidebarOpt = document.querySelector(`.sidebar-controls .lang-option[data-lang="${targetLang}"]`);
            if (sidebarOpt) {
              sidebarOpt.click();
            } else if (window.CC_I18N && typeof window.CC_I18N.setLang === 'function') {
              window.CC_I18N.setLang(targetLang);
            }
            picker.classList.remove('open');
            toggleBtn.setAttribute('aria-expanded', 'false');
          });
        });

        document.addEventListener('click', (e) => {
          if (picker.isConnected && !picker.contains(e.target)) {
            picker.classList.remove('open');
            toggleBtn.setAttribute('aria-expanded', 'false');
          }
        });
      }
    }
  }

  function renderHomeUpdates() {
    const grid = document.querySelector('#home-updates .Updates-grid');
    if (!grid || !Array.isArray(window.CC_UPDATES)) return;

    const lang = getLang();
    const t = UI[lang];
    const items = getSortedUpdates().slice(0, 3);

    grid.innerHTML = items.map(item => {
      const { effectiveCat, isHighlight, badgeLabel, iconCls } = getCardPresentation(item, lang, t);
      const cardMod = isHighlight ? effectiveCat : 'general';
      const tagModClass = isHighlight ? ` update-card-tag--${effectiveCat}` : '';
      const kickerLabel = pick(item.kicker, lang) || badgeLabel;
      const title = pick(item.title, lang);
      const date = pick(item.date, lang);
      const readTime = pick(item.readTime, lang);

      return `
        <a class="home-update-card home-update-card--${cardMod}" href="${getUpdateHref(item.slug)}">
          <span class="update-card-tag${tagModClass}">
            <i class="${iconCls}"></i>
            <span>${badgeLabel}</span>
          </span>
          <div class="home-update-media">
            ${renderCoverMedia(item)}
          </div>
          <div class="update-card-body">
            <span class="update-card-kicker">${kickerLabel}</span>
            <h3 class="update-card-title">${title}</h3>
            <p class="update-card-meta">${date} &middot; ${readTime}</p>
            <span class="update-card-cta">
              <span>${t.readUpdate}</span>
              <i class="fa-solid fa-arrow-right"></i>
            </span>
          </div>
        </a>
      `;
    }).join('');
  }

  function renderAll() {
    renderHomeUpdates();
    renderUpdatesListing();
    renderUpdateDetail();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderAll);
  } else {
    renderAll();
  }

  const langObserver = new MutationObserver(mutations => {
    for (const m of mutations) {
      if (m.attributeName === 'lang') {
        renderAll();
        break;
      }
    }
  });
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
