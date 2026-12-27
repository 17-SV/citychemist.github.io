/**
 * Shared store configuration, IST date helpers, and popular-times dataset
 * for City Chemist Dehradun.
 */
(function (global) {
  'use strict';

  function getIstNow() {
    return new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  }

  function getDateStrings(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return {
      mmdd: `${mm}-${dd}`,
      full: `${yyyy}-${mm}-${dd}`
    };
  }

  function matchesDate(dateObj, targetStr) {
    if (!targetStr) return false;
    const { mmdd, full } = getDateStrings(dateObj);
    return targetStr.length === 10 ? full === targetStr : mmdd === targetStr;
  }

  const weekdayHours = { open: 9, close: 22 };
  const sundayHours = { open: 9, close: 14 };

  const festivals = {
    diwali: {
      date: '2026-11-08', // YYYY-MM-DD
      hours: { open: 9, close: 18 }
    },
    rakhi: {
      date: '2026-08-28', // YYYY-MM-DD
      hours: { open: 9, close: 15 }
    },
    karwachauth: {
      date: '2026-10-29', // YYYY-MM-DD
      hours: { open: 9, close: 20 }
    },
    newYear: {
      date: '01-01', // Business hours card decoration (Jan 1 only)
      headerDates: ['01-01', '01-02', '01-03', '01-04', '01-05', '01-06', '01-07'], // Header decoration (Jan 1–7)
      hours: { open: 9, close: 22 }
    }
  };

  // Fixed or date-specific closed holidays (MM-DD or YYYY-MM-DD)
  const holidays = ['03-04']; // Holi

  // Special informational notice days (YYYY-MM-DD, year-specific)
  const specialInfoDays = [
    {
      date: '2026-05-20',
      title: 'Important Notice',
      message:
        'Today is a nationwide pharmacy strike. City Chemist will continue to operate for <strong>emergency & urgent medicines</strong> only. Regular services may be limited.',
      icon: 'fa-solid fa-circle-info'
    }
  ];

  const popularTimes = {
    baseHour: 9,
    days: ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'],
    dataByDay: {
      Mondays: [13.5, 17, 37, 32, 30, 34, 33, 42, 57, 63, 73, 66, 39, 0],
      Tuesdays: [10.5, 14, 33, 27, 26, 32, 27, 30, 53, 55, 63, 57, 34, 0],
      Wednesdays: [10.2, 12, 30, 24, 22, 26, 25, 28, 44, 52, 59, 55, 31, 0],
      Thursdays: [10.3, 13, 28, 22, 23, 24, 26, 29, 42, 51, 57, 53, 32, 0],
      Fridays: [10.9, 14, 34, 24, 25, 27, 29, 36, 46, 54, 63, 54, 33, 0],
      Saturdays: [12.5, 16, 35, 27, 27, 29, 33, 39, 50, 66, 71, 56, 36, 0],
      Sundays: [13.3, 19, 36, 39, 32, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    }
  };

  global.CITY_CHEMIST_CONFIG = {
    weekdayHours,
    sundayHours,
    festivals,
    holidays,
    specialInfoDays,
    popularTimes,
    getIstNow,
    getDateStrings,
    matchesDate
  };
})(window);
