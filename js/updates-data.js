/**
 * City Chemist Updates Data Store
 * ------------------------------------------------------------
 * HOW TO ADD A NEW UPDATE:
 * 1. Copy one of the objects inside window.CC_UPDATES below and paste it at the TOP of the array.
 * 2. Set `publishedAt` to "YYYY-MM-DD" (updates.html automatically sorts newest-first by this date).
 * 3. Change `slug` to a short URL-friendly name (e.g. "summer-timings-2026").
 * 4. Set `category` to one of: "pinned", "featured", "timings", "general".
 *    OPTIONAL CATEGORY SCHEDULE (for "pinned" or "featured"):
 *      categoryStart: "2026-12-05",      // Start date/time in IST (optional; defaults to immediately)
 *      categoryEnd: "2026-12-31",        // End date/time in IST (optional; after this, reverts to normal)
 *      fallbackCategory: "general",      // Optional: "general" (default) or "timings" after categoryEnd
 *    Outside that IST window, the update automatically appears as a normal update without
 *    pinned/featured sorting priority or highlight styling.
 * 5. Fill in `title`, `summary`, `date`, `readTime`, `image`, optional `highlights`, and `body`.
 *    Tip: Inside `body`, plain strings render as <p>, and HTML blocks (<h2>, <figure>, <div>, <table>)
 *    render directly. Use {ASSET} before image paths inside <img> (e.g. src="{ASSET}images/...").
 * 6. OPTIONAL VISIT POP-UP: Add a `popup` object to any update to show it as a modal pop-up during
 *    a specific IST date/time window (skipped automatically on Updates pages):
 *      popup: {
 *        id: "unique-popup-id",              // Unique key for tracking views / "Do not show again"
 *        type: "always",                     // "always" (every visit + checkbox) or "once" (once per period)
 *        start: "2026-12-05T00:00:00+05:30", // Start in IST (e.g. 5 Dec 12:00 AM IST)
 *        end: "2026-12-31T23:59:59+05:30"    // End in IST (e.g. 31 Dec 11:59 PM IST)
 *      }
 */
window.CC_UPDATES_UTIL = (function () {
  function parseIstTimestamp(value, isEnd) {
    if (value === undefined || value === null || value === '') {
      return isEnd ? Infinity : -Infinity;
    }
    let raw = String(value).trim();

    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      raw = isEnd ? `${raw}T23:59:59.999+05:30` : `${raw}T00:00:00.000+05:30`;
    } else {
      raw = raw.replace(' ', 'T');
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) {
        raw = `${raw}:${isEnd ? '59.999' : '00.000'}+05:30`;
      } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(raw)) {
        raw = `${raw}${isEnd ? '.999' : '.000'}+05:30`;
      } else if (isEnd && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/i.test(raw)) {
        const tzMatch = raw.match(/(Z|[+-]\d{2}:\d{2})$/i);
        if (tzMatch) {
          raw = raw.slice(0, -tzMatch[1].length) + '.999' + tzMatch[1];
        }
      }
    }

    const ms = Date.parse(raw);
    return Number.isNaN(ms) ? NaN : ms;
  }

  function getEffectiveCategory(item, nowMs) {
    if (!item) return 'general';
    const base = item.category || 'general';
    if (base !== 'pinned' && base !== 'featured') return base;

    const startVal = item.categoryStart ?? item.pinnedFrom ?? item.featuredFrom;
    const endVal = item.categoryEnd ?? item.pinnedUntil ?? item.featuredUntil;
    if ((startVal === undefined || startVal === null || startVal === '') &&
        (endVal === undefined || endVal === null || endVal === '')) {
      return base;
    }

    const startMs = parseIstTimestamp(startVal, false);
    const endMs = parseIstTimestamp(endVal, true);
    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || now < startMs || now > endMs) {
      return item.fallbackCategory || 'general';
    }
    return base;
  }

  function getCategoryPriority(category) {
    if (category === 'pinned') return 2;
    if (category === 'featured') return 1;
    return 0;
  }

  return {
    parseIstTimestamp,
    getEffectiveCategory,
    getCategoryPriority
  };
})();

