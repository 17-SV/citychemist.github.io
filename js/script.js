document.addEventListener("DOMContentLoaded", function () {
  // ================= Smooth Reveal Observer =================
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach(el => revealObs.observe(el));
  }

  // ================= FAQ Toggle =================
  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.parentElement;
      const answer = item.querySelector('.faq-answer');

      if (item.classList.contains('active')) {
        // Closing
        answer.style.height = answer.scrollHeight + "px"; // set to current height
        requestAnimationFrame(() => {
          answer.style.height = "0px"; // animate to 0
        });
        item.classList.remove('active');
      } else {
        // Opening
        item.classList.add('active');
        answer.style.height = answer.scrollHeight + "px"; // animate to content height
        answer.addEventListener('transitionend', () => {
          if (item.classList.contains('active')) {
            answer.style.height = "auto"; // reset to auto after animation
          }
        }, { once: true });
      }
    });
  });
  // ================= Sidebar =================
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarItems = document.querySelectorAll('.sidebar-item');

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      sidebar.classList.toggle('hidden');

      // 🔹 toggle button style
      sidebarToggle.classList.toggle('active', !sidebar.classList.contains('hidden'));
    });

    sidebarItems.forEach(item => {
      item.addEventListener('click', function () {
        const url = item.dataset.link;
        if (url) {
          window.location.href = url;
        }
        sidebar.classList.add('hidden');
        sidebarToggle.classList.remove('active'); // 🔹 reset button style
      });
    });

    document.addEventListener('click', function (e) {
      const clickedInsideSidebar = sidebar.contains(e.target);
      const clickedToggle = sidebarToggle.contains(e.target);
      sidebarToggle.classList.toggle('active', !sidebar.classList.contains('hidden'));
      if (!clickedInsideSidebar && !clickedToggle) {
        sidebar.classList.add('hidden');
        sidebarToggle.classList.remove('active'); // 🔹 reset when closed
      }
    });

    // ================= Sidebar Theme & Language Controls =================
    function getPreferredTheme() {
      const saved = localStorage.getItem('cc_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    function applyTheme(theme, animate = false) {
      const root = document.documentElement;
      if (animate && root.getAttribute('data-theme') === theme) return;

      const commitTheme = () => {
        root.setAttribute('data-theme', theme);
        localStorage.setItem('cc_theme', theme);
        const lightBtn = sidebar.querySelector('.theme-btn[data-theme-value="light"]');
        const darkBtn = sidebar.querySelector('.theme-btn[data-theme-value="dark"]');
        if (lightBtn) lightBtn.classList.toggle('active', theme === 'light');
        if (darkBtn) darkBtn.classList.toggle('active', theme === 'dark');
        document.dispatchEvent(new CustomEvent('cc:themechange', { detail: { theme } }));
      };

      const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (animate && !prefersReducedMotion) {
        if (typeof document.startViewTransition === 'function') {
          document.startViewTransition(commitTheme);
          return;
        }
        root.classList.add('cc-theme-transition');
        clearTimeout(applyTheme._t);
        applyTheme._t = setTimeout(() => root.classList.remove('cc-theme-transition'), 340);
      }

      commitTheme();
    }

    const GLOBE_SVG = `<svg class="lang-globe-svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><line x1="2.5" y1="12" x2="21.5" y2="12"/></svg>`;

    function renderSidebarControls() {
      if (sidebar.querySelector('.sidebar-controls')) return;
      const controls = document.createElement('div');
      controls.className = 'sidebar-controls';
      controls.innerHTML = `
        <div class="lang-picker">
          <div class="lang-menu" role="menu" aria-label="Select language">
            <button type="button" class="lang-option" data-lang="en" role="menuitem">
              <span class="lang-opt-text"><strong>English</strong> <span>India</span></span>
              <i class="fa-solid fa-check lang-check"></i>
            </button>
            <button type="button" class="lang-option" data-lang="hi" role="menuitem">
              <span class="lang-opt-text"><strong>हिन्दी</strong> <span>भारत</span></span>
              <i class="fa-solid fa-check lang-check"></i>
            </button>
          </div>
          <button type="button" class="lang-toggle" aria-haspopup="menu" aria-expanded="false" aria-label="Select language">
            ${GLOBE_SVG}
            <span class="lang-current"><strong>English</strong> <span class="lang-region">India</span></span>
            <i class="fa-solid fa-chevron-up lang-caret"></i>
          </button>
        </div>
        <div class="theme-switch" role="group" aria-label="Theme">
          <button type="button" class="theme-btn" data-theme-value="light" aria-label="Light theme">
            <i class="fa-solid fa-sun"></i>
            <span class="theme-label">Light</span>
          </button>
          <button type="button" class="theme-btn" data-theme-value="dark" aria-label="Dark theme">
            <i class="fa-solid fa-moon"></i>
            <span class="theme-label">Dark</span>
          </button>
        </div>
      `;
      sidebar.appendChild(controls);

      controls.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          applyTheme(btn.dataset.themeValue, true);
        });
      });

      const langPicker = controls.querySelector('.lang-picker');
      const langBtn = controls.querySelector('.lang-toggle');
      if (langPicker && langBtn) {
        langBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const isOpen = langPicker.classList.toggle('open');
          langBtn.setAttribute('aria-expanded', String(isOpen));
        });

        controls.querySelectorAll('.lang-option').forEach(opt => {
          opt.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.CC_I18N) {
              window.CC_I18N.setLang(opt.dataset.lang);
            }
            langPicker.classList.remove('open');
            langBtn.setAttribute('aria-expanded', 'false');
          });
        });

        document.addEventListener('click', (e) => {
          if (!langPicker.contains(e.target)) {
            langPicker.classList.remove('open');
            langBtn.setAttribute('aria-expanded', 'false');
          }
        });
      }
    }

    function syncSidebarControlLabels() {
      const lang = window.CC_I18N ? window.CC_I18N.getLang() : 'en';
      const currentWrap = sidebar.querySelector('.lang-current');
      if (currentWrap && window.CC_I18N) {
        currentWrap.innerHTML = `<strong>${window.CC_I18N.t('langName')}</strong> <span class="lang-region">${window.CC_I18N.t('langRegion')}</span>`;
      }
      const lightLabel = sidebar.querySelector('.theme-btn[data-theme-value="light"] .theme-label');
      const darkLabel = sidebar.querySelector('.theme-btn[data-theme-value="dark"] .theme-label');
      if (lightLabel && window.CC_I18N) lightLabel.textContent = window.CC_I18N.t('light');
      if (darkLabel && window.CC_I18N) darkLabel.textContent = window.CC_I18N.t('dark');
      sidebar.querySelectorAll('.lang-option').forEach(opt => {
        opt.classList.toggle('active', opt.dataset.lang === lang);
      });
    }

    function syncSidebarUpdatesSparkle() {
      const updatesNavItem = sidebar.querySelector('.sidebar-item[data-link="/updates"]');
      if (!updatesNavItem) return;
      const existingSparkle = updatesNavItem.querySelector('.sidebar-updates-sparkle, .fa-sparkles');
      const hasFeatured = Array.isArray(window.CC_UPDATES) && window.CC_UPDATES.some(item => {
        const effective = (window.CC_UPDATES_UTIL && typeof window.CC_UPDATES_UTIL.getEffectiveCategory === 'function')
          ? window.CC_UPDATES_UTIL.getEffectiveCategory(item)
          : (item && item.category);
        return effective === 'featured';
      });

      if (hasFeatured) {
        if (!existingSparkle) {
          const icon = document.createElement('i');
          icon.className = 'fa-solid fa-sparkles gradient-icon sidebar-updates-sparkle';
          icon.setAttribute('aria-hidden', 'true');
          updatesNavItem.appendChild(icon);
        }
      } else if (existingSparkle) {
        existingSparkle.remove();
      }
    }

    renderSidebarControls();
    applyTheme(getPreferredTheme());
    syncSidebarControlLabels();
    syncSidebarUpdatesSparkle();
    document.addEventListener('cc:langchange', () => {
      syncSidebarControlLabels();
      syncSidebarUpdatesSparkle();
    });
  }

  if (window.CC_I18N && window.CC_I18N.getLang() === 'hi') {
    window.CC_I18N.applyTranslations('hi');
  }



  // ================= Filter (Gallery View) =================
  const filterButtons = document.querySelectorAll('.filter-button');
  const galleryItems = document.querySelectorAll('.gallery-item');
  let filterAnimTimer = null;

  function loadThumbIfNeeded(item) {
    const imgEl = item.querySelector('.gallery-image');
    if (imgEl && imgEl.dataset.bg && !imgEl.style.backgroundImage) {
      imgEl.style.backgroundImage = `url("${imgEl.dataset.bg}")`;
    }
  }

  function applyGalleryFilter(filter) {
    if (!galleryItems.length) return;
    clearTimeout(filterAnimTimer);

    galleryItems.forEach(item => {
      item.classList.remove('is-entering');
      if (item.style.display !== 'none') {
        item.classList.add('is-hiding');
      }
    });

    filterAnimTimer = setTimeout(() => {
      let visibleIndex = 0;
      galleryItems.forEach(item => {
        const matches = filter === 'all' || item.dataset.category === filter;
        item.classList.remove('is-hiding');
        if (matches) {
          loadThumbIfNeeded(item);
          item.style.display = 'flex';
          item.style.animationDelay = `${Math.min(visibleIndex * 75, 150)}ms`;
          item.classList.add('is-entering');
          visibleIndex++;
        } else {
          item.style.display = 'none';
          item.style.animationDelay = '';
        }
      });
    }, 180);
  }

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      button.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      applyGalleryFilter(button.dataset.filter);
    });
  });

  // Allow clicking preview photos on Home / About to open that exact photo in /photos
  document.querySelectorAll('.photos-section .photo-image').forEach(img => {
    img.addEventListener('click', () => {
      const src = img.getAttribute('src');
      if (src) {
        window.location.href = `/photos?img=${encodeURIComponent(src)}`;
      }
    });
  });

  // ================= Weekly Chart =================


  // ================= Business Hours Logic =================
  const cfg = window.CITY_CHEMIST_CONFIG || {};
  const weekdayHours = cfg.weekdayHours || { open: 9, close: 22 };
  const sundayHours = cfg.sundayHours || { open: 9, close: 14 };

  const festivalsCfg = cfg.festivals || {};
  const diwaliDate = festivalsCfg.diwali?.date || '2026-11-08';
  const diwaliHours = festivalsCfg.diwali?.hours || { open: 9, close: 18 };

  const rakhiDate = festivalsCfg.rakhi?.date || '2026-08-28';
  const rakhiHours = festivalsCfg.rakhi?.hours || { open: 9, close: 15 };

  const karwachauthDate = festivalsCfg.karwachauth?.date || '2026-10-29';
  const karwachauthHours = festivalsCfg.karwachauth?.hours || { open: 9, close: 20 };

  const newYearDate = festivalsCfg.newYear?.date || '01-01';
  const newYearHeaderDates = festivalsCfg.newYear?.headerDates || [
    '01-01', '01-02', '01-03', '01-04', '01-05', '01-06', '01-07'
  ];
  const newYearHours = festivalsCfg.newYear?.hours || weekdayHours;

  const holidays = cfg.holidays || ['03-04'];
  const specialInfoDays = cfg.specialInfoDays || [
    {
      date: '2026-05-20',
      title: 'Important Notice',
      message: 'Today is a nationwide pharmacy strike. City Chemist will continue to operate for <strong>emergency & urgent medicines</strong> only. Regular services may be limited.',
      icon: 'fa-solid fa-circle-info'
    }
  ];

  // =============================
  // 🕒 Date & Time Setup & Status Logic
  // =============================

  function formatTime(hours, minutes = 0) {
    let ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12 || 12;
    return `${hours}${minutes ? ":" + String(minutes).padStart(2, "0") : ""}\u00A0${ampm}`;
  }

  function updateBusinessStatus() {
    const now = cfg.getIstNow
      ? cfg.getIstNow()
      : new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const currentHour = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentDay = now.getDay();

    const getDateStrings = cfg.getDateStrings || function (date) {
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      return { mmdd: `${mm}-${dd}`, full: `${yyyy}-${mm}-${dd}` };
    };

    const matchesDate = cfg.matchesDate || function (dateObj, targetStr) {
      if (!targetStr) return false;
      const { mmdd, full } = getDateStrings(dateObj);
      return targetStr.length === 10 ? full === targetStr : mmdd === targetStr;
    };

    const nowDates = getDateStrings(now);
    const currentFullDateString = nowDates.full;

    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);

    // 📋 Info day detection (year-specific)
    const activeInfoDay = specialInfoDays.find(d => d.date === currentFullDateString);
    const isInfoDayToday = !!activeInfoDay;

    function isHoliday(dateObj) {
      const { mmdd, full } = getDateStrings(dateObj);
      return holidays.includes(full) || holidays.includes(mmdd);
    }

    const isHolidayToday = isHoliday(now);
    const isDiwaliToday = matchesDate(now, diwaliDate);
    const isRakhiToday = matchesDate(now, rakhiDate);
    const isKarwachauthToday = matchesDate(now, karwachauthDate);
    const isNewYearToday = matchesDate(now, newYearDate);
    const isHolidayTomorrow = isHoliday(tomorrow);

    const isDiwaliTomorrow = matchesDate(tomorrow, diwaliDate);
    const isRakhiTomorrow = matchesDate(tomorrow, rakhiDate);
    const isKarwachauthTomorrow = matchesDate(tomorrow, karwachauthDate);
    const isNewYearTomorrow = matchesDate(tomorrow, newYearDate);

    // Business Hours Priority: Sunday normal hours take precedence over festival hours
    let todayHours;
    if (currentDay === 0) {
      todayHours = sundayHours;
    } else if (isDiwaliToday) {
      todayHours = diwaliHours;
    } else if (isRakhiToday) {
      todayHours = rakhiHours;
    } else if (isKarwachauthToday) {
      todayHours = karwachauthHours;
    } else if (isNewYearToday) {
      todayHours = newYearHours;
    } else {
      todayHours = weekdayHours;
    }

    let tomorrowHours;
    if (currentDay === 6) {
      tomorrowHours = sundayHours;
    } else if (isDiwaliTomorrow) {
      tomorrowHours = diwaliHours;
    } else if (isRakhiTomorrow) {
      tomorrowHours = rakhiHours;
    } else if (isKarwachauthTomorrow) {
      tomorrowHours = karwachauthHours;
    } else if (isNewYearTomorrow) {
      tomorrowHours = newYearHours;
    } else {
      tomorrowHours = weekdayHours;
    }

    // Find next open day (skipping holidays)
    const tr = (key, vars, fallback) => (window.CC_I18N ? window.CC_I18N.t(key, vars) : fallback);
    const dayNames = tr('daysFull', null, ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
    let nextOpenDate = new Date(now);
    let nextOpenHours = tomorrowHours;
    let daysAhead = 1;
    for (let i = 1; i <= 7; i++) {
      const checkDate = new Date(now);
      checkDate.setDate(now.getDate() + i);
      if (!isHoliday(checkDate)) {
        nextOpenDate = checkDate;
        daysAhead = i;
        if (checkDate.getDay() === 0) {
          nextOpenHours = sundayHours;
        } else if (matchesDate(checkDate, diwaliDate)) {
          nextOpenHours = diwaliHours;
        } else if (matchesDate(checkDate, rakhiDate)) {
          nextOpenHours = rakhiHours;
        } else if (matchesDate(checkDate, karwachauthDate)) {
          nextOpenHours = karwachauthHours;
        } else if (matchesDate(checkDate, newYearDate)) {
          nextOpenHours = newYearHours;
        } else {
          nextOpenHours = weekdayHours;
        }
        break;
      }
    }
    const isTomorrowNextOpen = daysAhead === 1;
    const nextOpenDayName = dayNames[nextOpenDate.getDay()];

    function getNextOpenText() {
      const timeStr = formatTime(nextOpenHours.open);
      if (isTomorrowNextOpen) {
        return tr('opensTomorrowAt', { time: timeStr }, `Opens tomorrow at ${timeStr}.`);
      } else {
        return tr('opensDayAt', { day: nextOpenDayName, time: timeStr }, `Opens ${nextOpenDayName} at ${timeStr}.`);
      }
    }

    const opensSoon = (currentHour === todayHours.open - 1 && currentMinutes >= 40) ||
      (currentHour === todayHours.open && currentMinutes <= 5);

    const closesSoon = (currentHour < todayHours.close) &&
      ((todayHours.close - currentHour === 0 && currentMinutes <= 30) ||
        (todayHours.close - currentHour === 1 && currentMinutes >= 30));

    // =============================
    // 🧱 DOM Elements & Updates
    // =============================
    const statusElement = document.getElementById('status');
    const timeInfoElement = document.getElementById('time-info');
    const homeItemElement = document.querySelector('.home-item');

    // Add festive note element dynamically, insert into .home-item, NOT inside #business-hours
    let festiveNoteElement = document.getElementById('festive-note');
    const businessHoursBox = document.getElementById('business-hours');
    if (!festiveNoteElement && homeItemElement) {
      festiveNoteElement = document.createElement('div');
      festiveNoteElement.id = 'festive-note';
      festiveNoteElement.style.display = 'none';
      festiveNoteElement.style.marginBottom = '0';
      festiveNoteElement.style.padding = '12px 16px';
      festiveNoteElement.style.borderRadius = '8px';
      festiveNoteElement.style.fontSize = '0.8rem';
      festiveNoteElement.style.fontWeight = '600';
      festiveNoteElement.style.textAlign = 'center';
      festiveNoteElement.style.background = 'linear-gradient(90deg, #ffda8a, #ffd35c, #ffda8a)';
      festiveNoteElement.style.color = '#7a4e00';
      festiveNoteElement.style.boxShadow = '0 0 10px rgba(255, 215, 100, 0.5)';
      festiveNoteElement.style.animation = 'festiveGlow 2.5s ease-in-out infinite';
      festiveNoteElement.style.maxWidth = '100%';
      // Insert BEFORE the business-hours div, inside home-item
      homeItemElement.insertBefore(festiveNoteElement, businessHoursBox);
    }

    // Inject CSS for animations if not already added
    if (!document.getElementById('festive-note-style')) {
      const styleTag = document.createElement('style');
      styleTag.id = 'festive-note-style';
      styleTag.innerHTML = `
    @keyframes festiveGlow {
      0% { box-shadow: 0 0 8px rgba(255, 215, 100, 0.4); }
      50% { box-shadow: 0 0 16px rgba(255, 200, 50, 0.8); }
      100% { box-shadow: 0 0 8px rgba(255, 215, 100, 0.4); }
    }
    @keyframes holiFadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .holi-note {
      position: relative;
      overflow: hidden;
      background:
        radial-gradient(circle at 0% 0%, rgba(255, 23, 68, 0.13) 0%, transparent 40%),
        radial-gradient(circle at 100% 0%, rgba(255, 165, 0, 0.12) 0%, transparent 38%),
        radial-gradient(circle at 0% 100%, rgba(255, 234, 0, 0.11) 0%, transparent 40%),
        radial-gradient(circle at 100% 100%, rgba(0, 230, 118, 0.13) 0%, transparent 38%),
        radial-gradient(circle at 0% 50%, rgba(41, 121, 255, 0.10) 0%, transparent 32%),
        radial-gradient(circle at 100% 50%, rgba(213, 0, 249, 0.11) 0%, transparent 32%),
        radial-gradient(circle at 50% 0%, rgba(255, 64, 129, 0.09) 0%, transparent 35%),
        radial-gradient(circle at 50% 100%, rgba(0, 191, 165, 0.10) 0%, transparent 35%),
        radial-gradient(circle at 25% 30%, rgba(255, 213, 79, 0.08) 0%, transparent 30%),
        radial-gradient(circle at 75% 30%, rgba(105, 240, 174, 0.08) 0%, transparent 30%),
        radial-gradient(circle at 25% 70%, rgba(124, 77, 255, 0.08) 0%, transparent 30%),
        radial-gradient(circle at 75% 70%, rgba(255, 109, 0, 0.08) 0%, transparent 30%),
        #ffffff;
      border-radius: 14px;
      padding: 20px 16px 16px;
      text-align: center;
      box-shadow: 0 2px 12px rgba(0,0,0,0.06);
      animation: holiFadeIn 0.5s ease-out;
    }

    .holi-grain-dot {
      position: absolute;
      border-radius: 50%;
      pointer-events: none;
      z-index: 0;
    }
    .holi-note .splash {
      position: absolute;
      pointer-events: none;
      opacity: 0.7;
    }
    .holi-note .splash svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .holi-note .splash.s1 { width: 70px; height: 65px; top: -18px; left: -15px; opacity: 0.75; }
    .holi-note .splash.s2 { width: 55px; height: 55px; top: -14px; right: 8px; opacity: 0.7; }
    .holi-note .splash.s3 { width: 50px; height: 50px; bottom: -12px; left: 12px; opacity: 0.65; }
    .holi-note .splash.s4 { width: 65px; height: 60px; bottom: -16px; right: -10px; opacity: 0.72; }
    .holi-note .splash.s5 { width: 45px; height: 45px; top: 45%; left: -12px; opacity: 0.6; }
    .holi-note .splash.s6 { width: 48px; height: 50px; top: 35%; right: -10px; opacity: 0.65; }
    .holi-title {
      position: relative;
      font-size: 1.05rem;
      font-weight: 700;
      background: linear-gradient(90deg, #ff1744, #ff9100, #ffea00, #00e676, #2979ff, #d500f9, #ff1744);
      background-size: 300% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 8px;
      letter-spacing: 0.3px;
      margin-top: -20px;
      margin-left: 10px;
    }
    .mini-flower {
      display: inline-block;
      font-size: 20px;
      line-height: 1;
      flex-shrink: 0;
      margin-right: 120px;
    }
    
    .holi-subtitle {
      position: relative;
      font-size: 0.78rem;
      color: #444;
      font-weight: 400;
      line-height: 1.5;
    }
    .holi-reopen {
      position: relative;
      font-size: 0.82rem;
      color: #999;
      font-weight: 600;
      margin-top: 8px;
      margin-bottom: 8px;
    }
    .holi-bg-effect {
      background-image: 
        radial-gradient(circle at 10% 15%, rgba(255, 23, 68, 0.03) 0%, transparent 25%),
        radial-gradient(circle at 90% 85%, rgba(41, 121, 255, 0.03) 0%, transparent 25%),
        radial-gradient(circle at 50% 5%, rgba(255, 234, 0, 0.02) 0%, transparent 30%),
        radial-gradient(circle at 85% 15%, rgba(0, 230, 118, 0.02) 0%, transparent 20%),
        radial-gradient(circle at 15% 85%, rgba(213, 0, 249, 0.02) 0%, transparent 20%);
      background-attachment: fixed;
    }

    /* ===== DIWALI STYLES ===== */
    .diwali-note {
      position: relative;
      overflow: hidden;
      background: radial-gradient(ellipse at center, #ffffff 40%, #fff9ef 65%, #fff3dc 85%, #ffe8c2 100%);
      border-radius: 14px;
      padding: 20px 16px 16px;
      text-align: center;
      box-shadow: 0 2px 12px rgba(180,140,40,0.1), inset 0 0 30px rgba(255,200,80,0.06);
      animation: holiFadeIn 0.5s ease-out;
    }
    /* ===== WIRES (CSS-based, fixed position) ===== */
    .diwali-wire-left, .diwali-wire-right {
      position: absolute;
      top: 0;
      width: 10px;
      height: 100%;
      pointer-events: none;
      z-index: 0;
    }
    .diwali-wire-left  { left: 4px; }
    .diwali-wire-right { right: 4px; }
    /* Thin golden wavy wire, different pattern on each side */
    .diwali-wire-left::after, .diwali-wire-right::after {
      content: '';
      position: absolute;
      top: 0; bottom: 0;
      width: 10px;
      left: 0;
    }
    /* Left wire: tight zigzag pattern */
    .diwali-wire-left::after {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='24'%3E%3Cpath d='M5 0 L8 6 L3 12 L8 18 L5 24' fill='none' stroke='%23c9a84c' stroke-width='0.8'/%3E%3C/svg%3E");
      background-repeat: repeat-y;
      background-size: 10px 24px;
    }
    /* Right wire: same zigzag pattern */
    .diwali-wire-right::after {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='24'%3E%3Cpath d='M5 0 L8 6 L3 12 L8 18 L5 24' fill='none' stroke='%23c9a84c' stroke-width='0.8'/%3E%3C/svg%3E");
      background-repeat: repeat-y;
      background-size: 10px 24px;
    }

    /* LED bulb wrapper */
    .diwali-note .led {
      position: absolute;
      width: 10px;
      height: 14px;
      pointer-events: none;
      z-index: 1;
    }
    /* Left LEDs hang tilted toward right */
    .diwali-note .led.led-left  { transform: rotate(-20deg); transform-origin: top right; }
    /* Right LEDs hang tilted toward left */
    .diwali-note .led.led-right { transform: rotate(20deg); transform-origin: top left; }
    /* Connector stub, connects bulb to wire */
    .diwali-note .led .led-conn {
      position: absolute;
      top: 0;
      width: 3px;
      height: 3px;
      background: linear-gradient(180deg, #b89840, #8a7030);
      border-radius: 1px;
    }
    .diwali-note .led.led-left .led-conn  { right: 0; }
    .diwali-note .led.led-right .led-conn { left: 0; }
    /* Metal base cap */
    .diwali-note .led .led-cap {
      position: absolute;
      top: 2px;
      width: 6px;
      height: 3px;
      background: linear-gradient(180deg, #d4d4d4, #999);
      border-radius: 1px 1px 2px 2px;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.3);
    }
    .diwali-note .led.led-left .led-cap  { right: -1px; }
    .diwali-note .led.led-right .led-cap { left: -1px; }
    /* Glass bulb body */
    .diwali-note .led .led-bulb {
      position: absolute;
      top: 4px;
      width: 7px;
      height: 9px;
      border-radius: 2px 2px 50% 50%;
      background: var(--led-glass);
      box-shadow: 0 0 3px 1px var(--led-glow-soft);
      overflow: hidden;
    }
    .diwali-note .led.led-left .led-bulb  { right: -1px; }
    .diwali-note .led.led-right .led-bulb { left: -1px; }
    /* Glass highlight */
    .diwali-note .led .led-bulb::before {
      content: '';
      position: absolute;
      top: 1px; left: 1px;
      width: 3px; height: 4px;
      border-radius: 50%;
      background: rgba(255,255,255,0.3);
    }
    /* Inner glow core */
    .diwali-note .led .led-core {
      position: absolute;
      top: 6px;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--led-color);
      box-shadow: 0 0 4px 2px var(--led-glow), 0 0 10px 4px var(--led-glow-soft);
    }
    .diwali-note .led.led-left .led-core  { right: 0; }
    .diwali-note .led.led-right .led-core { left: 0; }

    /* Left wire LEDs, connector right edge at left:9px (wire position) */
    .diwali-note .led.l1 { --led-color: #ffb300; --led-glow: rgba(255,179,0,0.7); --led-glow-soft: rgba(255,179,0,0.2); --led-glass: rgba(255,179,0,0.15); top: 6px; left: 0px; }
    .diwali-note .led.l2 { --led-color: #ff7043; --led-glow: rgba(255,112,67,0.7); --led-glow-soft: rgba(255,112,67,0.2); --led-glass: rgba(255,112,67,0.12); top: 28%; left: 0px; }
    .diwali-note .led.l3 { --led-color: #ffd54f; --led-glow: rgba(255,213,79,0.7); --led-glow-soft: rgba(255,213,79,0.2); --led-glass: rgba(255,213,79,0.12); top: 55%; left: 0px; }
    .diwali-note .led.l4 { --led-color: #ff8a65; --led-glow: rgba(255,138,101,0.7); --led-glow-soft: rgba(255,138,101,0.2); --led-glass: rgba(255,138,101,0.12); bottom: 6px; left: 0px; }
    /* Right wire LEDs, connector left edge at right:9px (wire position) */
    .diwali-note .led.l5 { --led-color: #ff9800; --led-glow: rgba(255,152,0,0.7); --led-glow-soft: rgba(255,152,0,0.2); --led-glass: rgba(255,152,0,0.12); top: 6px; right: 0px; }
    .diwali-note .led.l6 { --led-color: #ffca28; --led-glow: rgba(255,202,40,0.7); --led-glow-soft: rgba(255,202,40,0.2); --led-glass: rgba(255,202,40,0.12); top: 28%; right: 0px; }
    .diwali-note .led.l7 { --led-color: #ffe082; --led-glow: rgba(255,224,130,0.7); --led-glow-soft: rgba(255,224,130,0.2); --led-glass: rgba(255,224,130,0.12); top: 55%; right: 0px; }
    .diwali-note .led.l8 { --led-color: #ffab40; --led-glow: rgba(255,171,64,0.7); --led-glow-soft: rgba(255,171,64,0.2); --led-glass: rgba(255,171,64,0.12); bottom: 6px; right: 0px; }
    .diwali-title-row {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .diwali-title {
      position: relative;
      font-size: 1.05rem;
      font-weight: 800;
      letter-spacing: 0.5px;
      color: #b8860b;
      background: linear-gradient(
        90deg,
        #f5d328ff 0%,
        #e2b93b 30%,
        #e2b93b 40%,
        #c5991a 45%,
        #c5991a 50%,
        #a77d15ff 55%,
        #c5991a 60%,
        #b4840dff 65%,
        #a37c1aff 100%
      );
      background-size: 200% 100%;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      
      text-shadow: none;
    }
    @keyframes passRoyaleShine {
      0%   { background-position: 100% 0; }
      100% { background-position: -100% 0; }
    }

    /* ===== SVG DIYA ===== */
    .mini-diya {
      position: relative;
      width: 28px;
      height: 24px;
      flex-shrink: 0;
    }
    .mini-diya svg {
      width: 100%;
      height: 100%;
      overflow: visible;
      filter: drop-shadow(0 1px 2px rgba(80,40,0,0.25));
    }
    .mini-diya .diya-flame-g {
      animation: diyaFlicker 0.4s infinite alternate ease-in-out;
      transform-origin: 28px 8px;
    }
    @keyframes diyaFlicker {
      0%   { transform: scaleY(1) scaleX(1); opacity: 1; }
      25%  { transform: scaleY(1.15) scaleX(0.93); opacity: 0.94; }
      50%  { transform: scaleY(0.94) scaleX(1.05); opacity: 1; }
      75%  { transform: scaleY(1.12) scaleX(0.96); opacity: 0.92; }
      100% { transform: scaleY(0.97) scaleX(1.03); opacity: 0.95; }
    }
    .diwali-subtitle {
      position: relative;
      font-size: 0.78rem;
      color: #555;
      font-weight: 400;
      line-height: 1.5;
    }
    .diwali-timing {
      position: relative;
      display: inline-block;
      font-size: 0.73rem;
      color: #b8860b;
      font-weight: 600;
      margin-top: 8px;
      padding: 3px 10px;
      border: 1px solid rgba(184, 134, 11, 0.2);
      border-radius: 20px;
      background: rgba(255, 193, 7, 0.08);
    }
    .diwali-bg-effect {
      background-image: 
        radial-gradient(circle at 10% 15%, rgba(255, 152, 0, 0.03) 0%, transparent 25%),
        radial-gradient(circle at 90% 85%, rgba(255, 183, 77, 0.03) 0%, transparent 25%),
        radial-gradient(circle at 50% 5%, rgba(255, 213, 79, 0.02) 0%, transparent 30%);
      background-attachment: fixed;
    }

    /* ===== TOMORROW HOLIDAY NOTICE ===== */
    .tomorrow-notice {
      position: relative;
      overflow: hidden;
      background: #fffdf7;
      border: 1px solid rgba(255, 153, 0, 0.15);
      border-radius: 10px;
      padding: 10px 14px;
      margin-top: 8px;
      text-align: center;
      font-size: 0.75rem;
      color: #7a5c00;
      font-weight: 500;
      line-height: 1.4;
      animation: holiFadeIn 0.5s ease-out;
    }
    .tomorrow-notice .tn-label {
      font-weight: 700;
      background: linear-gradient(180deg,#f9a825, #e65100, #d32f2f );
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    /* ===== INFO DAY STYLES ===== */
    .info-day-note {
      position: relative;
      overflow: hidden;
      background:
        radial-gradient(ellipse at 20% 20%, rgba(37, 99, 235, 0.06) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 80%, rgba(6, 182, 212, 0.05) 0%, transparent 50%),
        radial-gradient(ellipse at 50% 0%, rgba(56, 189, 248, 0.04) 0%, transparent 60%),
        radial-gradient(ellipse at 50% 100%, rgba(37, 99, 235, 0.03) 0%, transparent 50%),
        linear-gradient(180deg, #f8faff 0%, #eef4ff 50%, #e8f0fe 100%);
      border-radius: 14px;
      padding: 22px 16px 16px;
      text-align: center;
      box-shadow: 0 2px 16px rgba(37, 99, 235, 0.08), inset 0 0 40px rgba(37, 99, 235, 0.03);
      animation: holiFadeIn 0.5s ease-out;
    }
    /* Title */
    .info-title {
      position: relative;
      font-size: 1.05rem;
      font-weight: 800;
      letter-spacing: 0.3px;
      background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 50%, #06b6d4 100%);
      background-size: 200% 100%;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 10px;
    }
    /* Message */
    .info-message {
      position: relative;
      font-size: 0.78rem;
      color: #334155;
      font-weight: 400;
      line-height: 1.6;
      padding: 0 24px;
    }
    .info-message strong {
      color: #1e3a5f;
      font-weight: 700;
    }
    /* Status badge */
    .info-status-badge {
      position: relative;
      display: inline-block;
      font-size: 0.82rem;
      font-weight: 600;
      margin-top: 8px;
      padding: 4px 14px;
      border: 1px solid rgba(37,99,235,0.12);
      border-radius: 20px;
      background: rgba(37,99,235,0.04);
    }
    /* Faint green cross watermark */
    .info-watermark-cross {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(45deg);
      width: 120px;
      height: 120px;
      pointer-events: none;
      z-index: 0;
      opacity: 0.06;
    }
    .info-watermark-cross svg {
      width: 100%;
      height: 100%;
    }

    /* ===== RAKSHA BANDHAN STYLES ===== */
    .rakhi-note {
      position: relative;
      overflow: hidden;
      background:
        radial-gradient(ellipse at 30% 20%, rgba(255, 138, 101, 0.07) 0%, transparent 50%),
        radial-gradient(ellipse at 70% 80%, rgba(233, 30, 99, 0.05) 0%, transparent 50%),
        radial-gradient(ellipse at center, #ffffff 30%, #fffaf5 55%, #fff5ec 75%, #ffefe0 100%);
      border-radius: 14px;
      padding: 20px 16px 16px;
      text-align: center;
      box-shadow: 0 2px 12px rgba(200, 100, 50, 0.08), inset 0 0 30px rgba(255, 160, 80, 0.04);
      animation: holiFadeIn 0.5s ease-out;
    }

    /* Decorative thread lines on sides */
    .rakhi-thread-left, .rakhi-thread-right {
      position: absolute;
      top: 0;
      width: 12px;
      height: 100%;
      pointer-events: none;
      z-index: 0;
    }
    .rakhi-thread-left  { left: 3px; }
    .rakhi-thread-right { right: 3px; }
    .rakhi-thread-left::after, .rakhi-thread-right::after {
      content: '';
      position: absolute;
      top: 0; bottom: 0;
      width: 12px;
      left: 0;
    }
    .rakhi-thread-left::after {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='20'%3E%3Cpath d='M4 0 Q8 5, 4 10 Q0 15, 4 20' fill='none' stroke='%23c9382a' stroke-width='0.8' opacity='0.4'/%3E%3Cpath d='M8 0 Q4 5, 8 10 Q12 15, 8 20' fill='none' stroke='%23e8a040' stroke-width='0.6' opacity='0.35'/%3E%3C/svg%3E");
      background-repeat: repeat-y;
      background-size: 12px 20px;
    }
    .rakhi-thread-right::after {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='20'%3E%3Cpath d='M8 0 Q4 5, 8 10 Q12 15, 8 20' fill='none' stroke='%23c9382a' stroke-width='0.8' opacity='0.4'/%3E%3Cpath d='M4 0 Q8 5, 4 10 Q0 15, 4 20' fill='none' stroke='%23e8a040' stroke-width='0.6' opacity='0.35'/%3E%3C/svg%3E");
      background-repeat: repeat-y;
      background-size: 12px 20px;
    }

    /* Small decorative beads on threads */
    .rakhi-bead {
      position: absolute;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 1;
      box-shadow: 0 0 3px 1px rgba(255, 160, 80, 0.3);
    }
    .rakhi-bead.b1 { background: #e8a040; top: 15%; left: 6px; }
    .rakhi-bead.b2 { background: #c9382a; top: 45%; left: 7px; }
    .rakhi-bead.b3 { background: #e8a040; top: 75%; left: 6px; }
    .rakhi-bead.b4 { background: #c9382a; top: 15%; right: 6px; }
    .rakhi-bead.b5 { background: #e8a040; top: 45%; right: 7px; }
    .rakhi-bead.b6 { background: #c9382a; top: 75%; right: 6px; }

    /* SVG Rakhi motif */
    .rakhi-motif {
      position: relative;
      width: 56px;
      height: 28px;
      flex-shrink: 0;
      margin: 0 auto 6px;
    }
    .rakhi-motif svg {
      width: 100%;
      height: 100%;
      overflow: visible;
      filter: drop-shadow(0 1px 3px rgba(180, 60, 30, 0.2));
    }
    @keyframes rakhiShimmer {
      0%   { opacity: 0.4; }
      50%  { opacity: 0.8; }
      100% { opacity: 0.4; }
    }
    .rakhi-motif .rakhi-shimmer {
      animation: rakhiShimmer 2s ease-in-out infinite;
    }

    .rakhi-title-row {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 6px;
    }
    .rakhi-title {
      position: relative;
      font-size: 1.05rem;
      font-weight: 800;
      letter-spacing: 0.4px;
      background: linear-gradient(
        90deg,
        #c9382a 0%,
        #d94f3a 20%,
        #e8a040 40%,
        #d94f3a 60%,
        #c9382a 80%,
        #b52a1c 100%
      );
      background-size: 200% 100%;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      text-shadow: none;
    }
    .rakhi-subtitle {
      position: relative;
      font-size: 0.78rem;
      color: #555;
      font-weight: 400;
      line-height: 1.5;
    }
    .rakhi-timing {
      position: relative;
      display: inline-block;
      font-size: 0.73rem;
      color: #c9382a;
      font-weight: 600;
      margin-top: 8px;
      padding: 3px 10px;
      border: 1px solid rgba(201, 56, 42, 0.18);
      border-radius: 20px;
      background: rgba(201, 56, 42, 0.05);
    }
    .rakhi-bg-effect {
      background-image: 
        radial-gradient(circle at 10% 15%, rgba(201, 56, 42, 0.025) 0%, transparent 25%),
        radial-gradient(circle at 90% 85%, rgba(232, 160, 64, 0.025) 0%, transparent 25%),
        radial-gradient(circle at 50% 5%, rgba(255, 138, 101, 0.02) 0%, transparent 30%);
      background-attachment: fixed;
    }
    /* Faint rakhi watermark */
    .rakhi-watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 100px;
      height: 100px;
      pointer-events: none;
      z-index: 0;
      opacity: 0.04;
    }
    .rakhi-watermark svg {
      width: 100%;
      height: 100%;
    }
  
    /* ===== KARWA CHAUTH STYLES ===== */
    .kc-note {
      position: relative;
      overflow: hidden;
      background: radial-gradient(ellipse at center, #ffffff 35%, #fffaf6 60%, #fff3ec 85%, #ffebe3 100%);
      border-radius: 14px;
      padding: 20px 16px 16px;
      text-align: center;
      box-shadow: 0 2px 14px rgba(183, 28, 28, 0.08), inset 0 0 30px rgba(255, 171, 145, 0.06);
      animation: holiFadeIn 0.5s ease-out;
    }

    /* Side decorative festive threads */
    .kc-thread-left, .kc-thread-right {
      position: absolute;
      top: 0;
      width: 10px;
      height: 100%;
      pointer-events: none;
      z-index: 0;
    }
    .kc-thread-left  { left: 4px; }
    .kc-thread-right { right: 4px; }
    .kc-thread-left::after, .kc-thread-right::after {
      content: '';
      position: absolute;
      top: 0; bottom: 0;
      width: 10px;
      left: 0;
    }
    .kc-thread-left::after {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='22'%3E%3Cpath d='M5 0 L8 5.5 L2 11 L8 16.5 L5 22' fill='none' stroke='%23b71c1c' stroke-width='0.75' opacity='0.35'/%3E%3Cpath d='M5 0 L3 5.5 L7 11 L3 16.5 L5 22' fill='none' stroke='%23d4af37' stroke-width='0.6' opacity='0.4'/%3E%3C/svg%3E");
      background-repeat: repeat-y;
      background-size: 10px 22px;
    }
    .kc-thread-right::after {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='22'%3E%3Cpath d='M5 0 L2 5.5 L8 11 L2 16.5 L5 22' fill='none' stroke='%23b71c1c' stroke-width='0.75' opacity='0.35'/%3E%3Cpath d='M5 0 L7 5.5 L3 11 L7 16.5 L5 22' fill='none' stroke='%23d4af37' stroke-width='0.6' opacity='0.4'/%3E%3C/svg%3E");
      background-repeat: repeat-y;
      background-size: 10px 22px;
    }

    /* Small decorative beads */
    .kc-bead {
      position: absolute;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 1;
    }
    .kc-bead.b1 { background: #d4af37; top: 15%; left: 7px; box-shadow: 0 0 3px 1px rgba(212, 175, 55, 0.5); }
    .kc-bead.b2 { background: #b71c1c; top: 50%; left: 7px; box-shadow: 0 0 3px 1px rgba(183, 28, 28, 0.4); }
    .kc-bead.b3 { background: #d4af37; top: 85%; left: 7px; box-shadow: 0 0 3px 1px rgba(212, 175, 55, 0.5); }
    .kc-bead.b4 { background: #d4af37; top: 15%; right: 7px; box-shadow: 0 0 3px 1px rgba(212, 175, 55, 0.5); }
    .kc-bead.b5 { background: #b71c1c; top: 50%; right: 7px; box-shadow: 0 0 3px 1px rgba(183, 28, 28, 0.4); }
    .kc-bead.b6 { background: #d4af37; top: 85%; right: 7px; box-shadow: 0 0 3px 1px rgba(212, 175, 55, 0.5); }

    .kc-title-row {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      margin-bottom: 6px;
    }
    .mini-kc {
      position: relative;
      width: 40px;
      height: 32px;
      flex-shrink: 0;
    }
    .mini-kc svg {
      width: 100%;
      height: 100%;
      overflow: visible;
      filter: drop-shadow(0 1px 2px rgba(183, 28, 28, 0.25));
    }
    .mini-kc .diya-flame-g {
      animation: diyaFlicker 0.4s infinite alternate ease-in-out;
      transform-origin: 29px 7px;
    }
    .kc-title {
      position: relative;
      font-size: 1.05rem;
      font-weight: 800;
      letter-spacing: 0.4px;
      background: linear-gradient(
        90deg,
        #b71c1c 0%,
        #d32f2f 25%,
        #e5a93c 50%,
        #d32f2f 75%,
        #b71c1c 100%
      );
      background-size: 200% 100%;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      text-shadow: none;
    }
    .kc-subtitle {
      position: relative;
      font-size: 0.78rem;
      color: #555;
      font-weight: 400;
      line-height: 1.5;
    }
    .kc-timing {
      position: relative;
      display: inline-block;
      font-size: 0.73rem;
      color: #b71c1c;
      font-weight: 600;
      margin-top: 8px;
      padding: 3px 12px;
      border: 1px solid rgba(183, 28, 28, 0.2);
      border-radius: 20px;
      background: rgba(183, 28, 28, 0.05);
    }
    .kc-bg-effect {
      background-image: 
        radial-gradient(circle at 10% 15%, rgba(183, 28, 28, 0.025) 0%, transparent 25%),
        radial-gradient(circle at 90% 85%, rgba(212, 175, 55, 0.025) 0%, transparent 25%),
        radial-gradient(circle at 50% 5%, rgba(255, 171, 145, 0.02) 0%, transparent 30%);
      background-attachment: fixed;
    }

    /* ===== NEW YEAR STYLES (Clean Tiered Genda Ladis + Semi-Circle Toran) ===== */
    .home-item.ny-note {
      position: relative;
      overflow: hidden;
      background: radial-gradient(ellipse at center, #ffffff 42%, #fffaf2 68%, #fff3df 100%);
      border-radius: 14px;
      padding: 32px 38px 16px;
      text-align: center;
      box-shadow: 0 2px 12px rgba(217, 119, 6, 0.1), inset 0 0 28px rgba(245, 158, 11, 0.05);
    }
    @media (prefers-reduced-motion: no-preference) {
      .home-item.ny-note {
        animation: holiFadeIn 0.5s ease-out;
      }
    }

    /* Symmetrical vertical 2D marigold ladis framing both sides */
    .ny-ladi {
      position: absolute;
      top: 0;
      width: 12px;
      pointer-events: none;
      z-index: 0;
    }
    .ny-ladi::before {
      content: '';
      position: absolute;
      top: 0;
      bottom: 6px;
      left: 50%;
      width: 1px;
      transform: translateX(-50%);
      background: rgba(160, 128, 86, 0.42);
    }
    .ny-ladi--l1 { left: 6px;  height: 94%; }
    .ny-ladi--l2 { left: 20px; height: 58%; }
    .ny-ladi--r1 { right: 6px;  height: 94%; }
    .ny-ladi--r2 { right: 20px; height: 58%; }

    /* Multiple scalloped curved toran folds hanging across the top */
    .ny-toran {
      position: absolute;
      top: 0;
      left: 26px;
      right: 26px;
      height: 26px;
      pointer-events: none;
      z-index: 0;
    }
    .ny-toran-string {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .ny-toran-string path {
      stroke: rgba(160, 128, 86, 0.45);
    }

    /* Small, crisp 2D genda blooms with subtle spacing */
    .ny-genda {
      position: absolute;
      left: 50%;
      pointer-events: none;
      transform: translate(-50%, -50%) rotate(var(--r, 0deg));
    }
    .ny-genda svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .ny-sutli-tail {
      position: absolute;
      left: 50%;
      bottom: 0;
      width: 1px;
      height: 6px;
      transform: translateX(-50%) rotate(var(--r, 5deg));
      background: rgba(190, 175, 148, 0.85);
      border-radius: 1px;
      pointer-events: none;
      z-index: 0;
    }

    .ny-title-row {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 6px;
    }
    .ny-title {
      position: relative;
      font-size: 1.05rem;
      font-weight: 800;
      letter-spacing: 0.3px;
      line-height: 1.25;
      color: #b45309;
    }
    .ny-subtitle {
      position: relative;
      z-index: 1;
      font-size: 0.72rem;
      color: #6b7280;
      font-weight: 600;
      line-height: 1.5;
    }
    .ny-timing {
      position: relative;
      z-index: 1;
      display: inline-block;
      font-size: 0.73rem;
      color: #b45309;
      font-weight: 600;
      margin-top: 8px;
      padding: 3px 10px;
      border: 1px solid rgba(217, 119, 6, 0.22);
      border-radius: 20px;
      background: rgba(245, 158, 11, 0.08);
    }
    .ny-status {
      position: relative;
      z-index: 1;
      font-size: 0.95rem;
      font-weight: 600;
      margin-top: 12px;
      margin-bottom: 7px;
      line-height: 1.4;
    }
    .ny-status--open   { color: #1db280; }
    .ny-status--soon   { color: #e6a000; }
    .ny-status--closed { color: #cc3333; }
    .ny-time-info {
      color: #888;
      font-weight: 500;
      font-size: 0.91rem;
    }
    .ny-bg-effect {
      background-image:
        radial-gradient(circle at 10% 15%, rgba(245, 158, 11, 0.03) 0%, transparent 25%),
        radial-gradient(circle at 90% 85%, rgba(234, 88, 12, 0.025) 0%, transparent 25%),
        radial-gradient(circle at 50% 5%, rgba(251, 191, 36, 0.02) 0%, transparent 30%);
      background-attachment: fixed;
    }

    /* Marigold petal CSS variables so dark mode renders matte flowers, not glowing LEDs */
    .home-item.ny-note,
    #header-festive-decor {
      --ny-go-outer: #ea580c;
      --ny-go-mid: #f97316;
      --ny-go-core: #c2410c;
      --ny-gy-outer: #eab308;
      --ny-gy-mid: #facc15;
      --ny-gy-core: #b45309;
    }

    /* New Year Dark Theme (soft warm charcoal + matte marigold hues, no LED glow) */
    [data-theme="dark"] .home-item.ny-note,
    [data-theme="dark"] #header-festive-decor {
      --ny-go-outer: #c45c17;
      --ny-go-mid: #d97528;
      --ny-go-core: #943d0b;
      --ny-gy-outer: #c49218;
      --ny-gy-mid: #d6a527;
      --ny-gy-core: #8c640c;
    }
    [data-theme="dark"] .home-item.ny-note {
      background: radial-gradient(ellipse at 50% 50%, #2a2a2a 0%, #262522 68%, #2e271e 100%);
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
      color: #f1f5f9;
    }
    [data-theme="dark"] .ny-ladi::before {
      background: rgba(190, 165, 130, 0.28);
    }
    [data-theme="dark"] .ny-toran-string path {
      stroke: rgba(190, 165, 130, 0.28);
    }
    [data-theme="dark"] .ny-sutli-tail {
      background: rgba(196, 178, 150, 0.45);
    }
    [data-theme="dark"] .ny-title {
      color: #e6b850;
    }
    [data-theme="dark"] .ny-subtitle {
      color: #aeb5bf;
    }
    [data-theme="dark"] .ny-timing {
      color: #e6c678;
      border-color: rgba(217, 179, 102, 0.28);
      background: rgba(217, 155, 45, 0.1);
    }
    [data-theme="dark"] .ny-status--open   { color: #34d399; }
    [data-theme="dark"] .ny-status--soon   { color: #eab308; }
    [data-theme="dark"] .ny-status--closed { color: #f87171; }
    [data-theme="dark"] .ny-time-info {
      color: #cbd5e1;
    }

    /* ===== HEADER FESTIVE DECORATION (New Year Genda Phool Toran & Ladis) ===== */
    .header.header-festive-ny {
      background: radial-gradient(ellipse at center, #ffffff 42%, #fffaf2 68%, #fff3df 100%);
      border-bottom: 1.5px solid rgba(217, 119, 6, 0.25);
    }
    [data-theme="dark"] .header.header-festive-ny {
      background: radial-gradient(ellipse at 50% 50%, #2a2a2a 0%, #252421 68%, #2d261d 100%);
      border-bottom-color: rgba(180, 130, 50, 0.3);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
    }
    .header.header-festive-ny .header-left,
    .header.header-festive-ny .header-center,
    .header.header-festive-ny .header-right {
      position: relative;
      z-index: 1;
    }
    #header-festive-decor {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 0;
    }
    .header-ny-toran {
      position: absolute;
      top: 0;
      left: 10px;
      right: 10px;
      height: 17px;
      pointer-events: none;
    }
    .header-ny-toran .ny-toran-string {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .header-ny-toran .ny-toran-string path {
      stroke: rgba(160, 128, 86, 0.4);
    }
    [data-theme="dark"] .header-ny-toran .ny-toran-string path {
      stroke: rgba(190, 165, 130, 0.28);
    }
    .header-ny-ladi {
      position: absolute;
      top: 0;
      width: 10px;
      pointer-events: none;
    }
    .header-ny-ladi::before {
      content: '';
      position: absolute;
      top: 0;
      bottom: 5px;
      left: 50%;
      width: 1px;
      transform: translateX(-50%);
      background: rgba(160, 128, 86, 0.4);
    }
    [data-theme="dark"] .header-ny-ladi::before {
      background: rgba(190, 165, 130, 0.28);
    }
    .header-ny-tag {
      position: absolute;
      right: 38px;
      top: 60%;
      transform: translateY(-50%);
      font-family: 'Samarkan', 'Montserrat', sans-serif;
      font-size: 2.06rem;
      font-weight: 400;
      letter-spacing: 0.04em;
      color: #b86314;
      opacity: 0.86;
      line-height: 1;
      white-space: nowrap;
      pointer-events: none;
    }
    @media (min-width: 768px) {
      .header-ny-tag {
        right: 52px;
        font-size: 2.38rem;
      }
    }
    [data-theme="dark"] .header-ny-tag {
      color: #d4a24c;
      opacity: 0.88;
    }
    .header-ny-ladi--l1 { left: 4px;  height: 90%; }
    .header-ny-ladi--l2 { left: 14px; height: 60%; }
    .header-ny-ladi--r1 { right: 4px;  height: 90%; }
    .header-ny-ladi--r2 { right: 14px; height: 60%; }
    .header-ny-ladi--mid { height: 54%; }
    .header-ny-ladi--short { height: 40%; }
    .header-ny-ladi .ny-sutli-tail {
      height: 5px;
    }
`;
      document.head.appendChild(styleTag);
    }

    const BG_EFFECT_CLASSES = ['holi-bg-effect', 'diwali-bg-effect', 'rakhi-bg-effect', 'kc-bg-effect', 'ny-bg-effect'];
    const NOTE_CARD_CLASSES = ['holi-note', 'diwali-note', 'info-day-note', 'rakhi-note', 'kc-note', 'ny-note'];
    const OVERLAY_IDS = ['holi-overlay', 'diwali-overlay', 'info-day-overlay', 'rakhi-overlay', 'kc-overlay', 'ny-overlay'];

    function setBodyBgEffect(activeClass) {
      BG_EFFECT_CLASSES.forEach(cls => document.body.classList.toggle(cls, cls === activeClass));
    }

    function clearFestiveNoteInlineStyles() {
      if (!festiveNoteElement) return;
      festiveNoteElement.style.background = 'none';
      festiveNoteElement.style.backgroundSize = '';
      festiveNoteElement.style.boxShadow = 'none';
      festiveNoteElement.style.border = 'none';
      festiveNoteElement.style.animation = 'none';
      festiveNoteElement.style.padding = '0';
      festiveNoteElement.style.color = '';
      festiveNoteElement.style.textShadow = '';
    }

    function computeOpenStatus(useBeforeOpenFallback = false) {
      if (opensSoon) {
        const tOpen = formatTime(todayHours.open);
        return {
          statusMessage: tr('opensSoon', null, 'Opens soon'),
          timeInfoMessage: tr('opensAt', { time: tOpen }, `Opens at ${tOpen}.`),
          statusClass: 'soon',
          statusIcon: '<div class="static-circle yellow beeping"></div>'
        };
      }
      if (closesSoon) {
        const tClose = formatTime(todayHours.close);
        return {
          statusMessage: tr('closesSoon', null, 'Closes soon'),
          timeInfoMessage: tr('closesAt', { time: tClose }, `Closes at ${tClose}.`),
          statusClass: 'soon',
          statusIcon: '<div class="static-circle yellow beeping"></div>'
        };
      }
      if (currentHour >= todayHours.open && currentHour < todayHours.close) {
        const tClose = formatTime(todayHours.close);
        return {
          statusMessage: tr('openNow', null, 'Open now'),
          timeInfoMessage: tr('openUntil', { time: tClose }, `Open until ${tClose}.`),
          statusClass: 'open',
          statusIcon: '<div class="static-circle green beeping"></div>'
        };
      }
      const tOpen = formatTime(todayHours.open);
      return {
        statusMessage: tr('closedNow', null, 'Closed now'),
        timeInfoMessage: (useBeforeOpenFallback && currentHour < todayHours.open && !isHolidayToday)
          ? tr('opensAt', { time: tOpen }, `Opens at ${tOpen}.`)
          : getNextOpenText(),
        statusClass: 'closed',
        statusIcon: '<div class="static-circle red"></div>'
      };
    }

    function setActiveOverlay(activeOverlayId, activeNoteClass) {
      OVERLAY_IDS.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = id === activeOverlayId ? 'block' : 'none';
      });
      if (homeItemElement) {
        NOTE_CARD_CLASSES.forEach(cls => homeItemElement.classList.toggle(cls, cls === activeNoteClass));
      }
    }

    let statusMessage, timeInfoMessage, statusClass, statusIcon, festiveNote;

    if (isHolidayToday) {
      statusMessage = tr('closedHoli', null, 'Closed today on occasion of Holi');
      timeInfoMessage = getNextOpenText();
      statusClass = 'closed';
      statusIcon = '<div class="static-circle red"></div>';
      festiveNote = 'holi';
      clearFestiveNoteInlineStyles();
      setBodyBgEffect('holi-bg-effect');
    } else if (isDiwaliToday) {
      festiveNote = 'diwali';
      clearFestiveNoteInlineStyles();
      setBodyBgEffect('diwali-bg-effect');
      ({ statusMessage, timeInfoMessage, statusClass, statusIcon } = computeOpenStatus());
    } else if (isKarwachauthToday) {
      festiveNote = 'karwachauth';
      clearFestiveNoteInlineStyles();
      setBodyBgEffect('kc-bg-effect');
      ({ statusMessage, timeInfoMessage, statusClass, statusIcon } = computeOpenStatus());
    } else if (isRakhiToday) {
      festiveNote = 'rakhi';
      clearFestiveNoteInlineStyles();
      setBodyBgEffect('rakhi-bg-effect');
      ({ statusMessage, timeInfoMessage, statusClass, statusIcon } = computeOpenStatus());
    } else if (isNewYearToday) {
      festiveNote = 'newYear';
      clearFestiveNoteInlineStyles();
      setBodyBgEffect('ny-bg-effect');
      ({ statusMessage, timeInfoMessage, statusClass, statusIcon } = computeOpenStatus(true));
    } else {
      setBodyBgEffect(null);
      if (festiveNoteElement) {
        festiveNoteElement.style.background = 'linear-gradient(90deg, #ffda8a, #ffd35c, #ffda8a)';
        festiveNoteElement.style.backgroundSize = 'auto';
        festiveNoteElement.style.color = '#7a4e00';
        festiveNoteElement.style.textShadow = 'none';
        festiveNoteElement.style.animation = 'festiveGlow 2.5s ease-in-out infinite';
        festiveNoteElement.style.border = 'none';
        festiveNoteElement.style.padding = '12px 16px';
        festiveNoteElement.style.boxShadow = '0 0 10px rgba(255, 215, 100, 0.5)';
      }
      ({ statusMessage, timeInfoMessage, statusClass, statusIcon } = computeOpenStatus(true));
      festiveNote = '';
    }

    // 📝 Update DOM

    if (isHolidayToday && homeItemElement) {
      // Holi card
      if (statusElement) statusElement.style.display = 'none';
      if (timeInfoElement) timeInfoElement.style.display = 'none';
      if (festiveNoteElement) festiveNoteElement.style.display = 'none';

      let holiOverlay = document.getElementById('holi-overlay');
      if (!holiOverlay) {
        holiOverlay = document.createElement('div');
        holiOverlay.id = 'holi-overlay';
        homeItemElement.insertBefore(holiOverlay, businessHoursBox);
      }
      holiOverlay.innerHTML = `
        <div class="splash s1"><svg viewBox="0 0 120 110" xmlns="http://www.w3.org/2000/svg"><path d="M60 10 C75 5, 95 15, 100 35 C108 55, 95 75, 80 85 C65 95, 40 98, 25 85 C10 72, 5 50, 15 30 C22 15, 45 12, 60 10Z" fill="#ff1744"/><circle cx="105" cy="20" r="5" fill="#ff1744"/><circle cx="15" cy="90" r="4" fill="#ff1744"/><circle cx="95" cy="80" r="3.5" fill="#ff1744"/><ellipse cx="8" cy="45" rx="4" ry="3" fill="#ff1744"/><circle cx="110" cy="55" r="3" fill="#ff1744"/></svg></div>
        <div class="splash s2"><svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 8 C70 3, 88 20, 90 40 C93 60, 80 80, 60 88 C40 95, 18 82, 12 62 C6 42, 20 18, 50 8Z" fill="#ff9100"/><circle cx="92" cy="25" r="4" fill="#ff9100"/><circle cx="8" cy="75" r="3.5" fill="#ff9100"/><circle cx="75" cy="92" r="3" fill="#ff9100"/><ellipse cx="18" cy="20" rx="3" ry="4" fill="#ff9100"/></svg></div>
        <div class="splash s3"><svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M45 10 C65 5, 85 18, 88 38 C92 58, 78 78, 58 85 C38 92, 15 78, 10 58 C5 38, 25 15, 45 10Z" fill="#ffea00"/><circle cx="90" cy="22" r="4" fill="#ffea00"/><circle cx="12" cy="82" r="3" fill="#ffea00"/><circle cx="80" cy="85" r="3.5" fill="#ffea00"/><ellipse cx="5" cy="40" rx="3" ry="4" fill="#ffea00"/></svg></div>
        <div class="splash s4"><svg viewBox="0 0 110 105" xmlns="http://www.w3.org/2000/svg"><path d="M55 8 C75 2, 98 18, 102 40 C106 62, 90 82, 70 90 C50 98, 22 88, 12 68 C2 48, 18 20, 55 8Z" fill="#00e676"/><circle cx="100" cy="18" r="5" fill="#00e676"/><circle cx="10" cy="85" r="4" fill="#00e676"/><circle cx="90" cy="88" r="3" fill="#00e676"/><ellipse cx="6" cy="50" rx="3.5" ry="4" fill="#00e676"/><circle cx="105" cy="60" r="3" fill="#00e676"/></svg></div>
        <div class="splash s5"><svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><path d="M45 8 C62 3, 80 15, 82 35 C85 55, 72 72, 52 78 C32 84, 12 70, 8 50 C4 30, 22 12, 45 8Z" fill="#2979ff"/><circle cx="82" cy="18" r="3.5" fill="#2979ff"/><circle cx="10" cy="72" r="3" fill="#2979ff"/><circle cx="70" cy="80" r="2.5" fill="#2979ff"/><ellipse cx="5" cy="35" rx="3" ry="3.5" fill="#2979ff"/></svg></div>
        <div class="splash s6"><svg viewBox="0 0 95 95" xmlns="http://www.w3.org/2000/svg"><path d="M48 8 C66 2, 85 16, 88 36 C91 56, 76 76, 56 82 C36 88, 14 74, 10 54 C6 34, 24 14, 48 8Z" fill="#d500f9"/><circle cx="88" cy="20" r="4" fill="#d500f9"/><circle cx="8" cy="78" r="3" fill="#d500f9"/><circle cx="78" cy="82" r="3.5" fill="#d500f9"/><ellipse cx="5" cy="42" rx="3" ry="4" fill="#d500f9"/></svg></div>
        <div class="holi-grain-dot" style="width:3px;height:3px;background:#ff1744;opacity:0.22;top:14%;left:23%;"></div>
        <div class="holi-grain-dot" style="width:4px;height:4px;background:#ffea00;opacity:0.20;top:52%;right:18%;"></div>
        <div class="holi-grain-dot" style="width:2px;height:2px;background:#2979ff;opacity:0.25;top:31%;left:67%;"></div>
        <div class="holi-grain-dot" style="width:3px;height:3px;background:#00e676;opacity:0.20;top:76%;left:14%;"></div>
        <div class="holi-grain-dot" style="width:2px;height:2px;background:#d500f9;opacity:0.24;top:22%;right:31%;"></div>
        <div class="holi-grain-dot" style="width:3px;height:3px;background:#ff9100;opacity:0.18;top:63%;left:39%;"></div>
        <div class="holi-grain-dot" style="width:2px;height:2px;background:#ff0080;opacity:0.22;top:85%;right:27%;"></div>
        <div class="holi-grain-dot" style="width:3px;height:3px;background:#00e5ff;opacity:0.20;top:9%;left:53%;"></div>
        <div class="holi-grain-dot" style="width:2px;height:2px;background:#b388ff;opacity:0.23;top:42%;left:9%;"></div>
        <div class="holi-grain-dot" style="width:3px;height:3px;background:#76ff03;opacity:0.18;top:38%;right:7%;"></div>
        <div class="holi-grain-dot" style="width:2px;height:2px;background:#ffd740;opacity:0.22;top:47%;left:74%;"></div>
        <div class="holi-grain-dot" style="width:3px;height:3px;background:#ff5252;opacity:0.20;top:66%;right:44%;"></div>
        <div class="holi-grain-dot" style="width:2px;height:2px;background:#69f0ae;opacity:0.24;top:29%;left:44%;"></div>
        <div class="holi-grain-dot" style="width:3px;height:3px;background:#ea80fc;opacity:0.19;top:58%;left:82%;"></div>
        <div class="holi-grain-dot" style="width:2px;height:2px;background:#64ffda;opacity:0.22;top:73%;right:58%;"></div>
        <div class="mini-flower">🌸</div>
        <div class="holi-title">Happy Holi!</div>
        <div class="holi-subtitle"><strong>We're closed today on occasion of Holi.</strong></div>
        <div class="holi-reopen">${getNextOpenText()}</div>
      `;
      setActiveOverlay('holi-overlay', 'holi-note');

    } else if (isDiwaliToday && homeItemElement) {
      // Diwali card, integrate status into overlay
      if (statusElement) statusElement.style.display = 'none';
      if (timeInfoElement) timeInfoElement.style.display = 'none';
      if (festiveNoteElement) festiveNoteElement.style.display = 'none';

      let diwaliOverlay = document.getElementById('diwali-overlay');
      if (!diwaliOverlay) {
        diwaliOverlay = document.createElement('div');
        diwaliOverlay.id = 'diwali-overlay';
        homeItemElement.insertBefore(diwaliOverlay, businessHoursBox);
      }

      // Status color for the integrated status line
      const diwaliStatusColor = statusClass === 'open' ? '#1db280' : statusClass === 'soon' ? '#e6a000' : '#cc3333';
      const isSunday = currentDay === 0;
      const diwaliTimingHtml = isSunday
        ? ''
        : `<div class="diwali-timing">Diwali Hours: ${formatTime(todayHours.open)} – ${formatTime(todayHours.close)}</div>`;

      diwaliOverlay.innerHTML = `
        <div class="diwali-wire-left"></div>
        <div class="diwali-wire-right"></div>
        <div class="led led-left l1"><div class="led-conn"></div><div class="led-cap"></div><div class="led-bulb"></div><div class="led-core"></div></div>
        <div class="led led-left l2"><div class="led-conn"></div><div class="led-cap"></div><div class="led-bulb"></div><div class="led-core"></div></div>
        <div class="led led-left l3"><div class="led-conn"></div><div class="led-cap"></div><div class="led-bulb"></div><div class="led-core"></div></div>
        <div class="led led-left l4"><div class="led-conn"></div><div class="led-cap"></div><div class="led-bulb"></div><div class="led-core"></div></div>
        <div class="led led-right l5"><div class="led-conn"></div><div class="led-cap"></div><div class="led-bulb"></div><div class="led-core"></div></div>
        <div class="led led-right l6"><div class="led-conn"></div><div class="led-cap"></div><div class="led-bulb"></div><div class="led-core"></div></div>
        <div class="led led-right l7"><div class="led-conn"></div><div class="led-cap"></div><div class="led-bulb"></div><div class="led-core"></div></div>
        <div class="led led-right l8"><div class="led-conn"></div><div class="led-cap"></div><div class="led-bulb"></div><div class="led-core"></div></div>
        <div class="diwali-title-row">
          <div class="mini-diya"><svg viewBox="0 0 36 24" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="flameG" cx="50%" cy="65%" r="50%"><stop offset="0%" stop-color="#fff8c4"/><stop offset="20%" stop-color="#ffe44d"/><stop offset="45%" stop-color="#ffb300"/><stop offset="70%" stop-color="#ff8f00"/><stop offset="90%" stop-color="#e65100"/><stop offset="100%" stop-color="transparent"/></radialGradient>
              <linearGradient id="bowlG" x1="0" y1="0" x2="0.5" y2="1"><stop offset="0%" stop-color="#eba84c"/><stop offset="35%" stop-color="#c87828"/><stop offset="70%" stop-color="#a05818"/><stop offset="100%" stop-color="#7a3e10"/></linearGradient>
              <linearGradient id="rimG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#b08030"/><stop offset="30%" stop-color="#eac060"/><stop offset="50%" stop-color="#f5d870"/><stop offset="70%" stop-color="#eac060"/><stop offset="100%" stop-color="#b08030"/></linearGradient>
              <linearGradient id="baseG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a06828"/><stop offset="100%" stop-color="#5c3410"/></linearGradient>
              <filter id="flameGlow"><feGaussianBlur stdDeviation="1.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <!-- Ground shadow -->
            <ellipse cx="13" cy="22.5" rx="11" ry="1.5" fill="rgba(60,30,5,0.13)"/>
            <!-- Base foot -->
            <path d="M6 21 Q6 22.5, 10 22.5 L16 22.5 Q20 22.5, 20 21 Z" fill="url(#baseG)" stroke="#6b3a10" stroke-width="0.3"/>
            <!-- Base ridge -->
            <line x1="9" y1="21.3" x2="17" y2="21.3" stroke="#dab060" stroke-width="0.5" opacity="0.6"/>
            <!-- Bowl, wide, shallow, traditional diya shape -->
            <path d="M3 21 Q1 19, 1 17 Q1 15, 4 14 L22 14 Q24 14.5, 25 16 Q26 14, 28 13.5 Q29 13.5, 28.5 14.5 Q27 16, 25 17 Q24 19, 23 21 Z" fill="url(#bowlG)" stroke="#8b5520" stroke-width="0.3"/>
            <!-- Bowl inner shadow -->
            <path d="M5 20 Q4 18, 5 16 L21 16 Q22 18, 21 20 Z" fill="rgba(0,0,0,0.1)"/>
            <!-- Oil shimmer -->
            <ellipse cx="13" cy="18" rx="6" ry="2" fill="rgba(255,190,60,0.2)"/>
            <!-- Rim, golden ornate edge -->
            <path d="M1 17 Q0.5 15, 2 14 Q4 13, 6 14 L22 14 Q24 13, 25 14 Q26 14, 28 13.5" fill="none" stroke="url(#rimG)" stroke-width="1" stroke-linecap="round"/>
            <!-- Decorative scallops along rim -->
            <circle cx="5" cy="14.2" r="0.5" fill="#f0cc70"/><circle cx="8" cy="13.8" r="0.5" fill="#f0cc70"/><circle cx="11" cy="13.6" r="0.5" fill="#f0cc70"/><circle cx="14" cy="13.6" r="0.5" fill="#f0cc70"/><circle cx="17" cy="13.8" r="0.5" fill="#f0cc70"/><circle cx="20" cy="14" r="0.5" fill="#f0cc70"/>
            <!-- Golden band -->
            <path d="M5 18.5 Q10 18, 13 18.5 Q17 18.5, 21 18.5" fill="none" stroke="#e8c050" stroke-width="0.4" opacity="0.5"/>
            <!-- Kumkum dot -->
            <circle cx="13" cy="17.2" r="0.8" fill="#dd2200"/>
            <!-- Golden dots -->
            <circle cx="9" cy="16.5" r="0.5" fill="#e8c040"/>
            <circle cx="17" cy="16.5" r="0.5" fill="#e8c040"/>
            <!-- Wick -->
            <line x1="27" y1="13.5" x2="29" y2="11" stroke="#3a2a1a" stroke-width="0.5" stroke-linecap="round"/>
            <!-- Flame with glow -->
            <g class="diya-flame-g" filter="url(#flameGlow)"><ellipse cx="29" cy="7" rx="2.5" ry="4.5" fill="url(#flameG)"/></g>
          </svg></div>
          <div class="diwali-title">Happy Diwali!</div>
        </div>
        ${diwaliTimingHtml}
        <div style="position:relative; font-size:0.95rem; color:${diwaliStatusColor}; font-weight:600; margin-top:12px; margin-bottom:7px;">
           ${statusMessage} ${statusIcon} <span style="color:#888; font-weight:500;font-size:0.91rem;">${timeInfoMessage}</span>
        </div>
      `;
      setActiveOverlay('diwali-overlay', 'diwali-note');

    } else if (isKarwachauthToday && homeItemElement) {
      // Karwa Chauth card
      if (statusElement) statusElement.style.display = 'none';
      if (timeInfoElement) timeInfoElement.style.display = 'none';
      if (festiveNoteElement) festiveNoteElement.style.display = 'none';

      let kcOverlay = document.getElementById('kc-overlay');
      if (!kcOverlay) {
        kcOverlay = document.createElement('div');
        kcOverlay.id = 'kc-overlay';
        homeItemElement.insertBefore(kcOverlay, businessHoursBox);
      }

      const kcStatusColor = statusClass === 'open' ? '#1db280' : statusClass === 'soon' ? '#e6a000' : '#cc3333';
      const isSunday = currentDay === 0;
      const kcSubtitleHtml = isSunday
        ? ''
        : `<div class="kc-subtitle">We're operating on <strong>modified hours</strong> today.</div>`;
      const kcTimingHtml = isSunday
        ? ''
        : `<div class="kc-timing">Karwa Chauth Hours: ${formatTime(todayHours.open)} – ${formatTime(todayHours.close)}</div>`;

      kcOverlay.innerHTML = `
        <div class="kc-thread-left"></div>
        <div class="kc-thread-right"></div>
        <div class="kc-bead b1"></div>
        <div class="kc-bead b2"></div>
        <div class="kc-bead b3"></div>
        <div class="kc-bead b4"></div>
        <div class="kc-bead b5"></div>
        <div class="kc-bead b6"></div>
        <div class="kc-title-row">
          <div class="mini-kc">
            <svg viewBox="0 0 44 34" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <!-- Clean Smooth Full Moon Gradient (NO CRATERS) -->
              <radialGradient id="kcFullMoonG" cx="45%" cy="40%" r="60%">
                <stop offset="0%" stop-color="#ffffff"/>
                <stop offset="30%" stop-color="#fffde7"/>
                <stop offset="65%" stop-color="#fff59d"/>
                <stop offset="88%" stop-color="#fdd835"/>
                <stop offset="100%" stop-color="#f57f17"/>
              </radialGradient>
              <filter id="kcMoonGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.2" result="blur"/>
                <feMerge>
                  <feMergeNode in="blur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <!-- Authentic Diwali Diya Gradients -->
              <radialGradient id="kcFlameG" cx="50%" cy="65%" r="50%">
                <stop offset="0%" stop-color="#fff8c4"/>
                <stop offset="20%" stop-color="#ffe44d"/>
                <stop offset="45%" stop-color="#ffb300"/>
                <stop offset="70%" stop-color="#ff8f00"/>
                <stop offset="90%" stop-color="#e65100"/>
                <stop offset="100%" stop-color="transparent"/>
              </radialGradient>
              <linearGradient id="kcBowlG" x1="0" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stop-color="#eba84c"/>
                <stop offset="35%" stop-color="#c87828"/>
                <stop offset="70%" stop-color="#a05818"/>
                <stop offset="100%" stop-color="#7a3e10"/>
              </linearGradient>
              <linearGradient id="kcRimG" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#b08030"/>
                <stop offset="30%" stop-color="#eac060"/>
                <stop offset="50%" stop-color="#f5d870"/>
                <stop offset="70%" stop-color="#eac060"/>
                <stop offset="100%" stop-color="#b08030"/>
              </linearGradient>
              <linearGradient id="kcBaseG" x1="0" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stop-color="#a06828"/>
                <stop offset="100%" stop-color="#5c3410"/>
              </linearGradient>
              <filter id="kcFlameGlow">
                <feGaussianBlur stdDeviation="1.2" result="blur"/>
                <feMerge>
                  <feMergeNode in="blur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>

            <!-- 1. FULL MOON (Centered at top, smooth glowing disc: diameter = 23) -->
            <g filter="url(#kcMoonGlow)">
              <circle cx="22" cy="12" r="12.2" fill="none" stroke="#fff9c4" stroke-width="0.7" opacity="0.45"/>
              <circle cx="22" cy="12" r="11.5" fill="url(#kcFullMoonG)"/>
            </g>

            <!-- 2. CHANNI (Increased size: diameter = 17, shifted to BOTTOM CENTER of the Moon) -->
            <g id="channiGroup">
              <!-- Sieve wire mesh (criss-cross grid) -->
              <g stroke="#d4af37" stroke-width="0.32" opacity="0.65">
                <line x1="16.5" y1="15" x2="16.5" y2="25"/>
                <line x1="18.5" y1="13.5" x2="18.5" y2="26.5"/>
                <line x1="20.5" y1="12.2" x2="20.5" y2="27.8"/>
                <line x1="22" y1="11.8" x2="22" y2="28.2"/>
                <line x1="23.5" y1="12.2" x2="23.5" y2="27.8"/>
                <line x1="25.5" y1="13.5" x2="25.5" y2="26.5"/>
                <line x1="27.5" y1="15" x2="27.5" y2="25"/>
                
                <line x1="15.5" y1="15" x2="28.5" y2="15"/>
                <line x1="14" y1="17.5" x2="30" y2="17.5"/>
                <line x1="13.6" y1="20" x2="30.4" y2="20"/>
                <line x1="14" y1="22.5" x2="30" y2="22.5"/>
                <line x1="15.5" y1="25" x2="28.5" y2="25"/>
              </g>

              <!-- Outer Hoop / Rim (Crimson & Gold traditional gotta lace) -->
              <circle cx="22" cy="20" r="8.5" fill="none" stroke="#b71c1c" stroke-width="1.2"/>
              <circle cx="22" cy="20" r="7.7" fill="none" stroke="#d4af37" stroke-width="0.7" stroke-dasharray="1.5 1"/>
              <circle cx="22" cy="20" r="9.1" fill="none" stroke="#eac060" stroke-width="0.4" opacity="0.6"/>

              <!-- Decorative Gotta Pearls around hoop -->
              <circle cx="13.5" cy="20" r="0.5" fill="#ffd54f"/>
              <circle cx="14.8" cy="15.5" r="0.45" fill="#ffd54f"/>
              <circle cx="17.8" cy="12.5" r="0.5" fill="#ffd54f"/>
              <circle cx="22" cy="11.5" r="0.55" fill="#b71c1c"/>
              <circle cx="26.2" cy="12.5" r="0.5" fill="#ffd54f"/>
              <circle cx="29.2" cy="15.5" r="0.45" fill="#ffd54f"/>
              <circle cx="30.5" cy="20" r="0.5" fill="#ffd54f"/>
              <circle cx="29.2" cy="24.5" r="0.45" fill="#ffd54f"/>
              <circle cx="26.2" cy="27.5" r="0.5" fill="#ffd54f"/>
              <circle cx="22" cy="28.5" r="0.55" fill="#b71c1c"/>
              <circle cx="17.8" cy="27.5" r="0.5" fill="#ffd54f"/>
              <circle cx="14.8" cy="24.5" r="0.45" fill="#ffd54f"/>

              <!-- Small hanging latkan bead at bottom center -->
              <path d="M22 28.5 L22 31.2" stroke="#b71c1c" stroke-width="0.8" stroke-linecap="round"/>
              <circle cx="22" cy="32" r="0.8" fill="#d4af37"/>
            </g>

            <!-- 3. Authentic Diwali DIYA (Slightly larger with channi, inside bottom of channi) -->
            <g transform="translate(17.8, 18.8) scale(0.32)">
              <!-- Ground shadow -->
              <ellipse cx="13" cy="22.5" rx="11" ry="1.5" fill="rgba(60,30,5,0.22)"/>
              <!-- Base foot -->
              <path d="M6 21 Q6 22.5, 10 22.5 L16 22.5 Q20 22.5, 20 21 Z" fill="url(#kcBaseG)" stroke="#6b3a10" stroke-width="0.4"/>
              <!-- Base ridge -->
              <line x1="9" y1="21.3" x2="17" y2="21.3" stroke="#dab060" stroke-width="0.6" opacity="0.7"/>
              <!-- Bowl -->
              <path d="M3 21 Q1 19, 1 17 Q1 15, 4 14 L22 14 Q24 14.5, 25 16 Q26 14, 28 13.5 Q29 13.5, 28.5 14.5 Q27 16, 25 17 Q24 19, 23 21 Z" fill="url(#kcBowlG)" stroke="#8b5520" stroke-width="0.4"/>
              <!-- Bowl inner shadow -->
              <path d="M5 20 Q4 18, 5 16 L21 16 Q22 18, 21 20 Z" fill="rgba(0,0,0,0.12)"/>
              <!-- Oil shimmer -->
              <ellipse cx="13" cy="18" rx="6" ry="2" fill="rgba(255,190,60,0.25)"/>
              <!-- Rim -->
              <path d="M1 17 Q0.5 15, 2 14 Q4 13, 6 14 L22 14 Q24 13, 25 14 Q26 14, 28 13.5" fill="none" stroke="url(#kcRimG)" stroke-width="1.2" stroke-linecap="round"/>
              <!-- Scallops -->
              <circle cx="5" cy="14.2" r="0.6" fill="#f0cc70"/>
              <circle cx="8" cy="13.8" r="0.6" fill="#f0cc70"/>
              <circle cx="11" cy="13.6" r="0.6" fill="#f0cc70"/>
              <circle cx="14" cy="13.6" r="0.6" fill="#f0cc70"/>
              <circle cx="17" cy="13.8" r="0.6" fill="#f0cc70"/>
              <circle cx="20" cy="14" r="0.6" fill="#f0cc70"/>
              <!-- Golden band -->
              <path d="M5 18.5 Q10 18, 13 18.5 Q17 18.5, 21 18.5" fill="none" stroke="#e8c050" stroke-width="0.5" opacity="0.6"/>
              <!-- Kumkum dot -->
              <circle cx="13" cy="17.2" r="0.9" fill="#dd2200"/>
              <circle cx="9" cy="16.5" r="0.6" fill="#e8c040"/>
              <circle cx="17" cy="16.5" r="0.6" fill="#e8c040"/>
              <!-- Wick -->
              <line x1="27" y1="13.5" x2="29" y2="11" stroke="#3a2a1a" stroke-width="0.6" stroke-linecap="round"/>
              <!-- Flame with glow and flicker -->
              <g class="diya-flame-g" filter="url(#kcFlameGlow)">
                <ellipse cx="29" cy="7" rx="3.2" ry="5.5" fill="url(#kcFlameG)"/>
              </g>
            </g>
          </svg>
          </div>
          <div class="kc-title">Happy Karwa Chauth!</div>
        </div>
        ${kcSubtitleHtml}
        ${kcTimingHtml}
        <div style="position:relative; font-size:0.95rem; color:${kcStatusColor}; font-weight:600; margin-top:12px; margin-bottom:7px;">
           ${statusMessage} ${statusIcon} <span style="color:#888; font-weight:500;font-size:0.91rem;">${timeInfoMessage}</span>
        </div>
      `;
      setActiveOverlay('kc-overlay', 'kc-note');

    } else if (isRakhiToday && homeItemElement) {
      // Raksha Bandhan card, half day with festive overlay
      if (statusElement) statusElement.style.display = 'none';
      if (timeInfoElement) timeInfoElement.style.display = 'none';
      if (festiveNoteElement) festiveNoteElement.style.display = 'none';

      let rakhiOverlay = document.getElementById('rakhi-overlay');
      if (!rakhiOverlay) {
        rakhiOverlay = document.createElement('div');
        rakhiOverlay.id = 'rakhi-overlay';
        homeItemElement.insertBefore(rakhiOverlay, businessHoursBox);
      }

      const rakhiStatusColor = statusClass === 'open' ? '#1db280' : statusClass === 'soon' ? '#e6a000' : '#cc3333';
      const isSunday = currentDay === 0;
      const rakhiSubtitleHtml = isSunday
        ? ''
        : `<div class="rakhi-subtitle">We're operating on <strong>reduced hours</strong> today.</div>`;
      const rakhiTimingHtml = isSunday
        ? ''
        : `<div class="rakhi-timing">Raksha Bandhan Hours: ${formatTime(todayHours.open)} – ${formatTime(todayHours.close)}</div>`;

      rakhiOverlay.innerHTML = `
        <div class="rakhi-thread-left"></div>
        <div class="rakhi-thread-right"></div>
        <div class="rakhi-bead b1"></div>
        <div class="rakhi-bead b2"></div>
        <div class="rakhi-bead b3"></div>
        <div class="rakhi-bead b4"></div>
        <div class="rakhi-bead b5"></div>
        <div class="rakhi-bead b6"></div>
        <div class="rakhi-watermark"><svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="45" fill="none" stroke="#c9382a" stroke-width="2"/><circle cx="50" cy="50" r="35" fill="none" stroke="#e8a040" stroke-width="1.5"/><circle cx="50" cy="50" r="25" fill="none" stroke="#c9382a" stroke-width="1"/><circle cx="50" cy="50" r="12" fill="#c9382a" opacity="0.3"/></svg></div>
        <div class="rakhi-motif">
          <svg viewBox="0 0 90 36" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="rakhiCenterG" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#fff3e0"/>
                <stop offset="30%" stop-color="#ffcc80"/>
                <stop offset="60%" stop-color="#e8a040"/>
                <stop offset="100%" stop-color="#c9382a"/>
              </radialGradient>
              <radialGradient id="rakhiGemG" cx="40%" cy="35%" r="55%">
                <stop offset="0%" stop-color="#ff6f61"/>
                <stop offset="50%" stop-color="#c9382a"/>
                <stop offset="100%" stop-color="#8b1a1a"/>
              </radialGradient>
              <filter id="rakhiGlow">
                <feGaussianBlur stdDeviation="1" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <!-- Left thread -->
            <path d="M0 18 Q8 15, 14 18 Q18 21, 22 18 Q25 15, 28 18" fill="none" stroke="#c9382a" stroke-width="1.2" stroke-linecap="round"/>
            <path d="M0 18 Q8 21, 14 18 Q18 15, 22 18 Q25 21, 28 18" fill="none" stroke="#e8a040" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>
            <!-- Left beads -->
            <circle cx="10" cy="18" r="2" fill="#e8a040" stroke="#c9382a" stroke-width="0.3"/>
            <circle cx="20" cy="18" r="1.8" fill="#c9382a" stroke="#e8a040" stroke-width="0.3"/>
            <!-- Central rakhi medallion -->
            <circle cx="45" cy="18" r="12" fill="url(#rakhiCenterG)" stroke="#b8860b" stroke-width="0.5"/>
            <circle cx="45" cy="18" r="9.5" fill="none" stroke="#e8a040" stroke-width="0.8" stroke-dasharray="2 1.5"/>
            <circle cx="45" cy="18" r="7" fill="none" stroke="#c9382a" stroke-width="0.5"/>
            <!-- Gem center -->
            <circle cx="45" cy="18" r="5" fill="url(#rakhiGemG)" filter="url(#rakhiGlow)"/>
            <!-- Gem highlight -->
            <ellipse cx="43.5" cy="16.5" rx="2" ry="1.5" fill="rgba(255,255,255,0.3)"/>
            <!-- Shimmer sparkle -->
            <circle class="rakhi-shimmer" cx="48" cy="14" r="0.8" fill="#fff8e1"/>
            <!-- Decorative petals around gem -->
            <circle cx="45" cy="10.5" r="1" fill="#e8a040" opacity="0.6"/>
            <circle cx="45" cy="25.5" r="1" fill="#e8a040" opacity="0.6"/>
            <circle cx="38.5" cy="14" r="1" fill="#e8a040" opacity="0.6"/>
            <circle cx="51.5" cy="14" r="1" fill="#e8a040" opacity="0.6"/>
            <circle cx="38.5" cy="22" r="1" fill="#e8a040" opacity="0.6"/>
            <circle cx="51.5" cy="22" r="1" fill="#e8a040" opacity="0.6"/>
            <!-- Right beads -->
            <circle cx="70" cy="18" r="1.8" fill="#c9382a" stroke="#e8a040" stroke-width="0.3"/>
            <circle cx="80" cy="18" r="2" fill="#e8a040" stroke="#c9382a" stroke-width="0.3"/>
            <!-- Right thread -->
            <path d="M62 18 Q65 15, 68 18 Q72 21, 76 18 Q82 15, 90 18" fill="none" stroke="#c9382a" stroke-width="1.2" stroke-linecap="round"/>
            <path d="M62 18 Q65 21, 68 18 Q72 15, 76 18 Q82 21, 90 18" fill="none" stroke="#e8a040" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>
          </svg>
        </div>
        <div class="rakhi-title">Happy Raksha Bandhan!</div>
        ${rakhiSubtitleHtml}
        ${rakhiTimingHtml}
        <div style="position:relative; font-size:0.95rem; color:${rakhiStatusColor}; font-weight:600; margin-top:12px; margin-bottom:7px;">
           ${statusMessage} ${statusIcon} <span style="color:#888; font-weight:500;font-size:0.91rem;">${timeInfoMessage}</span>
        </div>
      `;
      setActiveOverlay('rakhi-overlay', 'rakhi-note');

    } else if (isNewYearToday && homeItemElement) {
      // New Year card with traditional Indian marigold flower ladi on sides
      if (statusElement) statusElement.style.display = 'none';
      if (timeInfoElement) timeInfoElement.style.display = 'none';
      if (festiveNoteElement) festiveNoteElement.style.display = 'none';

      let nyOverlay = document.getElementById('ny-overlay');
      if (!nyOverlay) {
        nyOverlay = document.createElement('div');
        nyOverlay.id = 'ny-overlay';
        homeItemElement.insertBefore(nyOverlay, businessHoursBox);
      }

      const displayYear = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
      const isSunday = currentDay === 0;
      const isModifiedHours = !isSunday && (
        todayHours.open !== weekdayHours.open || todayHours.close !== weekdayHours.close
      );
      const nyTitleBase = tr('happyNewYear', null, 'Happy New Year!');
      const nyTitleText = nyTitleBase.includes('!')
        ? nyTitleBase.replace('!', ` ${displayYear}!`)
        : `${nyTitleBase} ${displayYear}`;
      const nyWishText = tr('newYearWish', null, 'Wishing you a healthy & joyful year ahead.');
      const nyTimingHtml = isModifiedHours
        ? `<div class="ny-timing">${tr('newYearHours', { open: formatTime(todayHours.open), close: formatTime(todayHours.close) }, `New Year Hours: ${formatTime(todayHours.open)} – ${formatTime(todayHours.close)}`)}</div>`
        : '';

      // Clean flat 2D marigold blossoms (CSS vars keep dark mode matte instead of glowing)
      const gendaOrangeSvg = `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M10 1 C11.4 1, 12.4 2.1, 12.1 3.4 C13.4 2.6, 15 3.1, 15.2 4.5 C16.6 4.4, 17.6 5.5, 17.2 6.8 C18.5 7.4, 18.8 8.9, 17.9 10 C18.8 11.1, 18.5 12.6, 17.2 13.2 C17.6 14.5, 16.6 15.6, 15.2 15.5 C15 16.9, 13.4 17.4, 12.1 16.6 C12.4 17.9, 11.4 19, 10 19 C8.6 19, 7.6 17.9, 7.9 16.6 C6.6 17.4, 5 16.9, 4.8 15.5 C3.4 15.6, 2.4 14.5, 2.8 13.2 C1.5 12.6, 1.2 11.1, 2.1 10 C1.2 8.9, 1.5 7.4, 2.8 6.8 C2.4 5.5, 3.4 4.4, 4.8 4.5 C5 3.1, 6.6 2.6, 7.9 3.4 C7.6 2.1, 8.6 1, 10 1 Z" fill="var(--ny-go-outer, #ea580c)"/>
        <circle cx="10" cy="10" r="4.6" fill="var(--ny-go-mid, #f97316)"/>
        <circle cx="10" cy="10" r="1.9" fill="var(--ny-go-core, #c2410c)"/>
      </svg>`;

      const gendaYellowSvg = `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M10 1 C11.4 1, 12.4 2.1, 12.1 3.4 C13.4 2.6, 15 3.1, 15.2 4.5 C16.6 4.4, 17.6 5.5, 17.2 6.8 C18.5 7.4, 18.8 8.9, 17.9 10 C18.8 11.1, 18.5 12.6, 17.2 13.2 C17.6 14.5, 16.6 15.6, 15.2 15.5 C15 16.9, 13.4 17.4, 12.1 16.6 C12.4 17.9, 11.4 19, 10 19 C8.6 19, 7.6 17.9, 7.9 16.6 C6.6 17.4, 5 16.9, 4.8 15.5 C3.4 15.6, 2.4 14.5, 2.8 13.2 C1.5 12.6, 1.2 11.1, 2.1 10 C1.2 8.9, 1.5 7.4, 2.8 6.8 C2.4 5.5, 3.4 4.4, 4.8 4.5 C5 3.1, 6.6 2.6, 7.9 3.4 C7.6 2.1, 8.6 1, 10 1 Z" fill="var(--ny-gy-outer, #eab308)"/>
        <circle cx="10" cy="10" r="4.6" fill="var(--ny-gy-mid, #facc15)"/>
        <circle cx="10" cy="10" r="1.9" fill="var(--ny-gy-core, #b45309)"/>
      </svg>`;

      function buildGendaLadi(count, colors, tailRot) {
        const step = count > 1 ? 82 / (count - 1) : 0;
        const items = colors.slice(0, count).map((c, idx) => {
          const top = Math.round(7 + idx * step);
          const w = idx % 2 === 0 ? 8.5 : 8;
          const rot = ((idx * 13) % 24) - 12;
          const svg = c === 'y' ? gendaYellowSvg : gendaOrangeSvg;
          return `<div class="ny-genda" style="top:${top}%;width:${w}px;height:${w}px;--r:${rot}deg;z-index:${idx + 1};">${svg}</div>`;
        }).join('');
        return `${items}<div class="ny-sutli-tail" style="--r:${tailRot}deg;"></div>`;
      }

      // Build multiple separate scalloped curved toran folds across the top
      function buildToranFolds(folds) {
        let paths = '';
        let flowers = '';
        let z = 1;
        folds.forEach((f) => {
          const midX = (f.x0 + f.x1) / 2;
          paths += `<path d="M ${f.x0} 0 Q ${midX} ${f.cy} ${f.x1} 0" fill="none" stroke-width="0.9" vector-effect="non-scaling-stroke"/>`;
          const count = f.colors.length;
          f.colors.forEach((c, idx) => {
            const t = (idx + 0.5) / count;
            const xPct = (1 - t) * (1 - t) * f.x0 + 2 * (1 - t) * t * midX + t * t * f.x1;
            const yPct = 2 * (1 - t) * t * f.cy;
            const w = idx % 2 === 0 ? 8 : 7.5;
            const rot = ((idx * 17) % 24) - 12;
            const svg = c === 'y' ? gendaYellowSvg : gendaOrangeSvg;
            flowers += `<div class="ny-genda" style="left:${xPct.toFixed(1)}%;top:${yPct.toFixed(1)}%;width:${w}px;height:${w}px;--r:${rot}deg;z-index:${z++};">${svg}</div>`;
          });
        });
        return `<svg class="ny-toran-string" viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${paths}</svg>${flowers}`;
      }

      const toranFolds = [
        { x0: 0,    x1: 33.3, cy: 128, colors: ['o','y','o','y','o','y'] },
        { x0: 33.3, x1: 66.7, cy: 152, colors: ['o','o','y','y','o','o','y'] },
        { x0: 66.7, x1: 100,  cy: 128, colors: ['y','o','y','o','y','o'] }
      ];

      // 2 vertical tiered ladis per side + 3 scalloped toran folds across the top
      const ladisHtml = `
        <div class="ny-toran" aria-hidden="true">${buildToranFolds(toranFolds)}</div>
        <div class="ny-ladi ny-ladi--l1" aria-hidden="true">${buildGendaLadi(12, ['o','o','o','y','y','y','o','o','o','y','y','o'], 6)}</div>
        <div class="ny-ladi ny-ladi--l2" aria-hidden="true">${buildGendaLadi(7,  ['y','y','o','o','o','y','y'], -5)}</div>
        <div class="ny-ladi ny-ladi--r1" aria-hidden="true">${buildGendaLadi(12, ['y','y','y','o','o','o','y','y','y','o','o','y'], -6)}</div>
        <div class="ny-ladi ny-ladi--r2" aria-hidden="true">${buildGendaLadi(7,  ['o','o','y','y','y','o','o'], 5)}</div>
      `;

      nyOverlay.innerHTML = `
        ${ladisHtml}
        <div class="ny-title-row">
          <div class="ny-title">${nyTitleText}</div>
        </div>
        <div class="ny-subtitle">${nyWishText}</div>
        ${nyTimingHtml}
        <div class="ny-status ny-status--${statusClass}">
          ${statusMessage} ${statusIcon} <span class="ny-time-info">${timeInfoMessage}</span>
        </div>
      `;
      setActiveOverlay('ny-overlay', 'ny-note');

    } else if (isInfoDayToday && homeItemElement) {
      // Info day card, informational overlay with normal business status
      if (statusElement) statusElement.style.display = 'none';
      if (timeInfoElement) timeInfoElement.style.display = 'none';
      if (festiveNoteElement) festiveNoteElement.style.display = 'none';

      let infoOverlay = document.getElementById('info-day-overlay');
      if (!infoOverlay) {
        infoOverlay = document.createElement('div');
        infoOverlay.id = 'info-day-overlay';
        homeItemElement.insertBefore(infoOverlay, businessHoursBox);
      }

      const infoStatusColor = statusClass === 'open' ? '#1db280' : statusClass === 'soon' ? '#e6a000' : '#cc3333';

      infoOverlay.innerHTML = `
        <div class="info-watermark-cross"><svg viewBox="0 0 70 70" xmlns="http://www.w3.org/2000/svg"><rect x="25" y="5" width="20" height="60" rx="4" fill="#22c55e"/><rect x="5" y="25" width="60" height="20" rx="4" fill="#22c55e"/></svg></div>
        <div class="info-title">${activeInfoDay.title}</div>
        <div class="info-message">${activeInfoDay.message}</div>
        <div class="info-status-badge" style="color:${infoStatusColor};">
          ${statusMessage} ${statusIcon} <span style="color:#64748b;font-weight:500;font-size:0.79rem;">${timeInfoMessage}</span>
        </div>
      `;
      setActiveOverlay('info-day-overlay', 'info-day-note');

    } else {
      // Normal day, restore everything
      setActiveOverlay(null, null);

      if (festiveNoteElement) {
        festiveNoteElement.innerText = festiveNote || '';
        festiveNoteElement.style.display = festiveNote ? 'block' : 'none';
      }

      if (statusElement) statusElement.style.display = '';
      if (timeInfoElement) timeInfoElement.style.display = '';
      if (statusElement && timeInfoElement) {
        statusElement.innerHTML = `${statusMessage} ${statusIcon}`;
        timeInfoElement.innerText = timeInfoMessage;
        statusElement.className = statusClass;
        timeInfoElement.className = 'time-info';
      }
    }

    // 📌 Tomorrow holiday advance notice
    let tomorrowNotice = document.getElementById('tomorrow-notice');
    if (isHolidayTomorrow && !isHolidayToday) {
      if (!tomorrowNotice && homeItemElement) {
        tomorrowNotice = document.createElement('div');
        tomorrowNotice.id = 'tomorrow-notice';
        tomorrowNotice.className = 'tomorrow-notice';
        homeItemElement.appendChild(tomorrowNotice);
      }
      if (tomorrowNotice) {
        const holiNoticeText = tr('tomorrowHoli', null, 'We will remain closed tomorrow on the occasion of Holi.');
        tomorrowNotice.innerHTML = `<span class="tn-label"><i class="fa-solid fa-info-circle"></i></span> ${holiNoticeText}`;
        tomorrowNotice.style.display = 'block';
      }
    } else {
      if (tomorrowNotice) tomorrowNotice.style.display = 'none';
    }

    // 🏠 Border Color on Home Item
    if (homeItemElement) {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDiwaliToday) {
        homeItemElement.style.borderColor = isDark ? '#b47d00' : '#ffb300';
      } else if (isKarwachauthToday) {
        homeItemElement.style.borderColor = isDark ? '#8a1c1c' : '#b71c1c';
      } else if (isRakhiToday) {
        homeItemElement.style.borderColor = isDark ? '#a83c00' : '#e65100';
      } else if (isNewYearToday) {
        homeItemElement.style.borderColor = isDark ? '#9a6d20' : '#f59e0b';
      } else if (isInfoDayToday) {
        homeItemElement.style.borderColor = isDark ? '#1d4ed8' : '#2563eb';
      } else if (isHolidayToday) {
        homeItemElement.style.borderColor = isDark ? '#991b1b' : '#ff0000';
      } else {
        homeItemElement.style.borderColor = statusClass === 'open'
          ? (isDark ? '#176b54' : '#1db280')
          : statusClass === 'soon'
            ? (isDark ? '#a16207' : '#ffa500')
            : (isDark ? '#991b1b' : '#ff0000');
      }
    }

    // 🎀 Festive Top Header Decoration (runs on all pages with .header)
    // Header shows for New Year week (Jan 1–7); business hours card shows on Jan 1 only
    const isNewYearHeaderActive = isNewYearToday || newYearHeaderDates.some(d => matchesDate(now, d));
    const headerFestival = isNewYearHeaderActive ? 'newYear' : festiveNote;
    const displayYearForHeader = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
    updateHeaderDecoration(headerFestival, displayYearForHeader);
  } // End of updateBusinessStatus

  // Clean flat 2D marigold SVGs shared by header decoration (matte in dark mode)
  const HEADER_GENDA_ORANGE = `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M10 1 C11.4 1, 12.4 2.1, 12.1 3.4 C13.4 2.6, 15 3.1, 15.2 4.5 C16.6 4.4, 17.6 5.5, 17.2 6.8 C18.5 7.4, 18.8 8.9, 17.9 10 C18.8 11.1, 18.5 12.6, 17.2 13.2 C17.6 14.5, 16.6 15.6, 15.2 15.5 C15 16.9, 13.4 17.4, 12.1 16.6 C12.4 17.9, 11.4 19, 10 19 C8.6 19, 7.6 17.9, 7.9 16.6 C6.6 17.4, 5 16.9, 4.8 15.5 C3.4 15.6, 2.4 14.5, 2.8 13.2 C1.5 12.6, 1.2 11.1, 2.1 10 C1.2 8.9, 1.5 7.4, 2.8 6.8 C2.4 5.5, 3.4 4.4, 4.8 4.5 C5 3.1, 6.6 2.6, 7.9 3.4 C7.6 2.1, 8.6 1, 10 1 Z" fill="var(--ny-go-outer, #ea580c)"/>
    <circle cx="10" cy="10" r="4.6" fill="var(--ny-go-mid, #f97316)"/>
    <circle cx="10" cy="10" r="1.9" fill="var(--ny-go-core, #c2410c)"/>
  </svg>`;
  const HEADER_GENDA_YELLOW = `<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M10 1 C11.4 1, 12.4 2.1, 12.1 3.4 C13.4 2.6, 15 3.1, 15.2 4.5 C16.6 4.4, 17.6 5.5, 17.2 6.8 C18.5 7.4, 18.8 8.9, 17.9 10 C18.8 11.1, 18.5 12.6, 17.2 13.2 C17.6 14.5, 16.6 15.6, 15.2 15.5 C15 16.9, 13.4 17.4, 12.1 16.6 C12.4 17.9, 11.4 19, 10 19 C8.6 19, 7.6 17.9, 7.9 16.6 C6.6 17.4, 5 16.9, 4.8 15.5 C3.4 15.6, 2.4 14.5, 2.8 13.2 C1.5 12.6, 1.2 11.1, 2.1 10 C1.2 8.9, 1.5 7.4, 2.8 6.8 C2.4 5.5, 3.4 4.4, 4.8 4.5 C5 3.1, 6.6 2.6, 7.9 3.4 C7.6 2.1, 8.6 1, 10 1 Z" fill="var(--ny-gy-outer, #eab308)"/>
    <circle cx="10" cy="10" r="4.6" fill="var(--ny-gy-mid, #facc15)"/>
    <circle cx="10" cy="10" r="1.9" fill="var(--ny-gy-core, #b45309)"/>
  </svg>`;

  function ensureSamarkanFont() {
    if (document.getElementById('samarkan-font-link')) return;
    const link = document.createElement('link');
    link.id = 'samarkan-font-link';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.cdnfonts.com/css/samarkan';
    document.head.appendChild(link);
  }

  let lastHeaderDecorKey = '';
  let lastHeaderFestival = '';
  let lastHeaderYear = '';

  function updateHeaderDecoration(activeFestival, displayYear) {
    const header = document.querySelector('.header');
    if (!header) return;

    const yearText = displayYear || lastHeaderYear || (new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear());
    lastHeaderFestival = activeFestival || '';
    lastHeaderYear = yearText;
    header.classList.toggle('header-festive-ny', activeFestival === 'newYear');

    let decor = document.getElementById('header-festive-decor');
    if (activeFestival !== 'newYear') {
      if (decor) decor.remove();
      lastHeaderDecorKey = '';
      return;
    }

    ensureSamarkanFont();

    if (!decor) {
      decor = document.createElement('div');
      decor.id = 'header-festive-decor';
      decor.setAttribute('aria-hidden', 'true');
      header.insertBefore(decor, header.firstChild);
    }

    const innerWidth = Math.max(200, header.clientWidth - 20);
    const foldCount = Math.max(3, Math.round(innerWidth / 115));
    const isWide = header.clientWidth >= 768;
    const renderKey = `${activeFestival}:${foldCount}:${isWide ? 'w' : 'n'}:${yearText}`;
    if (renderKey === lastHeaderDecorKey) return;
    lastHeaderDecorKey = renderKey;

    const foldWidth = 100 / foldCount;
    let paths = '';
    let flowers = '';
    let z = 1;

    for (let i = 0; i < foldCount; i++) {
      const x0 = i * foldWidth;
      const x1 = (i + 1) * foldWidth;
      const midX = (x0 + x1) / 2;
      const cy = i % 2 === 0 ? 132 : 148;
      paths += `<path d="M ${x0.toFixed(2)} 0 Q ${midX.toFixed(2)} ${cy} ${x1.toFixed(2)} 0" fill="none" stroke-width="0.85" vector-effect="non-scaling-stroke"/>`;

      const fCount = 10;
      for (let j = 0; j < fCount; j++) {
        const t = (j + 0.5) / fCount;
        const xPct = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * midX + t * t * x1;
        const yPct = 2 * (1 - t) * t * cy;
        const isYellow = (i + j) % 2 === 1;
        const w = j % 2 === 0 ? 7 : 6.5;
        const rot = (((i * 7 + j * 13) % 24) - 12);
        flowers += `<div class="ny-genda" style="left:${xPct.toFixed(2)}%;top:${yPct.toFixed(1)}%;width:${w}px;height:${w}px;--r:${rot}deg;z-index:${z++};">${isYellow ? HEADER_GENDA_YELLOW : HEADER_GENDA_ORANGE}</div>`;
      }
    }

    const buildHeaderSideLadi = (colors, tailRot) => {
      const step = 80 / (colors.length - 1);
      return colors.map((c, idx) => {
        const top = Math.round(10 + idx * step);
        const w = idx % 2 === 0 ? 7 : 6.5;
        const rot = ((idx * 11) % 20) - 10;
        return `<div class="ny-genda" style="top:${top}%;width:${w}px;height:${w}px;--r:${rot}deg;z-index:${idx + 1};">${c === 'y' ? HEADER_GENDA_YELLOW : HEADER_GENDA_ORANGE}</div>`;
      }).join('') + `<div class="ny-sutli-tail" style="--r:${tailRot}deg;"></div>`;
    };

    // Extra straight hanging ladis across the open sides on tablet/desktop
    let extraLadisHtml = '';
    if (isWide) {
      extraLadisHtml = `
        <div class="header-ny-ladi header-ny-ladi--mid" style="left:14%;">${buildHeaderSideLadi(['o','o','y','y','o'], 5)}</div>
        <div class="header-ny-ladi header-ny-ladi--short" style="left:26%;">${buildHeaderSideLadi(['y','o','y','o'], -4)}</div>
        <div class="header-ny-ladi header-ny-ladi--short" style="right:26%;">${buildHeaderSideLadi(['o','y','o','y'], 4)}</div>
        <div class="header-ny-ladi header-ny-ladi--mid" style="right:14%;">${buildHeaderSideLadi(['y','y','o','o','y'], -5)}</div>
      `;
    }

    decor.innerHTML = `
      <div class="header-ny-toran">
        <svg class="ny-toran-string" viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${paths}</svg>
        ${flowers}
      </div>
      <div class="header-ny-ladi header-ny-ladi--l1">${buildHeaderSideLadi(['o','o','y','y','o','y','o'], 5)}</div>
      <div class="header-ny-ladi header-ny-ladi--l2">${buildHeaderSideLadi(['y','y','o','o','y'], -5)}</div>
      <div class="header-ny-ladi header-ny-ladi--r1">${buildHeaderSideLadi(['y','y','o','o','y','o','y'], -5)}</div>
      <div class="header-ny-ladi header-ny-ladi--r2">${buildHeaderSideLadi(['o','o','y','y','o'], 5)}</div>
      ${extraLadisHtml}
      <span class="header-ny-tag">${yearText}</span>
    `;
  }

  let headerResizeRaf = 0;
  window.addEventListener('resize', () => {
    if (lastHeaderFestival !== 'newYear' || headerResizeRaf) return;
    headerResizeRaf = requestAnimationFrame(() => {
      headerResizeRaf = 0;
      updateHeaderDecoration(lastHeaderFestival);
    });
  });

  // Initial call and set interval
  updateBusinessStatus();
  setInterval(updateBusinessStatus, 60000);

  // =============================
  // 📅 Weekly Hours Dropdown Animation
  // =============================
  const weeklyHoursList = document.getElementById('weekly-hours-list');
  function renderWeeklyHoursList() {
    if (!weeklyHoursList) return;
    const monSat = window.CC_I18N ? window.CC_I18N.t('weeklyMonSat') : 'Mon - Sat : 9 am - 10 pm';
    const sun = window.CC_I18N ? window.CC_I18N.t('weeklySun') : 'Sunday : 9 am - 2 pm';
    weeklyHoursList.innerHTML = `<li>${monSat}</li><li>${sun}</li>`;
  }
  renderWeeklyHoursList();

  document.addEventListener('cc:langchange', () => {
    updateBusinessStatus();
    renderWeeklyHoursList();
  });
  document.addEventListener('cc:themechange', updateBusinessStatus);

  const businessHoursElement = document.getElementById('business-hours');
  const weeklyHoursElement = document.getElementById('weekly-hours');
  const toggleIcon = document.getElementById('toggle-hours');

  if (businessHoursElement && weeklyHoursElement) {
    businessHoursElement.addEventListener('click', () => {
      const answer = weeklyHoursElement;

      if (answer.classList.contains('show')) {
        // Closing
        answer.style.height = answer.scrollHeight + "px";
        requestAnimationFrame(() => {
          answer.style.height = "0px";
          answer.style.opacity = "0";
          answer.style.paddingBottom = "0px";
          answer.style.marginTop = "0px";
        });
        answer.addEventListener('transitionend', () => {
          answer.classList.remove('show');
          answer.style.height = "";
        }, { once: true });

      } else {
        // Opening
        answer.classList.add('show');
        answer.style.height = "0px";
        answer.style.opacity = "0";
        answer.style.paddingBottom = "0px";
        answer.style.marginTop = "0px";

        requestAnimationFrame(() => {
          answer.style.height = answer.scrollHeight + "px";
          answer.style.opacity = "1";
          answer.style.paddingBottom = "16px";
          answer.style.marginTop = "12px";
        });

        answer.addEventListener('transitionend', () => {
          if (answer.classList.contains('show')) {
            answer.style.height = "auto";
          }
        }, { once: true });
      }

      businessHoursElement.classList.toggle('active');
      if (toggleIcon) toggleIcon.classList.toggle('rotated');
    });
  }


  // ================= FULLSCREEN GALLERY =================
  const galleryImages = document.querySelectorAll('.gallery-image');
  const carousel = document.querySelector('.fullscreen-carousel');
  const carouselContainer = document.querySelector('.carousel-container');
  const carouselTag = document.querySelector('.carousel-tag');
  const carouselIndex = document.querySelector('.carousel-index');
  const exitBtn = document.querySelector('.carousel-exit');
  const shareBtn = document.querySelector('.carousel-share');
  const filterButtonsCarousel = document.querySelectorAll('.carousel-filter');

  // Populate dynamic photo counts on both page filter bar & carousel tabs
  if (galleryItems.length) {
    const categoryCounts = { all: galleryItems.length };
    galleryItems.forEach(item => {
      const cat = item.dataset.category;
      if (cat) categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });
    document.querySelectorAll('.filter-button, .carousel-filter').forEach(btn => {
      const countEl = btn.querySelector('.filter-count');
      const filterKey = btn.dataset.filter;
      if (countEl && filterKey && categoryCounts[filterKey] !== undefined) {
        countEl.textContent = `(${categoryCounts[filterKey]})`;
      }
    });
  }

  // Lazy-load gallery thumbnails that use data-bg
  if (galleryImages.length && 'IntersectionObserver' in window) {
    const galleryObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const bg = el.dataset.bg;
        if (bg && !el.style.backgroundImage) {
          el.style.backgroundImage = `url("${bg}")`;
        }
        observer.unobserve(el);
      });
    }, { rootMargin: '300px 0px', threshold: 0.01 });

    galleryImages.forEach(img => {
      if (img.dataset.bg) galleryObserver.observe(img);
    });
  }

  if (carousel && carouselContainer && galleryImages.length) {
    let slides = [], slidesFiltered = [], currentIndex = 0;
    let startX = 0, isDragging = false;
    let swipeSuppressClick = false;

    function extractBgUrl(el) {
      if (el.dataset.bg) return el.dataset.bg;
      return el.style.backgroundImage.replace(/^url\(["']?/, '').replace(/["']?\)$/, '');
    }

    function buildSlides() {
      slides = [];
      const orderedImgs = document.querySelectorAll('.gallery-image');
      orderedImgs.forEach((img) => {
        const src = extractBgUrl(img);
        const tag = img.closest('.gallery-item')?.dataset.category || "All";
        slides.push({ src, tag, el: img });
      });
      slidesFiltered = slides;
    }

    function setCarouselFilter(selectedFilter, initialIndex = 0) {
      filterButtonsCarousel.forEach(b => {
        const isActive = b.dataset.filter === selectedFilter;
        b.classList.toggle('active', isActive);
        if (isActive) {
          b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });
      slidesFiltered = selectedFilter === "all" ? slides : slides.filter(s => s.tag === selectedFilter);
      currentIndex = Math.max(0, Math.min(initialIndex, slidesFiltered.length - 1));
      renderSlides();
    }

    function renderSlides() {
      carouselContainer.innerHTML = slidesFiltered.map(slide =>
        `<div class="carousel-slide"><img src="${slide.src}" alt="City Chemist ${slide.tag}" /></div>`
      ).join('');
      updateCarouselPosition(false);
      updateCarouselUI();
    }

    function openCarousel(clickedImg) {
      buildSlides();
      const activePageFilter = document.querySelector('.filter-button.active')?.dataset.filter || 'all';
      if (activePageFilter === 'all') {
        const idx = slides.findIndex(s => s.el === clickedImg);
        setCarouselFilter('all', idx >= 0 ? idx : 0);
      } else {
        const filteredSlides = slides.filter(s => s.tag === activePageFilter);
        const idxInFiltered = filteredSlides.findIndex(s => s.el === clickedImg);
        setCarouselFilter(activePageFilter, idxInFiltered >= 0 ? idxInFiltered : 0);
      }
      carousel.classList.add('visible');
      document.body.style.overflow = 'hidden';
    }

    const carouselStage = document.querySelector('.carousel-stage');

    function syncStageHeight() {
      if (!carouselStage) return;
      const activeImg = carouselContainer.children[currentIndex]?.querySelector('img');
      if (!activeImg) return;
      const apply = () => {
        const h = activeImg.getBoundingClientRect().height;
        if (h > 0) carouselStage.style.height = `${h}px`;
      };
      if (activeImg.complete) {
        requestAnimationFrame(apply);
      } else {
        activeImg.addEventListener('load', apply, { once: true });
      }
    }

    function updateCarouselPosition(animate = true) {
      carouselContainer.style.transition = animate ? 'transform 0.35s ease' : 'none';
      carouselContainer.style.transform = `translateX(-${currentIndex * 100}vw)`;
      syncStageHeight();
    }

    function updateCarouselUI() {
      if (!slidesFiltered.length) return;
      const current = slidesFiltered[currentIndex];
      const rawTag = current?.tag || "";
      const tagMap = window.CC_I18N && window.CC_I18N.t('carouselTags');
      if (carouselTag) carouselTag.textContent = (tagMap && tagMap[rawTag]) || rawTag;
      if (carouselIndex) carouselIndex.textContent = `${currentIndex + 1} / ${slidesFiltered.length}`;
    }

    function nextSlide() {
      if (!slidesFiltered.length) return;
      currentIndex = (currentIndex + 1) % slidesFiltered.length;
      updateCarouselPosition();
      updateCarouselUI();
    }

    function prevSlide() {
      if (!slidesFiltered.length) return;
      currentIndex = (currentIndex - 1 + slidesFiltered.length) % slidesFiltered.length;
      updateCarouselPosition();
      updateCarouselUI();
    }

    const prevArrow = document.querySelector('.carousel-prev');
    const nextArrow = document.querySelector('.carousel-next');
    prevArrow?.addEventListener('click', prevSlide);
    nextArrow?.addEventListener('click', nextSlide);

    buildSlides();

    galleryImages.forEach((img) => {
      img.addEventListener('click', () => {
        if (swipeSuppressClick) return;
        openCarousel(img);
      });
    });

    // Open specific photo when navigated from Home / About (?img=...)
    const requestedImg = new URLSearchParams(window.location.search).get('img');
    if (requestedImg && slides.length) {
      const targetSlide = slides.find(s => s.src === requestedImg) || slides[0];
      openCarousel(targetSlide.el);
    }

    exitBtn?.addEventListener('click', () => {
      carousel.classList.remove('visible');
      document.body.style.overflow = 'auto';
    });

    shareBtn?.addEventListener('click', async () => {
      const current = slidesFiltered[currentIndex];
      const shareUrl = current ? new URL(current.src, window.location.href).href : window.location.href;
      try {
        if (navigator.share) {
          await navigator.share({ title: 'City Chemist Dehradun', url: shareUrl });
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(shareUrl);
          const icon = shareBtn.querySelector('i');
          if (icon) {
            icon.className = 'fa-solid fa-check';
            setTimeout(() => { icon.className = 'fa-regular fa-share-from-square'; }, 1500);
          }
        }
      } catch (_) {
        // User cancelled share dialog
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!carousel.classList.contains('visible')) return;
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'Escape') exitBtn?.click();
    });

    function beginDrag(clientX) {
      startX = clientX;
      isDragging = true;
      carouselContainer.style.transition = 'none';
    }

    function moveDrag(clientX) {
      if (!isDragging) return;
      const moveX = clientX - startX;
      if (Math.abs(moveX) > 10) {
        swipeSuppressClick = true;
      }
      carouselContainer.style.transform = `translateX(calc(-${currentIndex * 100}vw + ${moveX}px))`;
    }

    function endDrag(clientX) {
      if (!isDragging) return;
      isDragging = false;
      const deltaX = clientX - startX;
      if (deltaX > 50) prevSlide();
      else if (deltaX < -50) nextSlide();
      else updateCarouselPosition();
      setTimeout(() => { swipeSuppressClick = false; }, 200);
    }

    carouselContainer.addEventListener('touchstart', e => beginDrag(e.touches[0].clientX), { passive: true });
    carouselContainer.addEventListener('touchmove', e => moveDrag(e.touches[0].clientX), { passive: true });
    carouselContainer.addEventListener('touchend', e => endDrag(e.changedTouches[0].clientX));

    carouselContainer.addEventListener('mousedown', e => beginDrag(e.clientX));
    window.addEventListener('mousemove', e => moveDrag(e.clientX));
    window.addEventListener('mouseup', e => endDrag(e.clientX));

    filterButtonsCarousel.forEach(btn => {
      btn.addEventListener('click', () => {
        setCarouselFilter(btn.dataset.filter, 0);
      });
    });

    document.addEventListener('cc:langchange', updateCarouselUI);
  }

  // ================= REVIEWS CAROUSEL & MOBILE AUTO-SCROLL =================
  const reviewsSection = document.getElementById('reviews');
  const reviewsGrid = document.querySelector('.reviews-grid');
  const reviewItems = Array.from(document.querySelectorAll('.review-item'));

  if (reviewsSection && reviewsGrid && reviewItems.length) {
    // Pin Amit Negi first, then sort remaining reviews longest-first by full text length
    reviewItems.sort((a, b) => {
      const aName = (a.querySelector('.review-name')?.textContent || '').trim().toLowerCase();
      const bName = (b.querySelector('.review-name')?.textContent || '').trim().toLowerCase();
      const aIsPinned = aName === 'amit negi';
      const bIsPinned = bName === 'amit negi';
      if (aIsPinned !== bIsPinned) return aIsPinned ? -1 : 1;
      const aLen = (a.querySelector('.review-text')?.textContent || '').replace(/\s+/g, ' ').trim().length;
      const bLen = (b.querySelector('.review-text')?.textContent || '').replace(/\s+/g, ' ').trim().length;
      return bLen - aLen;
    });
    reviewItems.forEach(item => reviewsGrid.appendChild(item));
    // Reset horizontal scroll to the first (pinned Amit Negi) card without smooth animation
    reviewsGrid.style.scrollBehavior = 'auto';
    reviewsGrid.scrollLeft = 0;
    reviewsGrid.style.scrollBehavior = '';

    const REVIEW_WORD_LIMIT = 52;
    let activeReviewModal = null;

    function getReviewUiStrings() {
      const isHi = window.CC_I18N && window.CC_I18N.getLang() === 'hi';
      return {
        readMore: isHi ? 'और पढ़ें' : 'Read more',
        close: isHi ? 'समीक्षा बंद करें' : 'Close review'
      };
    }

    function applyReviewTruncation() {
      const ui = getReviewUiStrings();
      reviewItems.forEach(item => {
        const textEl = item.querySelector('.review-text');
        if (!textEl) return;
        if (!textEl.dataset.fullText) {
          textEl.dataset.fullText = textEl.textContent.replace(/\s+/g, ' ').trim();
        }
        const fullText = textEl.dataset.fullText;
        const words = fullText.split(/\s+/).filter(Boolean);
        if (words.length > REVIEW_WORD_LIMIT) {
          const truncated = words.slice(0, REVIEW_WORD_LIMIT).join(' ');
          textEl.textContent = `${truncated}... `;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'review-read-more';
          btn.textContent = ui.readMore;
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openReviewModal(item);
          });
          textEl.appendChild(btn);
        }
      });
    }

    async function closeReviewModal(dialog) {
      if (!dialog || !dialog.open || dialog.hasAttribute('data-closing')) return;
      const supportsTopExit = Boolean(
        window.CSS?.supports?.('overlay', 'auto') &&
        window.CSS?.supports?.('transition-behavior', 'allow-discrete')
      );
      if (!supportsTopExit) {
        dialog.setAttribute('data-closing', '');
        const anims = typeof dialog.getAnimations === 'function' ? dialog.getAnimations({ subtree: true }) : [];
        if (anims.length) {
          await Promise.race([
            Promise.allSettled(anims.map(a => a.finished)),
            new Promise(r => setTimeout(r, 600))
          ]);
        }
        if (!dialog.hasAttribute('data-closing')) return;
        dialog.removeAttribute('data-closing');
      }
      if (dialog.open) dialog.close();
    }

    function openReviewModal(item) {
      if (activeReviewModal) return;
      const ui = getReviewUiStrings();
      const headerEl = item.querySelector('.review-header');
      const avatarEl = headerEl ? headerEl.querySelector('.profile-pic, .review-avatar') : null;
      const nameText = item.querySelector('.review-name')?.textContent.trim() || 'Customer';
      const starsHtml = item.querySelector('.stars')?.innerHTML || '';
      const fullText = item.querySelector('.review-text')?.dataset.fullText || '';

      const dialog = document.createElement('dialog');
      dialog.className = 'cc-review-modal';
      dialog.setAttribute('aria-labelledby', 'cc-review-modal-name');
      dialog.setAttribute('closedby', 'any');

      const avatarHtml = avatarEl ? avatarEl.outerHTML : `<div class="review-avatar" aria-hidden="true">${nameText.charAt(0).toUpperCase()}</div>`;

      dialog.innerHTML = `
        <div class="cc-review-modal-card">
          <button type="button" class="cc-review-modal-close" aria-label="${ui.close}" autofocus>
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
          <div class="cc-review-modal-header">
            <div class="cc-review-modal-pfp">${avatarHtml}</div>
            <div class="cc-review-modal-meta">
              <h1 id="cc-review-modal-name" class="cc-review-modal-name"></h1>
              <div class="stars cc-review-modal-stars">${starsHtml}</div>
            </div>
          </div>
          <div class="cc-review-modal-body">
            <i class="fa-solid fa-quote-left cc-review-modal-quote" aria-hidden="true"></i>
            <p class="cc-review-modal-text"></p>
          </div>
        </div>
      `;

      dialog.querySelector('.cc-review-modal-name').textContent = nameText;
      dialog.querySelector('.cc-review-modal-text').textContent = fullText;

      dialog.querySelector('.cc-review-modal-close')?.addEventListener('click', () => {
        closeReviewModal(dialog);
      });

      dialog.addEventListener('cancel', (e) => {
        e.preventDefault();
        closeReviewModal(dialog);
      });

      if (!('closedBy' in HTMLDialogElement.prototype)) {
        const outside = (e) => {
          const r = dialog.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e)) closeReviewModal(dialog);
          pressedOutside = false;
        });
      }

      stopAutoReviews();
      activeReviewModal = dialog;

      dialog.addEventListener('close', () => {
        dialog.returnValue = '';
        activeReviewModal = null;
        if (isReviewsVisible && isMobileAutoScrollEnabled()) {
          activateReview(activeReviewIdx, false);
        }
        setTimeout(() => {
          if (!dialog.open && dialog.isConnected) dialog.remove();
        }, 420);
      });

      document.body.appendChild(dialog);
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }

    function syncReviewsGridHeight() {
      const gridLeft = reviewsGrid.scrollLeft;
      const gridRight = gridLeft + reviewsGrid.clientWidth;
      let maxVisibleH = 0;

      reviewItems.forEach(item => {
        const left = item.offsetLeft;
        const right = left + item.offsetWidth;
        const overlap = Math.min(right, gridRight) - Math.max(left, gridLeft);
        if (overlap > item.offsetWidth * 0.25) {
          maxVisibleH = Math.max(maxVisibleH, item.offsetHeight);
        }
      });

      if (!maxVisibleH && reviewItems[activeReviewIdx]) {
        maxVisibleH = reviewItems[activeReviewIdx].offsetHeight;
      }

      if (maxVisibleH > 0) {
        reviewsGrid.style.height = `${maxVisibleH + 24}px`;
      }
    }

    applyReviewTruncation();
    requestAnimationFrame(syncReviewsGridHeight);
    window.addEventListener('load', syncReviewsGridHeight);
    document.addEventListener('cc:langchange', () => {
      applyReviewTruncation();
      requestAnimationFrame(syncReviewsGridHeight);
    });

    reviewItems.forEach(item => {
      if (!item.querySelector('.review-progress-bar')) {
        const bar = document.createElement('div');
        bar.className = 'review-progress-bar';
        bar.setAttribute('aria-hidden', 'true');
        item.appendChild(bar);
      }
    });

    // Add clean prev/next scroll buttons for tablet & desktop
    if (!reviewsSection.querySelector('.reviews-nav')) {
      const nav = document.createElement('div');
      nav.className = 'reviews-nav';
      nav.innerHTML = `
        <button type="button" class="reviews-nav-btn reviews-prev" aria-label="Previous reviews">
          <i class="fa-regular fa-angle-left"></i>
        </button>
        <button type="button" class="reviews-nav-btn reviews-next" aria-label="Next reviews">
          <i class="fa-regular fa-angle-right"></i>
        </button>
      `;
      reviewsGrid.insertAdjacentElement('afterend', nav);

      const stepScroll = (dir) => {
        const cardW = reviewItems[0].getBoundingClientRect().width + 16;
        const visibleCount = Math.max(1, Math.floor(reviewsGrid.clientWidth / cardW));
        reviewsGrid.scrollBy({ left: dir * cardW * visibleCount, behavior: 'smooth' });
      };
      nav.querySelector('.reviews-prev')?.addEventListener('click', () => stepScroll(-1));
      nav.querySelector('.reviews-next')?.addEventListener('click', () => stepScroll(1));
    }

    let activeReviewIdx = 0;
    let reviewTimer = null;
    let isReviewsVisible = false;
    let isProgrammaticScroll = false;
    let scrollSyncTimer = null;

    function isMobileAutoScrollEnabled() {
      return window.innerWidth < 768;
    }

    function getReviewDuration(item) {
      const text = item.querySelector('.review-text')?.textContent.trim() || '';
      return Math.min(16000, Math.max(4000, 3200 + text.length * 28));
    }

    function clearReviewTimer() {
      clearTimeout(reviewTimer);
      reviewTimer = null;
    }

    function stopAutoReviews() {
      clearReviewTimer();
      reviewItems.forEach(el => el.classList.remove('is-active-review'));
    }

    function scrollReviewIntoView(idx) {
      const target = reviewItems[idx];
      if (!target) return;
      isProgrammaticScroll = true;
      const gridRect = reviewsGrid.getBoundingClientRect();
      const itemRect = target.getBoundingClientRect();
      const targetLeft = reviewsGrid.scrollLeft + (itemRect.left - gridRect.left) - (gridRect.width - itemRect.width) / 2;

      reviewsGrid.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth'
      });
      setTimeout(() => { isProgrammaticScroll = false; }, 550);
    }

    function activateReview(idx, shouldScroll = true) {
      clearReviewTimer();
      if (!isMobileAutoScrollEnabled() || !isReviewsVisible) {
        stopAutoReviews();
        return;
      }

      activeReviewIdx = ((idx % reviewItems.length) + reviewItems.length) % reviewItems.length;
      const item = reviewItems[activeReviewIdx];
      const duration = getReviewDuration(item);

      reviewItems.forEach(el => el.classList.remove('is-active-review'));
      void item.offsetWidth;
      item.style.setProperty('--review-duration', `${duration}ms`);
      item.classList.add('is-active-review');

      if (shouldScroll) {
        scrollReviewIntoView(activeReviewIdx);
      }
      syncReviewsGridHeight();

      reviewTimer = setTimeout(() => {
        activateReview(activeReviewIdx + 1, true);
      }, duration);
    }

    let heightSyncTimer = null;
    reviewsGrid.addEventListener('scroll', () => {
      clearTimeout(heightSyncTimer);
      heightSyncTimer = setTimeout(syncReviewsGridHeight, 75);

      if (isProgrammaticScroll || !isMobileAutoScrollEnabled()) return;
      clearTimeout(scrollSyncTimer);
      scrollSyncTimer = setTimeout(() => {
        const gridCenter = reviewsGrid.scrollLeft + reviewsGrid.clientWidth / 2;
        let closestIdx = activeReviewIdx;
        let minDist = Infinity;
        reviewItems.forEach((item, idx) => {
          const itemCenter = item.offsetLeft + item.offsetWidth / 2;
          const dist = Math.abs(gridCenter - itemCenter);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        });
        if (closestIdx !== activeReviewIdx) {
          activateReview(closestIdx, false);
        }
      }, 160);
    }, { passive: true });

    window.addEventListener('resize', () => {
      syncReviewsGridHeight();
      if (!isMobileAutoScrollEnabled()) {
        stopAutoReviews();
      } else if (isReviewsVisible && !reviewTimer) {
        activateReview(activeReviewIdx, false);
      }
    });

    if ('IntersectionObserver' in window) {
      const reviewsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isReviewsVisible = entry.isIntersecting;
          if (isReviewsVisible && isMobileAutoScrollEnabled()) {
            activateReview(activeReviewIdx, false);
          } else {
            stopAutoReviews();
          }
        });
      }, { threshold: 0.25 });
      reviewsObserver.observe(reviewsSection);
    }
  }

});
