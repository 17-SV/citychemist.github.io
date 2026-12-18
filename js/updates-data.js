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
    slug: "website-redesign-2026",
    publishedAt: "2026-12-05",
    category: "featured",
    categoryStart: "2026-12-05T00:00:00+05:30",
    categoryEnd: "2026-12-31T23:59:59+05:30",
    fallbackCategory: "general",
    popup: {
      id: "website-redesign-2026-dec",
      type: "once",
      start: "2026-12-05T00:00:00+05:30",
      end: "2026-12-31T23:59:59+05:30"
    },
    badgeIcon: "fa-solid fa-sparkles",
    badgeLabel: { en: "Featured Update", hi: "मुख्य अपडेट" },
    kicker: { en: "Website Update", hi: "वेबसाइट अपडेट" },
    title: {
      en: "2026 Website Update: Dark Mode, Hindi Support & More",
      hi: "2026 वेबसाइट अपडेट: डार्क मोड, हिंदी सपोर्ट और बहुत कुछ"
    },
    summary: {
      en: "Everything new on the City Chemist website: comfortable Dark Mode, full English and Hindi support, redesigned Updates pages, desktop & tablet tuning, and instant update pop-ups.",
      hi: "सिटी केमिस्ट वेबसाइट के नए बदलाव: आरामदायक डार्क मोड, पूर्ण अंग्रेजी और हिंदी सपोर्ट, नया अपडेट्स पेज, टैबलेट व पीसी अनुकूलन और तुरंत अपडेट पॉप-अप।"
    },
    date: { en: "5 Dec 2026", hi: "5 दिसंबर 2026" },
    readTime: { en: "4 min read", hi: "4 मिनट पढ़ें" },
    /* Showcase cover from images/updates/image.html */
    coverType: "showcase-2.0",
    image: "images/updates/update.png",
    imageAlt: { en: "City Chemist Website Redesign", hi: "सिटी केमिस्ट वेबसाइट नया रूप" },
    highlights: {
      en: [
        "Dark Mode added: switch anytime between Light and Dark themes for comfortable viewing",
        "Official Hindi Support: read every page in English or हिन्दी with one tap",
        "Updates Page Redesigned: clean cards, quick summaries, and dedicated pages per announcement",
        "Tuned for Tablets & PCs: layouts now scale naturally across phones, tablets, and desktops",
        "Visit Pop-Up Alerts: important store notices and holiday hours now appear cleanly when you visit",
        "Plus: a smoother Photos page, fullscreen photo view in Inside the Place, auto-advancing reviews, and visual polish"
      ],
      hi: [
        "डार्क मोड जोड़ा गया: आरामदायक देखने के लिए कभी भी लाइट और डार्क थीम बदलें",
        "आधिकारिक हिंदी सपोर्ट: एक टैप में पूरी वेबसाइट अंग्रेजी या हिन्दी में पढ़ें",
        "अपडेट्स पेज का नया रूप: साफ कार्ड, त्वरित सारांश और हर सूचना के लिए अलग पेज",
        "टैबलेट और पीसी के लिए बेहतर: अब फोन, टैबलेट और कंप्यूटर सभी स्क्रीन पर सहज अनुभव",
        "विज़िट पॉप-अप सूचनाएँ: वेबसाइट खोलते ही ज़रूरी स्टोर सूचनाएँ और अवकाश समय सीधे दिखाई देंगे",
        "साथ ही: स्मूथ फ़ोटो पेज, इनसाइड द प्लेस में फुलस्क्रीन फ़ोटो व्यू, ऑटो-स्क्रॉल रिव्यू और लेआउट सुधार"
      ]
    },
    body: {
      en: [
        "We sincerely apologize if it seemed like the website had been quiet since our last major update in early 2025. Before 2026 wraps up, the wait is over: here is the complete City Chemist Website Update, built around everything you asked for.",
        "We rebuilt the experience to feel faster, cleaner, and far easier to use whether you are checking store hours from your phone, browsing on a tablet, or reading in Hindi.",
        "<div class=\"update-article-table-wrap\"><table class=\"update-article-table\"><thead><tr><th>Feature</th><th>Earlier (2025)</th><th>Now (2026 Update)</th></tr></thead><tbody><tr><td><strong>Theme</strong></td><td>Light mode only</td><td>Light &amp; Dark Mode with instant toggle</td></tr><tr><td><strong>Language</strong></td><td>English only</td><td>Full English &amp; हिन्दी support</td></tr><tr><td><strong>Updates</strong></td><td>Single long page</td><td>Clean cards, dedicated pages &amp; quick summary</td></tr><tr><td><strong>Devices</strong></td><td>Mobile-first only</td><td>Tuned for phones, tablets &amp; PCs</td></tr><tr><td><strong>Important Notices</strong></td><td>Scroll to find</td><td>Instant pop-up alerts when you visit</td></tr></tbody></table></div>",
        "<h2>1. Dark Mode Added: You Requested, We Listened</h2>",
        "Dark mode is now available across the entire website, reducing glare at night and giving you a clean, comfortable dark look with crisp readability on every page.",
        "<figure class=\"update-article-figure update-article-figure--portrait\"><img src=\"{ASSET}images/updates/dark.png\" alt=\"City Chemist Dark Mode\" loading=\"lazy\" /><figcaption>Dark Mode across the menu, home page, and store sections.</figcaption></figure>",
        "<div class=\"update-inline-action\" data-inline-theme-mount></div>",
        "<h2>2. Official Hindi Support Added</h2>",
        "You can now read the entire website in your preferred language, switching smoothly between English and हिन्दी at any time without affecting layout or clarity.",
        "<figure class=\"update-article-figure update-article-figure--portrait\"><img src=\"{ASSET}images/updates/hindi.png\" alt=\"City Chemist Hindi Support\" loading=\"lazy\" /><figcaption>Full Hindi support across every page and store section.</figcaption></figure>",
        "<div class=\"update-inline-action\" data-inline-lang-mount></div>",
        "<h2>3. Updates Page Redesigned</h2>",
        "The Updates section has been redesigned with clean cards, newest-first ordering, and a dedicated page for every announcement so important news is always easy to read. Each update also includes a quick <strong>TLDR;</strong> summary and read time at the top.",
        "<figure class=\"update-article-figure update-article-figure--portrait\"><img src=\"{ASSET}images/updates/update.png\" alt=\"Redesigned Updates Page\" loading=\"lazy\" /><figcaption>Dedicated update pages with quick summaries and read time.</figcaption></figure>",
        "<h2>4. Optimized for Tablets &amp; PCs</h2>",
        "Earlier, the website was designed mainly around mobile phones. Now every section has been carefully tuned for tablets and desktop screens as well, so cards, photos, and menus feel balanced on any screen size.",
        "<h2>5. Important Update Pop-Ups When You Visit</h2>",
        "You no longer need to scroll through the home page or open the Updates tab just to catch an urgent holiday notice or special store timing. Important announcements now appear in a clean, compact pop-up shortly after you open the website, complete with a direct link to read full details and easy one-tap closing.",
        "<figure class=\"update-article-figure update-article-figure--portrait\"><img src=\"{ASSET}images/updates/pop-up.png\" alt=\"Pop-Ups\" loading=\"lazy\" /><figcaption>Pop-Up menu appear when you enter the website preventing the hassle to scroll to find important updates.</figcaption></figure>",
        "<h2>Other Updates</h2>",
        "<ul><li><strong>Refreshed Photos Page:</strong> Smoother browsing with easier category filters and cleaner photo viewing.</li><li><strong>Fullscreen Photo View in Inside the Place:</strong> Clicking any image in the Inside the Place section now opens it directly in fullscreen view.</li><li><strong>Smoother Customer Reviews:</strong> Reviews now advance automatically at a comfortable reading pace, while still letting you swipe or browse manually.</li><li><strong>General Polish &amp; Fixes:</strong> Cleaner spacing, improved readability, and layout fixes across devices.</li></ul>",
        "<div class=\"update-article-callout\">We value your feedback and review every message carefully. If you have suggestions or want to help us improve, please email us at <a href=\"mailto:feedback.citychemist@gmail.com\"><strong>feedback.citychemist@gmail.com</strong></a>.</div>"
      ],
      hi: [
        "2025 की शुरुआत में आए बड़े अपडेट के बाद अगर आपको लगा कि वेबसाइट पर कोई नया बदलाव नहीं आया, तो इसके लिए हम क्षमा चाहते हैं। 2026 के समाप्त होने से पहले, हम आपके लिए सिटी केमिस्ट वेबसाइट का पूरा नया अपडेट लेकर आए हैं।",
        "अब वेबसाइट को फोन, टैबलेट और कंप्यूटर सभी पर अधिक तेज़, साफ और उपयोग में आसान बनाया गया है, चाहे आप दुकान का समय देख रहे हों या हिंदी में ब्राउज़ कर रहे हों।",
        "<div class=\"update-article-table-wrap\"><table class=\"update-article-table\"><thead><tr><th>सुविधा</th><th>पहले (2025)</th><th>अब (2026 अपडेट)</th></tr></thead><tbody><tr><td><strong>थीम</strong></td><td>केवल लाइट मोड</td><td>आसान टॉगल के साथ लाइट और डार्क मोड</td></tr><tr><td><strong>भाषा</strong></td><td>केवल अंग्रेजी</td><td>पूर्ण अंग्रेजी और हिन्दी सपोर्ट</td></tr><tr><td><strong>अपडेट्स</strong></td><td>एक लंबा पेज</td><td>साफ कार्ड, अलग पेज और त्वरित सारांश</td></tr><tr><td><strong>डिवाइस</strong></td><td>मुख्य रूप से मोबाइल</td><td>फोन, टैबलेट और पीसी सभी के लिए ट्यून्ड</td></tr><tr><td><strong>महत्वपूर्ण सूचनाएँ</strong></td><td>स्क्रॉल करना पड़ता था</td><td>वेबसाइट खोलने पर तुरंत पॉप-अप अलर्ट</td></tr></tbody></table></div>",
        "<h2>1. डार्क मोड जोड़ा गया: आपने माँगा, हमने सुना</h2>",
        "अब पूरी वेबसाइट पर डार्क मोड उपलब्ध है, जिससे रात में या कम रोशनी में आंखों पर जोर नहीं पड़ता और हर पेज साफ दिखाई देता है।",
        "<figure class=\"update-article-figure update-article-figure--portrait\"><img src=\"{ASSET}images/updates/dark.png\" alt=\"सिटी केमिस्ट डार्क मोड\" loading=\"lazy\" /><figcaption>मेनू, होम पेज और सभी अनुभागों पर नया डार्क मोड।</figcaption></figure>",
        "<div class=\"update-inline-action\" data-inline-theme-mount></div>",
        "<h2>2. आधिकारिक हिंदी सपोर्ट जोड़ा गया</h2>",
        "अब आप अपनी पसंदीदा भाषा (अंग्रेजी या हिन्दी) में बिना किसी परेशानी के पूरी वेबसाइट पढ़ सकते हैं और कभी भी भाषा बदल सकते हैं।",
        "<figure class=\"update-article-figure update-article-figure--portrait\"><img src=\"{ASSET}images/updates/hindi.png\" alt=\"सिटी केमिस्ट हिंदी मोड\" loading=\"lazy\" /><figcaption>हर पेज और अनुभाग में पूर्ण हिंदी अनुवाद।</figcaption></figure>",
        "<div class=\"update-inline-action\" data-inline-lang-mount></div>",
        "<h2>3. अपडेट्स पेज का नया रूप</h2>",
        "अब हर अपडेट के लिए अपना अलग पेज और साफ कार्ड हैं, साथ ही सबसे ऊपर त्वरित जानकारी के लिए <strong>TLDR;</strong> सारांश और पढ़ने का अनुमानित समय भी दिया गया है।",
        "<figure class=\"update-article-figure update-article-figure--portrait\"><img src=\"{ASSET}images/updates/update.png\" alt=\"नया अपडेट्स पेज\" loading=\"lazy\" /><figcaption>त्वरित सारांश और पढ़ने के समय के साथ समर्पित अपडेट पेज।</figcaption></figure>",
        "<h2>4. टैबलेट और पीसी के लिए ऑप्टिमाइज़्ड</h2>",
        "पहले वेबसाइट मुख्य रूप से मोबाइल फोन को ध्यान में रखकर बनी थी। अब टैबलेट और कंप्यूटर स्क्रीन के लिए भी हर हिस्से को संतुलित किया गया है।",
        "<h2>5. वेबसाइट खोलने पर महत्वपूर्ण अपडेट पॉप-अप</h2>",
        "अब किसी ज़रूरी अवकाश सूचना या विशेष समय को देखने के लिए आपको पेज स्क्रॉल करने की जरूरत नहीं है। वेबसाइट खोलने के कुछ ही सेकंड में प्रमुख सूचना साफ और कॉम्पैक्ट पॉप-अप के रूप में दिखाई देती है, जहाँ से आप एक क्लिक में पूरी जानकारी पढ़ सकते हैं या इसे बंद कर सकते हैं।",
        "<figure class=\"update-article-figure update-article-figure--portrait\"><img src=\"{ASSET}images/updates/pop-up.png\" alt=\"पॉप-अप सूचना\" loading=\"lazy\" /><figcaption>वेबसाइट खोलते ही प्रमुख अपडेट पॉप-अप के रूप में दिखाई देता है, जिससे स्क्रॉल करने की जरूरत नहीं पड़ती।</figcaption></figure>",
        "<h2>अन्य अपडेट</h2>",
        "<ul><li><strong>बेहतर फ़ोटो पेज:</strong> आसान श्रेणी फ़िल्टर और स्मूथ फ़ोटो देखने का अनुभव।</li><li><strong>इनसाइड द प्लेस में फुलस्क्रीन फ़ोटो व्यू:</strong> होम या हमारे बारे में पेज के Inside the Place सेक्शन की किसी भी तस्वीर पर क्लिक करने पर वह सीधे फुलस्क्रीन में खुलती है।</li><li><strong>स्मूथ ग्राहक समीक्षाएँ:</strong> समीक्षाएँ अब पढ़ने की गति के अनुसार अपने आप आगे बढ़ती हैं, और आप चाहें तो खुद भी स्क्रॉल कर सकते हैं।</li><li><strong>सामान्य सुधार:</strong> सभी डिवाइसों पर बेहतर पठनीयता, स्पेसिंग और लेआउट फिक्स।</li></ul>",
        "<div class=\"update-article-callout\">हम आपकी प्रतिक्रिया को बहुत महत्व देते हैं। यदि आपका कोई सुझाव है, तो कृपया हमें <a href=\"mailto:feedback.citychemist@gmail.com\"><strong>feedback.citychemist@gmail.com</strong></a> पर ईमेल करें।</div>"
      ]
    }
  },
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
    highlights: {
      en: [
        "Closed on: Wednesday, 4th March 2026",
        "Regular hours resume: Thursday, 5th March 2026 (9:00 AM – 10:00 PM)"
      ],
      hi: [
        "बंद रहेगा: बुधवार, 4 मार्च 2026",
        "नियमित समय पुनः शुरू: गुरुवार, 5 मार्च 2026 (सुबह 9:00 – रात 10:00)"
      ]
    },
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
    highlights: {
      en: [
        "Festival Date: Monday, 20th October 2025",
        "Diwali Store Hours: 9:00 AM – 6:00 PM",
        "Normal Hours (9:00 AM – 10:00 PM) on all other days"
      ],
      hi: [
        "त्योहार की तिथि: सोमवार, 20 अक्टूबर 2025",
        "दिवाली का समय: सुबह 9:00 बजे – शाम 6:00 बजे",
        "अन्य सभी दिनों में सामान्य समय (सुबह 9:00 – रात 10:00)"
      ]
    },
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
      en: "New Look, Same Trusted Service: Refreshed Storefront & Better Parking",
      hi: "नया रूप, वही भरोसेमंद सेवा: नया स्टोरफ्रंट और निःशुल्क पार्किंग"
    },
    summary: {
      en: "After 10+ years serving Dehradun, City Chemist welcomes you with a refreshed storefront, wider counters, and free customer parking.",
      hi: "देहरादून में 10+ वर्षों की सेवा के बाद, सिटी केमिस्ट अब नए रूप, तेज़ बिलिंग और निःशुल्क ग्राहक पार्किंग के साथ आपका स्वागत करता है।"
    },
    date: { en: "21 Sep 2025", hi: "21 सितंबर 2025" },
    readTime: { en: "2 min read", hi: "2 मिनट पढ़ें" },
    image: "images/updates/update2.jpg",
    imageAlt: { en: "City Chemist New Exterior Look", hi: "सिटी केमिस्ट का नया रूप" },
    highlights: {
      en: [
        "Refreshed modern exterior at C-16 & C-17, Nehru Colony Rd",
        "Dedicated free customer parking right outside the store"
      ],
      hi: [
        "C-16 और C-17, नेहरू कॉलोनी रोड पर नया आधुनिक बाहरी रूप",
        "स्टोर के बाहर ग्राहकों के लिए निःशुल्क पार्किंग की सुविधा",
      ]
    },
    body: {
      en: [
        "For over 10 years, City Chemist has grown with you, adapting, improving, and striving to deliver greater comfort and reliable care.",
        "City Chemist now welcomes you with a fresh new look, cleaner signage, wider billing counters, and dedicated <strong>free parking</strong> for our valued customers.",
        "Whether you are visiting for daily prescriptions, orthopedic supports, or personal care essentials, our team is ready to serve you faster and better than ever."
      ],
      hi: [
        "10 से अधिक वर्षों से, सिटी केमिस्ट आपके साथ बढ़ा है, और लगातार सुधार करते हुए आपको बेहतर सुविधा और विश्वसनीय सेवा देने का प्रयास करता रहा है।",
        "सिटी केमिस्ट अब आपका स्वागत एक नए रूप, बेहतर व्यवस्था, तेज़ बिलिंग काउंटर और हमारे मूल्यवान ग्राहकों के लिए <strong>निःशुल्क पार्किंग</strong> के साथ करता है।",
        "चाहे आप नियमित दवाइयों, ऑर्थोपेडिक सपोर्ट या पर्सनल केयर उत्पादों के लिए आएं, हमारी टीम आपकी सेवा के लिए हमेशा तत्पर है।"
      ]
    }
  }
];