window.CC_UPDATES = [
  {
    slug: "holi-holiday-notice-2026",
    publishedAt: "2026-02-26",
    category: "general",
    badgeIcon: "fa-solid fa-newspaper",
    badgeLabel: { en: "General Update", hi: "सामान्य अपडेट" },
    kicker: { en: "Holiday Notice", hi: "अवकाश सूचना" },
    title: {
      en: "Holi Holiday Notice: Store Closed on 4th March",
      hi: "होली अवकाश सूचना: 4 मार्च को स्टोर बंद रहेगा"
    },
    summary: {
      en: "City Chemist will remain closed on Wednesday, 4th March 2026 for Holi celebrations. Plan your regular prescriptions a day ahead.",
      hi: "होली के अवसर पर बुधवार, 4 मार्च 2026 को सिटी केमिस्ट बंद रहेगा। अपनी नियमित दवाइयाँ एक दिन पहले ही ले लें।"
    },
    date: { en: "26 Feb 2026", hi: "26 फरवरी 2026" },
    readTime: { en: "1 min read", hi: "1 मिनट पढ़ें" },
    image: "images/updates/holiUpdate.jpeg",
    imageAlt: { en: "Holi 2026 Holiday Notice", hi: "होली 2026 अवकाश सूचना" },
    body: {
      en: [
        "City Chemist will remain closed on <strong>4th March, 2026</strong> on the occasion of <strong>Holi</strong>.",
        "We kindly request our regular customers and families in Nehru Colony and across Dehradun to pick up essential and chronic-care medicines a day prior so your treatment stays uninterrupted.",
        "Normal store timings (9:00 AM to 10:00 PM) will resume on 5th March, 2026. Wishing everyone a safe, joyful, and colourful Holi!"
      ],
      hi: [
        "<strong>होली</strong> के पावन अवसर पर <strong>4 मार्च 2026</strong> को सिटी केमिस्ट बंद रहेगा।",
        "हम अपने सभी नियमित ग्राहकों से अनुरोध करते हैं कि अपनी आवश्यक एवं नियमित दवाइयाँ एक दिन पहले ही प्राप्त कर लें ताकि आपके उपचार में कोई बाधा न आए।",
        "5 मार्च 2026 से स्टोर अपने नियमित समय (सुबह 9:00 बजे से रात 10:00 बजे तक) पर खुलेगा। आप सभी को सुरक्षित और रंगों भरी होली की शुभकामनाएँ!"
      ]
    }
  },
  {
    slug: "diwali-timing-change-2025",
    publishedAt: "2025-10-10",
    category: "timings",
    badgeIcon: "fa-solid fa-clock",
    badgeLabel: { en: "Timings Update", hi: "समय अपडेट" },
    title: {
      en: "Diwali Timings Update: Open 9 AM to 6 PM on 20th October",
      hi: "दिवाली समय अपडेट: 20 अक्टूबर को सुबह 9 से शाम 6 बजे तक खुला"
    },
    summary: {
      en: "Special festival store hours for Diwali on 20th October 2025. Visit us between 9:00 AM and 6:00 PM for all medicines and essentials.",
      hi: "20 अक्टूबर 2025 को दिवाली के लिए विशेष स्टोर समय। सभी दवाओं और स्वास्थ्य उत्पादों के लिए सुबह 9:00 से शाम 6:00 बजे तक पधारें।"
    },
    date: { en: "10 Oct 2025", hi: "10 अक्टूबर 2025" },
    readTime: { en: "1 min read", hi: "1 मिनट पढ़ें" },
    image: "images/updates/dw.jpg",
    imageAlt: { en: "Diwali Timings Update 2025", hi: "दिवाली समय अपडेट 2025" },
    body: {
      en: [
        "This Diwali, on <strong>20th October 2025</strong>, City Chemist will be open from <strong>9:00 AM to 6:00 PM</strong>.",
        "All prescription counters, orthotics, baby care, and wellness sections will remain fully operational throughout the day so you can pick up medicines comfortably before evening celebrations.",
        "Wishing you and your family a bright, safe, and prosperous Diwali!"
      ],
      hi: [
        "इस दिवाली, <strong>20 अक्टूबर 2025</strong> को सिटी केमिस्ट <strong>सुबह 9:00 बजे से शाम 6:00 बजे</strong> तक खुला रहेगा।",
        "सभी प्रिस्क्रिप्शन काउंटर, ऑर्थोटिक्स, बेबी केयर और वेलनेस अनुभाग पूरे दिन खुले रहेंगे ताकि आप शाम के उत्सव से पहले आराम से अपनी दवाइयाँ ले सकें।",
        "आपको और आपके परिवार को उज्ज्वल, सुरक्षित और समृद्ध दिवाली की हार्दिक शुभकामनाएँ!"
      ]
    }
  },
  {
    slug: "gst-rate-changes-2025",
    publishedAt: "2025-09-22",
    category: "general",
    badgeIcon: "fa-solid fa-newspaper",
    badgeLabel: { en: "GST Changes", hi: "सामान्य अपडेट" },
    kicker: { en: "GST Changes", hi: "नीति और मूल्य" },
    title: {
      en: "Update on GST Rate Changes & Temporary Discount Structure",
      hi: "जीएसटी दर में बदलाव और अस्थायी छूट संरचना पर अपडेट"
    },
    summary: {
      en: "The government has reduced GST on most medicines from 12% to 5%. Here is how we continue offering maximum savings on old and new stock.",
      hi: "सरकार ने अधिकांश दवाओं पर जीएसटी 12% से घटाकर 5% कर दिया है। जानिए पुराने और नए स्टॉक पर हम अधिकतम बचत कैसे दे रहे हैं।"
    },
    date: { en: "22 Sep 2025", hi: "22 सितंबर 2025" },
    readTime: { en: "2 min read", hi: "2 मिनट पढ़ें" },
    image: "images/updates/GST.jpg",
    imageAlt: { en: "GST Rate Cuts in Medicines", hi: "दवाओं पर जीएसटी दरों में कटौती" },
    highlights: {
      en: [
        "Medicine GST reduced from 12% to 5% (with select life-saving drugs exempted)",
        "≈10% discount continued on older 12%-GST stock (giving ~3% extra benefit)",
        "Full 10% discount structure progressively restored on fresh 5%-GST batches"
      ],
      hi: [
        "अधिकांश दवाओं पर जीएसटी 12% से घटकर 5% (कुछ जीवनरक्षक दवाएं कर-मुक्त)",
        "पुराने 12%-जीएसटी स्टॉक पर लगभग 10% छूट जारी (~3% अतिरिक्त लाभ)",
        "नए 5%-जीएसटी स्टॉक के साथ सामान्य 10% छूट धीरे-धीरे बहाल"
      ]
    },
    body: {
      en: [
        "The government has recently reduced <strong>GST</strong> on most medicines from <strong>12% to 5%</strong>, and fully exempted some life-saving drugs.",
        "At City Chemist, we’ve <strong>temporarily</strong> adjusted our <strong>discount</strong> structure to align with these changes. For <strong>older stock</strong> we purchased at <strong>12% GST</strong>, we continue to offer <strong>≈10% discounts</strong> based on the <strong>old MRP</strong>, ensuring you still receive around <strong>3% extra benefit</strong> beyond the GST rate cut.",
        "This <strong>temporary measure</strong> helps us balance the difference in purchase tax (already paid at 12%) while still passing on maximum savings to you.",
        "As we restock with medicines priced at the new <strong>5% GST</strong>, we will gradually restore our usual <strong>10% discount</strong> levels. Our goal remains to provide you with the best value and service.",
        "We remain committed to affordability, compliance, and transparency."
      ],
      hi: [
        "सरकार ने हाल ही में अधिकांश दवाओं पर <strong>GST</strong> को <strong>12% से घटाकर 5%</strong> कर दिया है, और कुछ जीवनरक्षक दवाओं को पूरी तरह कर-मुक्त किया है।",
        "सिटी केमिस्ट में, हमने इन बदलावों के अनुरूप अपनी <strong>छूट</strong> संरचना को <strong>अस्थायी रूप से</strong> समायोजित किया है। <strong>12% GST</strong> पर खरीदे गए <strong>पुराने स्टॉक</strong> पर हम पुरानी MRP पर <strong>लगभग 10% छूट</strong> देना जारी रखते हैं, जिससे आपको GST कटौती से लगभग <strong>3% अतिरिक्त लाभ</strong> मिलता रहे।",
        "यह <strong>अस्थायी कदम</strong> हमें खरीद कर (जो पहले ही 12% पर चुकाया जा चुका है) के अंतर को संतुलित करने और आपको अधिकतम बचत देने में मदद करता है।",
        "जैसे-जैसे हम नए <strong>5% GST</strong> वाले स्टॉक से रीस्टॉक करेंगे, हम धीरे-धीरे अपनी सामान्य <strong>10% छूट</strong> बहाल कर देंगे। हमारा लक्ष्य आपको सर्वोत्तम मूल्य और सेवा प्रदान करना है।",
        "हम किफायती मूल्य, नियमों के पालन और पारदर्शिता के लिए प्रतिबद्ध हैं।"
      ]
    }
  },
  {
    slug: "new-exterior-look-2025",
    publishedAt: "2025-09-21",
    category: "general",
    badgeIcon: "fa-solid fa-newspaper",
    badgeLabel: { en: "New Exterior", hi: "सामान्य अपडेट" },
    title: {
      en: "A Refreshed Storefront and Better-Organised Parking",
      hi: "नया स्टोरफ्रंट और बेहतर व्यवस्थित पार्किंग"
    },
    summary: {
      en: "For over 10 years, City Chemist has grown with you, adapting, improving, and striving to deliver greater comfort and reliable care. What began as a commitment to serving families in Nehru Colony continues today, as we welcome customers from across Dehradun.",
      hi: "10 से अधिक वर्षों से सिटी केमिस्ट आपके साथ बढ़ा है, और लगातार सुधार करते हुए बेहतर सुविधा और भरोसेमंद सेवा देने का प्रयास करता रहा है। नेहरू कॉलोनी के परिवारों की सेवा की जो शुरुआत हुई थी, वह आज पूरे देहरादून के ग्राहकों के स्वागत के साथ जारी है।"
    },
    date: { en: "21 Sep 2025", hi: "21 सितंबर 2025" },
    readTime: { en: "2 min read", hi: "2 मिनट पढ़ें" },
    image: "images/updates/new-exterior.png",
    imageAlt: { en: "City Chemist New Exterior Look", hi: "सिटी केमिस्ट का नया रूप" },
    body: {
      en: [
        "As our customers' needs have changed, we have listened to their feedback and worked to improve our service. These improvements are part of that effort.",
        "We have upgraded our exterior with a cleaner storefront and clearer signage, while keeping the same familiar store you know.",
        "We also worked on improving our existing parking outside the store. It is the same parking area we have always had, now better organized and easier to use so coming in and leaving feels less of a hassle.",
        "We are grateful for the trust our community has placed in us over the past decade. Thank you for your continued support and valuable feedback.",
        "While our store has a fresh look, you can expect the same team and the same care. We look forward to welcoming you."
      ],
      hi: [
        "जैसे-जैसे हमारे ग्राहकों की जरूरतें बदली हैं, हमने उनके सुझावों को सुना है और अपनी सेवा को बेहतर बनाने पर काम किया है। ये सुधार उसी कोशिश का हिस्सा हैं।",
        "हमने अपने स्टोर के बाहरी हिस्से को साफ स्टोरफ्रंट और स्पष्ट साइनेज के साथ अपग्रेड किया है, और वही जाना-पहचाना स्टोर बनाए रखा है जिसे आप जानते हैं।",
        "हमने स्टोर के बाहर अपनी मौजूदा पार्किंग में भी सुधार किया है। यह वही पार्किंग क्षेत्र है जो हमारे पास पहले से था, अब यह पहले से बेहतर व्यवस्थित और उपयोग में आसान है ताकि आने-जाने में कम परेशानी हो।",
        "पिछले एक दशक में हमारे समुदाय ने हम पर जो विश्वास दिखाया है, उसके लिए हम आभारी हैं। आपके निरंतर सहयोग और बहुमूल्य सुझावों के लिए धन्यवाद।",
        "भले ही हमारे स्टोर को नया रूप मिला है, आपको वही टीम और वैसी ही देखभाल मिलेगी। हमें आपका स्वागत करने का इंतजार रहेगा।"
      ]
    }
  }
];
