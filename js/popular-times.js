/**
 * Popular Times interactive chart for City Chemist home/index pages.
 * Uses IST (Asia/Kolkata) consistently across days, hours, and festival overrides.
 */
(function () {
  'use strict';

  const cfg = window.CITY_CHEMIST_CONFIG;
  if (!cfg) return;

  const chartEl = document.querySelector('.chart');
  const lineIndicator = document.getElementById('lineIndicator');
  const barInfo = document.getElementById('barInfo');
  const customDropdown = document.querySelector('.custom-dropdown');
  if (!chartEl || !lineIndicator || !barInfo || !customDropdown) return;

  const bars = chartEl.querySelectorAll('.bar');
  const selectedDayEl = customDropdown.querySelector('.selected-day');
  const optionsListEl = customDropdown.querySelector('.dropdown-options');
  const allOptions = optionsListEl.querySelectorAll('li');

  const { dataByDay, baseHour, days } = cfg.popularTimes;
  const { festivals, holidays, sundayHours, getIstNow, matchesDate } = cfg;
  let lastShownBar = null;

  function formatHour(h24, precise = false) {
    const period = h24 >= 12 ? 'PM' : 'AM';
    const hour = ((h24 + 11) % 12) + 1;
    if (precise) {
      const now = getIstNow();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      return `${hour}:${minutes} ${period}`;
    }
    return `${hour} ${period}`;
  }

  function formatHourRange(h24) {
    const start = ((h24 + 11) % 12) + 1;
    const end = ((h24 + 12) % 12) + 1;
    const period = h24 >= 12 ? 'PM' : 'AM';
    return `${start}-${end} ${period}`;
  }

  function i18n(key, fallback) {
    return (window.CC_I18N && window.CC_I18N.t(key)) || fallback;
  }

  function statusByValue(v, h24) {
    if (v <= 0) return { text: i18n('busyClosed', 'Closed'), cls: 'closed' };
    if (v < 20) return { text: i18n('busyLow', 'Usually not busy'), cls: 'low' };
    if (v < 35) {
      if (h24 === 21) {
        return { text: i18n('busyMediumSplit', 'Usually not too <br> busy'), cls: 'medium' };
      }
      return { text: i18n('busyMedium', 'Usually not too busy'), cls: 'medium' };
    }
    if (v < 50) return { text: i18n('busyHigh', 'Usually busy'), cls: 'busy' };
    return { text: i18n('busyVeryHigh', 'Usually very busy'), cls: 'very-busy' };
  }

  function getDayLabel(dayKey) {
    const map = i18n('daysPlural', null);
    return (map && map[dayKey]) || dayKey;
  }

  function isTextOverflowing(el) {
    return el.scrollWidth > el.clientWidth;
  }

  function isHolidayToday() {
    const now = getIstNow();
    return holidays.some((h) => matchesDate(now, h));
  }

  function getActiveFestivalHoursToday() {
    const now = getIstNow();
    for (const key of Object.keys(festivals)) {
      const fest = festivals[key];
      if (matchesDate(now, fest.date)) {
        const close = now.getDay() === 0 ? sundayHours.close : fest.hours.close;
        return { open: fest.hours.open, close };
      }
    }
    return null;
  }

  function isClosedAtHourToday(hour) {
    if (isHolidayToday()) return true;
    const festHours = getActiveFestivalHoursToday();
    return Boolean(festHours && hour >= festHours.close);
  }

  function positionLineIndicator(bar) {
    const barTop = bar.offsetTop;
    const barCenterX = bar.offsetLeft + bar.offsetWidth / 2;
    const tooltipBottom = barInfo.offsetTop + barInfo.offsetHeight;
    const lineHeight = barTop - 4 - (tooltipBottom + 4);
    if (lineHeight <= 0) {
      lineIndicator.style.display = 'none';
      return;
    }
    lineIndicator.style.display = 'block';
    lineIndicator.style.height = lineHeight + 'px';
    lineIndicator.style.top = tooltipBottom + 4 + 'px';
    lineIndicator.style.left = barCenterX + 'px';
    lastShownBar = bar;
  }

  function showBarInfo(bar, hour, value, precise = false, isToday = false) {
    if (isToday && isClosedAtHourToday(hour)) {
      barInfo.style.opacity = 0;
      lineIndicator.style.display = 'none';
      return;
    }

    const status = statusByValue(value, hour);
    const timeText = precise ? formatHour(hour, true) : formatHourRange(hour);

    barInfo.innerHTML = `
      <div class="xt"><strong>${timeText}</strong></div>
      <div class="status">
        <span class="dot ${status.cls}"></span>
        ${status.text}
      </div>
    `;

    barInfo.classList.toggle('small', isTextOverflowing(barInfo));

    const barRect = bar.getBoundingClientRect();
    const chartRect = chartEl.getBoundingClientRect();
    barInfo.style.left = barRect.left - chartRect.left + barRect.width / 2 + 'px';
    barInfo.style.opacity = value > 0 ? 1 : 0.85;

    positionLineIndicator(bar);
  }

  function showCurrentHourInfo(day) {
    const now = getIstNow();
    const currentHour = now.getHours();
    const todayName = days[now.getDay()];

    if (day !== todayName) return;

    if (isClosedAtHourToday(currentHour)) {
      barInfo.style.opacity = 0;
      lineIndicator.style.display = 'none';
      bars.forEach((b) => b.classList.remove('current-hour'));
      lastShownBar = null;
      return;
    }

    const hourIndex = currentHour - baseHour;
    if (hourIndex >= 0 && hourIndex < bars.length) {
      const bar = bars[hourIndex];
      const value = dataByDay[todayName][hourIndex] ?? 0;

      if (value <= 0) {
        barInfo.style.opacity = 0;
        lineIndicator.style.display = 'none';
        bars.forEach((b) => b.classList.remove('current-hour'));
        lastShownBar = null;
        return;
      }

      bars.forEach((b) => b.classList.remove('current-hour'));
      bar.classList.add('current-hour');
      showBarInfo(bar, currentHour, value, true, true);
    }
  }

  function updateChart(day) {
    const values = dataByDay[day];
    if (!values) return;

    const todayName = days[getIstNow().getDay()];
    const isToday = day === todayName;

    bars.forEach((bar, i) => {
      const hour = baseHour + i;
      let val = values[i] ?? 0;

      if (isToday && isClosedAtHourToday(hour)) {
        val = 0;
      }

      bar.style.height = val + '%';
      bar.dataset.value = val;
      bar.classList.remove('current-hour');
      bar.onclick = () => showBarInfo(bar, hour, val, false, isToday);
    });

    selectedDayEl.textContent = getDayLabel(day);
    selectedDayEl.dataset.day = day;
    allOptions.forEach((opt) => {
      opt.classList.toggle('active', opt.dataset.value === day);
      opt.textContent = getDayLabel(opt.dataset.value);
    });

    barInfo.style.opacity = 0;
    lineIndicator.style.display = 'none';
    lastShownBar = null;

    if (isToday) {
      showCurrentHourInfo(day);
    }
  }

  function closeDropdown() {
    optionsListEl.classList.remove('animate');
    optionsListEl.classList.add('closing');
    setTimeout(() => {
      optionsListEl.style.display = 'none';
      optionsListEl.classList.remove('closing');
    }, 300);
  }

  window.addEventListener('resize', () => {
    if (lastShownBar) {
      const rect = lastShownBar.getBoundingClientRect();
      const chartRect = chartEl.getBoundingClientRect();
      barInfo.style.left = rect.left - chartRect.left + rect.width / 2 + 'px';
      positionLineIndicator(lastShownBar);
    }
  });

  const todayName = days[getIstNow().getDay()];
  allOptions.forEach((opt) => {
    if (opt.dataset.value === todayName) opt.classList.add('today');
    opt.addEventListener('click', () => {
      updateChart(opt.dataset.value);
      closeDropdown();
    });
  });

  selectedDayEl.addEventListener('click', () => {
    const isOpen = optionsListEl.style.display === 'block';
    if (isOpen) {
      closeDropdown();
    } else {
      optionsListEl.style.display = 'block';
      requestAnimationFrame(() => optionsListEl.classList.add('animate'));
    }
  });

  document.addEventListener('click', (e) => {
    if (!customDropdown.contains(e.target) && optionsListEl.style.display === 'block') {
      closeDropdown();
    }
  });

  updateChart(todayName);
  setInterval(() => showCurrentHourInfo(selectedDayEl.dataset.day || selectedDayEl.textContent), 15000);

  document.addEventListener('cc:langchange', () => {
    const activeDay = selectedDayEl.dataset.day || todayName;
    updateChart(activeDay);
  });
})();
