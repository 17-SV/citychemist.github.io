/**
 * Bilingual English / Hindi (हिन्दी) i18n helper for City Chemist Dehradun.
 * Translates all static DOM text/HTML and dynamic JS widgets cleanly.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'cc_lang';

  const UI_STRINGS = {
    en: {
      langName: 'English',
      langRegion: 'India',
      light: 'Light',
      dark: 'Dark',
      openNow: 'Open now',
      closedNow: 'Closed now',
      opensSoon: 'Opens soon',
      closesSoon: 'Closes soon',
      closedHoli: 'Closed today on occasion of Holi',
      happyNewYear: 'Happy New Year!',
      newYearWish: 'Wishing you a healthy & joyful year ahead.',
      newYearHours: 'New Year Hours: {open} – {close}',
      openUntil: 'Open until {time}.',
      closesAt: 'Closes at {time}.',
      opensAt: 'Opens at {time}.',
      opensTomorrowAt: 'Opens tomorrow at {time}.',
      opensDayAt: 'Opens {day} at {time}.',
      weeklyMonSat: 'Mon - Sat : 9 am - 10 pm',
      weeklySun: 'Sunday : 9 am - 2 pm',
      tomorrowHoli: 'We will remain closed tomorrow on the occasion of Holi.',
      daysFull: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      daysPlural: {
        Sundays: 'Sundays',
        Mondays: 'Mondays',
        Tuesdays: 'Tuesdays',
        Wednesdays: 'Wednesdays',
        Thursdays: 'Thursdays',
        Fridays: 'Fridays',
        Saturdays: 'Saturdays'
      },
      busyClosed: 'Closed',
      busyLow: 'Usually not busy',
      busyMedium: 'Usually not too busy',
      busyMediumSplit: 'Usually not too <br> busy',
      busyHigh: 'Usually busy',
      busyVeryHigh: 'Usually very busy',
      allTag: 'All',
      carouselTags: {
        All: 'All',
        Exterior: 'Exterior',
        'Ground Floor': 'Ground Floor',
        '1st Floor': '1st Floor'
      }
    },
    hi: {
      langName: 'हिन्दी',
      langRegion: 'भारत',
      light: 'लाइट',
      dark: 'डार्क',
      openNow: 'अभी खुला है',
      closedNow: 'अभी बंद है',
      opensSoon: 'जल्द खुलेगा',
      closesSoon: 'जल्द बंद होगा',
      closedHoli: 'होली पर आज बंद है',
      happyNewYear: 'नव वर्ष की शुभकामनाएँ!',
      newYearWish: 'आपको स्वस्थ और खुशहाल नए साल की हार्दिक शुभकामनाएँ।',
      newYearHours: 'नव वर्ष का समय: {open} – {close}',
      openUntil: '{time} तक खुला है।',
      closesAt: '{time} पर बंद होगा।',
      opensAt: '{time} पर खुलेगा।',
      opensTomorrowAt: 'कल {time} पर खुलेगा।',
      opensDayAt: '{day} को {time} पर खुलेगा।',
      weeklyMonSat: 'सोम - शनि : 9 am - 10 pm',
      weeklySun: 'रविवार : 9 am - 2 pm',
      tomorrowHoli: 'होली के अवसर पर कल दुकान बंद रहेगी।',
      daysFull: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
      daysPlural: {
        Sundays: 'रविवार',
        Mondays: 'सोमवार',
        Tuesdays: 'मंगलवार',
        Wednesdays: 'बुधवार',
        Thursdays: 'गुरुवार',
        Fridays: 'शुक्रवार',
        Saturdays: 'शनिवार'
      },
      busyClosed: 'बंद',
      busyLow: 'कम भीड़',
      busyMedium: 'सामान्य भीड़',
      busyMediumSplit: 'सामान्य <br> भीड़',
      busyHigh: 'व्यस्त',
      busyVeryHigh: 'अधिक व्यस्त',
      allTag: 'सभी',
      carouselTags: {
        All: 'सभी',
        Exterior: 'बाहरी दृश्य',
        'Ground Floor': 'भूतल',
        '1st Floor': 'पहली मंजिल'
      }
    }
  };

  const TEXT_MAP_HI = {
    '22 Sep 2025': '22 सितंबर 2025',
    '21 Sep 2025': '21 सितंबर 2025',
    'Genuine branded & chronic care': 'असली ब्रांडेड और नियमित दवाइयाँ',
    'Everyday relief & first-aid care': 'दैनिक राहत और प्राथमिक उपचार',
    'Trusted infant & hygiene essentials': 'विश्वसनीय शिशु और स्वच्छता उत्पाद',
    'Vitamins, nutrition & immunity': 'विटामिन, पोषण और रोग प्रतिरोधक क्षमता',
    'Braces, supports & mobility aids': 'ब्रेसिज़, सपोर्ट और मोबिलिटी उपकरण',
    'Genuine Rx brands & proper cold-chain storage.': 'असली ब्रांडेड दवाइयाँ और उचित कोल्ड-चेन स्टोरेज।',
    'Everyday relief, cold care & first-aid essentials.': 'दैनिक राहत, सर्दी-जुकाम और प्राथमिक उपचार सामग्री।',
    'Diapers, infant nutrition & gentle skin care.': 'डायपर, शिशु पोषण और कोमल स्किन केयर।',
    'Vitamins, nutrition & daily wellness support.': 'विटामिन, पोषण और दैनिक स्वास्थ्य उत्पाद।',
    'Supports, braces & mobility recovery aids.': 'सपोर्ट बेल्ट, ब्रेसेस और रिकवरी सहायक उपकरण।',
    'Website Update': 'वेबसाइट अपडेट',
    'A Fresh New City Chemist Website: Dark Mode & More': 'नया सिटी केमिस्ट वेबसाइट अनुभव: डार्क मोड और बहुत कुछ',
    '5 Dec 2026 · 4 min read': '5 दिसंबर 2026 · 4 मिनट पढ़ें',
    'Festival Hours': 'त्योहार का समय',
    'Diwali Timings Update': 'दिवाली समय अपडेट',
    '10 Oct 2025 · 1 min read': '10 अक्टूबर 2025 · 1 मिनट पढ़ें',
    'Holiday Notice': 'अवकाश सूचना',
    'Holi Holiday Notice': 'होली अवकाश सूचना',
    '26 Feb 2026 · 1 min read': '26 फरवरी 2026 · 1 मिनट पढ़ें',
    'Policy & Pricing': 'नीति और मूल्य',
    'GST Changes': 'जीएसटी बदलाव',
    'Storefront & Parking': 'स्टोरफ्रंट और पार्किंग',
    '22 Sep 2025 · 2 min read': '22 सितंबर 2025 · 2 मिनट पढ़ें',
    '21 Sep 2025 · 2 min read': '21 सितंबर 2025 · 2 मिनट पढ़ें',
    'Read the update': 'पूरी जानकारी पढ़ें',
    'Latest pharmacy announcements, festival timings, and store notices from City Chemist.': 'सिटी केमिस्ट की नवीनतम फार्मेसी सूचनाएँ, त्योहारों का समय और स्टोर अपडेट।',
    // Navigation & Footer
    'Home': 'होम',
    'About': 'हमारे बारे में',
    'About Us': 'हमारे बारे में',
    'FAQs': 'सवाल-जवाब',
    'Contact': 'संपर्क',
    'Contact Us': 'संपर्क करें',
    'Photos': 'फ़ोटो',
    'Updates': 'अपडेट',

    // Hero & Home
    'Trusted Pharmacy in Dehradun For Over 10 Years': '10+ वर्षों से देहरादून की विश्वसनीय फ़ार्मेसी',
    'Serving vast variety of medicines, orthotics & health essentials under one roof.': 'एक ही छत के नीचे दवाइयों, ऑर्थोटिक्स और स्वास्थ्य उत्पादों की विशाल श्रृंखला।',
    'Call Now': 'कॉल करें',
    'Call': 'कॉल',
    'WhatsApp': 'व्हाट्सऐप',
    'Location': 'लोकेशन',
    'Visit Us': 'पता देखें',

    // Popular Times
    'Popular times': 'व्यस्त समय',
    'Popular times reflect trends from the last 30 days.': 'व्यस्त समय पिछले 30 दिनों के रुझानों पर आधारित है।',
    '9am': '9 am',
    '12pm': '12 pm',
    '3pm': '3 pm',
    '6pm': '6 pm',
    '9pm': '9 pm',

    // Home About Section
    'Healthcare shopping, made simpler': 'हेल्थकेयर खरीदारी, अब और भी आसान',
    'Your Health, Our Priority': 'आपका स्वास्थ्य, हमारी प्राथमिकता',
    'City Chemist – Dehradun’s Trusted Pharmacy': 'सिटी केमिस्ट – देहरादून की विश्वसनीय फ़ार्मेसी',
    'Learn More': 'और जानें',

    // Updates
    'Featured Update': 'मुख्य अपडेट',
    'General Update': 'सामान्य अपडेट',
    'Timings Update': 'समय अपडेट',
    'Update on GST Changes': 'GST बदलावों पर अपडेट',
    'New Look, Same Trust!': 'नया रूप, वही विश्वास!',
    'New Look, Same Trusted Service!': 'नया रूप, वही विश्वसनीय सेवा!',
    'Holi Holiday Notice': 'होली अवकाश सूचना',
    'Diwali Timings Update': 'दिवाली समय अपडेट',
    'View Full Update': 'पूरा अपडेट देखें',
    'View More Updates': 'और अपडेट देखें',
    '22nd September, 2025': '22 सितम्बर, 2025',
    '21st September, 2025': '21 सितम्बर, 2025',
    '10th October, 2025': '10 अक्टूबर, 2025',
    '26th February, 2026': '26 फ़रवरी, 2026',
    'We remain committed to affordability, compliance, and transparency.': 'हम किफ़ायती दामों, नियमों के पालन और पारदर्शिता के लिए प्रतिबद्ध हैं।',
    'This Diwali, on 20th October, City Chemist will be open from 9 am to 6 pm.': 'इस दिवाली, 20 अक्टूबर को सिटी केमिस्ट सुबह 9 बजे से शाम 6 बजे तक खुला रहेगा।',
    'Wishing you a bright, safe, and prosperous Diwali!': 'आपको उज्ज्वल, सुरक्षित और समृद्ध दिवाली की हार्दिक शुभकामनाएँ!',
    'For over 10 years, City Chemist has grown with you, adapting, improving, and striving to deliver more comfort and service.': '10 से अधिक वर्षों से सिटी केमिस्ट आपके विश्वास के साथ आगे बढ़ा है और आपको बेहतर सुविधा व सेवा देने का प्रयास करता रहा है।',
    'City Chemist now welcomes you with a fresh new look, greater convenience, and free parking for our valued customers.': 'सिटी केमिस्ट अब नए रूप, अधिक सुविधा और हमारे ग्राहकों के लिए निःशुल्क पार्किंग के साथ आपका स्वागत करता है।',

    // Services
    'Our Services': 'हमारी सेवाएं',
    'Prescription Medicines': 'प्रिस्क्रिप्शन दवाइयाँ',
    'Over-the-Counter Medicines': 'ओवर-द-काउंटर दवाइयाँ',
    'Baby Care Products': 'बेबी केयर उत्पाद',
    'Health Supplements': 'हेल्थ सप्लीमेंट्स',
    'Orthotics': 'ऑर्थोटिक्स',

    // Contact & Photos & Reviews
    'Support & Contact': 'सहायता और संपर्क',
    'Phone': 'फ़ोन',
    'Email': 'ईमेल',
    'Address': 'पता',
    'GSTIN': 'GSTIN',
    'C-16 & C-17, Nehru Colony, Dehradun-248001.': 'C-16 व C-17, नेहरू कॉलोनी, देहरादून-248001',
    'For Feedback': 'सुझाव ईमेल',
    'View More': 'और देखें',
    'Inside The Place': 'स्टोर की झलक',
    'View of The Place': 'स्टोर की तस्वीरें',
    'Customer Reviews on': 'ग्राहक समीक्षाएं',
    'View More on Maps': 'मैप्स पर देखें',

    // About Page
    '10+ Years • 35,000+ items': '10+ वर्ष • 35,000+ उत्पाद',
    '10+ Years • *50,000+ items': '10+ वर्ष • *50,000+ उत्पाद',
    'Dehradun’s trusted pharmacy': 'देहरादून की विश्वसनीय फ़ार्मेसी',
    'Fast service, experienced staff, and a clean, organized store for a smooth and comfortable visit.': 'तेज़ सेवा, अनुभवी स्टाफ और स्वच्छ, सुव्यवस्थित स्टोर।',
    '35,000+ Products': '35,000+ उत्पाद',
    '*50,000+ Products': '*50,000+ उत्पाद',
    'Medicines, supplements, cosmetics, orthotics & baby care.': 'दवाइयाँ, सप्लीमेंट्स, कॉस्मेटिक्स, ऑर्थोटिक्स व बेबी केयर।',
    'Fast & Organized Store': 'तेज़ और व्यवस्थित स्टोर',
    'Well-lit aisles, trained staff & quick billing counters.': 'तेज़ बिलिंग काउंटर, प्रशिक्षित स्टाफ और स्वच्छ, व्यवस्थित स्टोर।',
    'Community Trust': 'लोगों का विश्वास',
    'Serving families across Dehradun since 2014.': '2014 से देहरादून के परिवारों की सेवा में।',
    'Convenient Location': 'सुगम स्थान',
    'Easy access and free parking available.': 'आसान पहुंच और निःशुल्क पार्किंग उपलब्ध।',
    'Benefits We Provide': 'हमारी प्रमुख सुविधाएं',
    'City Chemist is one of the largest pharmacy in Dehradun.': 'सिटी केमिस्ट देहरादून की सबसे बड़ी फ़ार्मेसी में से एक है।',
    'Healthcare shopping, made simpler.': 'हेल्थकेयर खरीदारी, अब और भी आसान।',
    'Thank you for choosing City Chemist.': 'सिटी केमिस्ट चुनने के लिए धन्यवाद।',
    '*Approximate figures.': '*अनुमानित आंकड़े।',
    '*Approximate figures. Does not represent actual data.': '*अनुमानित आंकड़े। यह वास्तविक डेटा का प्रतिनिधित्व नहीं करते।',
    'Sourced & stored with utmost care.': 'अत्यंत सावधानी से प्राप्त और संग्रहीत।',
    'We generally offer 10% off on almost all products.': 'लगभग सभी उत्पादों पर सामान्यतः 10% की छूट।',
    '35,000+ items including prescription medicines, supplements, and more.': 'प्रिस्क्रिप्शन दवाइयों, सप्लीमेंट्स सहित 35,000+ उत्पाद।',
    '*50,000+ items including prescription medicines, supplements, and more.': 'प्रिस्क्रिप्शन दवाइयों, सप्लीमेंट्स सहित *50,000+ उत्पाद।',
    'Prime location with free parking & easy access.': 'निःशुल्क पार्किंग और आसान पहुंच के साथ प्रमुख स्थान।',

    // FAQs Page & Section
    'Frequently Asked Questions': 'अक्सर पूछे जाने वाले प्रश्न',
    'What are your operating hours?': 'खुलने का समय क्या है?',
    'We are open Monday to Saturday from 9 am to 10 pm, and Sundays from 9 am to 2 pm.': 'सोमवार से शनिवार सुबह 9 बजे से रात 10 बजे तक, और रविवार को सुबह 9 बजे से दोपहर 2 बजे तक।',
    'Do you offer home delivery?': 'क्या होम डिलीवरी उपलब्ध है?',
    'No, We currently do not offer home delivery. Contact us for more details.': 'नहीं, वर्तमान में हम होम डिलीवरी नहीं देते हैं। अधिक जानकारी के लिए संपर्क करें।',
    'Do You Have Multiple Stores?': 'क्या आपकी अन्य शाखाएं भी हैं?',
    'We currently operate only one store. Any other outlet claiming to represent our brand is not affiliated with us.': 'हमारा केवल एक ही स्टोर है। हमारे नाम का दावा करने वाला कोई भी अन्य स्टोर हमसे संबद्ध नहीं है।',
    'Do you offer discounts?': 'क्या छूट मिलती है?',
    'Yes, we generally offer 10% off on almost all products (with a few exceptions).': 'हाँ, लगभग सभी उत्पादों पर सामान्यतः 10% की छूट दी जाती है (कुछ अपवादों को छोड़कर)।',
    'Do you provide GST bills?': 'क्या GST बिल मिलता है?',
    'Yes, we provide GST bills for all eligible purchases.': 'हाँ, सभी पात्र खरीदारी पर GST बिल दिया जाता है।',
    'Is shop open on Sunday?': 'क्या रविवार को दुकान खुलती है?',
    'Yes, from 9 am to 2 pm.': 'हाँ, सुबह 9 बजे से दोपहर 2 बजे तक।',
    'My question is not listed.': 'मेरा सवाल सूची में नहीं है।',
    'Contact us on +91 9719156959 for more queries.': 'अधिक जानकारी के लिए +91 9719156959 पर संपर्क करें।',

    // Photos Gallery Filters
    'All': 'सभी',
    'Exterior': 'बाहरी दृश्य',
    'Ground Floor': 'भूतल',
    '1st Floor': 'पहली मंजिल'
  };

  const HTML_MAP_HI = {
    'City Chemist is one of the largest pharmacies in Dehradun offering a wide selection of branded medicines, orthotic products, baby care items, and everyday health essentials.':
      'सिटी केमिस्ट देहरादून की सबसे बड़ी फ़ार्मेसी में से एक है, जहाँ ब्रांडेड दवाइयाँ, ऑर्थोटिक्स, बेबी केयर और रोज़मर्रा के स्वास्थ्य उत्पाद उपलब्ध हैं।',
    'Our store is located at <strong>C-16 & C-17, Nehru Colony</strong>, designed to give you a clean, organized, and friendly shopping experience. Our team is always ready to help you find exactly what you need.':
      'हमारा स्टोर <strong>C-16 व C-17, नेहरू कॉलोनी</strong> में स्थित है, जहाँ आपको स्वच्छ और व्यवस्थित सेवा मिलती है। हमारी टीम आपकी सहायता के लिए हमेशा तैयार है।',
    'We offer <strong>free parking</strong> and <strong>GST billing</strong> to make your visit smooth and convenient. At the moment, we serve customers directly at the store and <strong>do not offer home delivery</strong>.':
      'हम आपकी सुविधा के लिए <strong>निःशुल्क पार्किंग</strong> और <strong>GST बिलिंग</strong> प्रदान करते हैं। वर्तमान में हम केवल स्टोर पर ही सेवा देते हैं और <strong>होम डिलीवरी उपलब्ध नहीं है</strong>।',
    'Established in <strong>2014</strong>, we have been serving people with medicines, healthcare products, and everyday essentials.':
      '<strong>2014</strong> में स्थापित, हम लोगों को दवाइयाँ, स्वास्थ्य उत्पाद और दैनिक आवश्यकता की वस्तुएँ प्रदान कर रहे हैं।',
    'Established in <strong>2014</strong>, we have been serving people with medicines, healthcare products, and everyday essentials. Over the span of a decade, we have served more than <strong>1 Million*</strong> customers.':
      '<strong>2014</strong> में स्थापित, हम लोगों को दवाइयाँ, स्वास्थ्य उत्पाद और दैनिक आवश्यकता की वस्तुएँ प्रदान कर रहे हैं। एक दशक में हमने <strong>10 लाख*</strong> से अधिक ग्राहकों की सेवा की है।',
    'At City Chemist, we believe finding the right healthcare essentials should be a simple and comfortable experience. We bring together a thoughtfully maintained selection of healthcare products in a well-organized space, making everyday healthcare shopping more convenient.':
      'सिटी केमिस्ट में हमारा मानना है कि सही स्वास्थ्य उत्पाद ढूँढना आसान और आरामदायक होना चाहिए। हम एक सुव्यवस्थित स्थान में सोच-समझकर चुने गए स्वास्थ्य उत्पादों का विशाल संग्रह उपलब्ध कराते हैं, जिससे आपकी रोज़मर्रा की खरीदारी अधिक सुविधाजनक बनती है।',
    'We place importance on product quality, careful storage, transparent billing, and approachable customer service. Whether it\'s a routine purchase or something you need help finding, our team is here to assist.':
      'हम उत्पाद की गुणवत्ता, सुरक्षित भंडारण, पारदर्शी बिलिंग और विनम्र ग्राहक सेवा को सर्वोच्च प्राथमिकता देते हैं। चाहे नियमित खरीदारी हो या किसी विशेष उत्पाद की तलाश, हमारी टीम हमेशा आपकी सहायता के लिए तैयार है।',
    'City Chemist was built around a simple idea: making healthcare products more accessible, reliable, and convenient for the community. Today, we continue to uphold this vision through quality products, dependable service, and a commitment to making everyday healthcare easier for everyone.':
      'सिटी केमिस्ट की शुरुआत एक सरल विचार के साथ हुई थी: समुदाय के लिए स्वास्थ्य उत्पादों को अधिक सुलभ, विश्वसनीय और सुविधाजनक बनाना। आज भी हम गुणवत्तापूर्ण उत्पादों, भरोसेमंद सेवा और सभी के लिए दैनिक स्वास्थ्य सेवा को आसान बनाने के संकल्प के साथ इस दृष्टिकोण को आगे बढ़ा रहे हैं।',
    'Over the years, we have served more than <strong>5 Lakh*</strong> customers. We keep a large and regularly updated inventory so people can find what they need in one place.':
      'इन वर्षों में हमने <strong>5 लाख*</strong> से अधिक ग्राहकों की सेवा की है। हम नियमित रूप से अपडेटेड विशाल स्टॉक रखते हैं ताकि सभी ज़रूरी चीज़ें एक ही जगह मिल सकें।',
    'Our store stocks over <strong>35,000*</strong> products, including prescription medicines, supplements, skincare, baby care items, and orthotic products.':
      'हमारे स्टोर में <strong>35,000*</strong> से अधिक उत्पाद उपलब्ध हैं, जिनमें प्रिस्क्रिप्शन दवाइयाँ, सप्लीमेंट्स, स्किनकेयर, बेबी केयर और ऑर्थोटिक उत्पाद शामिल हैं।',
    'City Chemist is located at <strong>C-16 & 17, Nehru Colony Road, Dehradun</strong>. Whether you are picking up a prescription or looking for everyday health essentials, we are always happy to help.':
      'सिटी केमिस्ट <strong>C-16 व 17, नेहरू कॉलोनी रोड, देहरादून</strong> में स्थित है। चाहे आपको प्रिस्क्रिप्शन की दवाई लेनी हो या रोज़मर्रा के स्वास्थ्य उत्पाद, हम हमेशा आपकी मदद के लिए तैयार हैं।',
    'The government has recently reduced <strong>GST</strong> on most medicines from <strong>12% to 5%</strong>, and fully exempted some life-saving drugs.':
      'सरकार ने हाल ही में अधिकांश दवाइयों पर <strong>GST</strong> को <strong>12% से घटाकर 5%</strong> कर दिया है और कुछ जीवनरक्षक दवाइयों को पूरी तरह कर-मुक्त किया है।',
    'At City Chemist, we’ve <strong>temporarily</strong> adjusted our <strong>discount</strong> structure to align with these changes. For <strong>older stock</strong> we purchased at <strong>12% GST</strong>, we continue to offer <strong>≈10% discounts</strong> based on the <strong>old MRP</strong>, ensuring you still receive around <strong>3% extra benefit</strong> beyond the GST rate cut.':
      'सिटी केमिस्ट में हमने इन बदलावों के अनुसार <strong>अस्थायी रूप से</strong> अपनी <strong>छूट</strong> नीति समायोजित की है। <strong>12% GST</strong> पर खरीदे गए <strong>पुराने स्टॉक</strong> पर हम <strong>पुरानी MRP</strong> के आधार पर <strong>≈10% छूट</strong> देना जारी रखे हुए हैं, ताकि आपको GST कटौती से भी लगभग <strong>3% अतिरिक्त लाभ</strong> मिल सके।',
    'This <strong>temporary measure</strong> helps us balance the difference in purchase tax (already paid at 12%) while still passing on maximum savings to you.':
      'यह <strong>अस्थायी व्यवस्था</strong> पहले से चुकाए गए 12% खरीद कर के अंतर को संतुलित करने में मदद करती है, साथ ही आपको अधिकतम बचत भी देती है।',
    'As we restock with medicines priced at the new <strong>5% GST</strong>, we will gradually restore our usual <strong>10% discount</strong> levels. Our goal remains to provide you with the best value and service.':
      'जैसे-जैसे नया स्टॉक नई <strong>5% GST</strong> दरों पर आएगा, हम धीरे-धीरे अपनी सामान्य <strong>10% छूट</strong> बहाल कर देंगे। हमारा लक्ष्य आपको सर्वोत्तम मूल्य और सेवा देना है।',
    'City Chemist will remain closed on <strong>4th March, 2026</strong> on occasion of <strong>Holi</strong>.':
      'सिटी केमिस्ट <strong>होली</strong> के अवसर पर <strong>4 मार्च, 2026</strong> को बंद रहेगा।',
    'Branded Products': 'ब्रांडेड उत्पाद',
    'Discounts': 'छूट',
    'Large Inventory': 'विशाल स्टॉक',
    'Ease of Access': 'आसान पहुंच'
  };

  function normalizeText(str) {
    return (str || '').replace(/&amp;/g, '&').replace(/[\u200e\u200f\u00a0]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function getLang() {
    return localStorage.getItem(STORAGE_KEY) === 'hi' ? 'hi' : 'en';
  }

  async function setLang(lang) {
    const next = lang === 'hi' ? 'hi' : 'en';
    if (next === getLang()) return;
    localStorage.setItem(STORAGE_KEY, next);

    const root = document.documentElement;
    const commitLang = () => {
      root.lang = next === 'hi' ? 'hi' : 'en-IN';
      applyTranslations(next);
      document.dispatchEvent(new CustomEvent('cc:langchange', { detail: { lang: next } }));
    };

    if (next === 'hi' && document.fonts && typeof document.fonts.load === 'function') {
      await Promise.race([
        Promise.all([
          document.fonts.load('400 16px "Noto Sans Devanagari"'),
          document.fonts.load('600 16px "Noto Sans Devanagari"')
        ]).catch(() => {}),
        new Promise(resolve => setTimeout(resolve, 120))
      ]);
    }

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      commitLang();
      return;
    }

    if (typeof document.startViewTransition === 'function') {
      document.startViewTransition(commitLang);
      return;
    }

    root.classList.add('cc-lang-switching');
    setTimeout(() => {
      commitLang();
      requestAnimationFrame(() => {
        root.classList.remove('cc-lang-switching');
      });
    }, 150);
  }

  function t(key, vars) {
    const lang = getLang();
    const dict = UI_STRINGS[lang] || UI_STRINGS.en;
    let val = dict[key] !== undefined ? dict[key] : UI_STRINGS.en[key];
    if (typeof val === 'string' && vars) {
      Object.keys(vars).forEach(k => {
        val = val.replace(`{${k}}`, vars[k]);
      });
    }
    return val;
  }

  const SELECTORS = [
    '.sidebar-item',
    '.hero-title',
    '.hero-subtitle',
    '.hero-buttons a',
    '.aboutus-tagline',
    '.aboutus-title',
    '.aboutus-text',
    '.pharma-about-btn',
    '.section-title',
    '.section-title1',
    '.updates-page-title',
    '.update-card-tag span',
    '.update-card-kicker',
    '.update-card-title',
    '.update-card-meta',
    '.service-tile-title',
    '.service-tile-desc',
    '.service-card-title',
    '.service-card-desc',
    '.update-card-cta span',
    '.home-update-title',
    '.home-update-date',
    '.updates-page-subtitle',
    '.section-title-rv',
    '.section-subtitle',
    '.section-textx',
    '.update-date',
    '.announcement-badge span',
    '.announcement-badge1 span',
    '.announcement-badge3 span',
    '.pinned-btn',
    '.section-button a',
    '.services-title',
    '.service-text',
    '.service-textl',
    '.contact-label',
    '.contact-value',
    '.contact-button span',
    '.footer-links',
    '.footer-textc',
    '.headerxx h2',
    '.inac',
    '.labels span',
    '.atag',
    '.ahero-title',
    '.ahero-sub',
    '.abtn',
    '.card h4',
    '.card p',
    '.panel h3',
    '.panel .muted',
    '.list-item strong',
    '.list-item .muted',
    '.faq-question',
    '.faq-answer',
    '.filter-button .filter-label',
    '.carousel-filter'
  ].join(', ');

  function translateElement(el, lang) {
    if (!el.dataset.enHtml) {
      el.dataset.enHtml = el.innerHTML;
      el.dataset.enText = normalizeText(el.textContent);
    }

    if (lang === 'en') {
      el.innerHTML = el.dataset.enHtml;
      return;
    }

    if (el.classList.contains('footer-textc')) {
      const yearEl = el.querySelector('#copyright-year');
      const yearText = yearEl ? yearEl.textContent : '';
      el.innerHTML = `सिटी केमिस्ट © 2014-<span id="copyright-year">${yearText}</span>`;
      return;
    }

    const countSpan = el.querySelector('.filter-count');
    if (countSpan) {
      const countHtml = countSpan.outerHTML;
      const baseText = normalizeText(el.dataset.enText.replace(/\(\d+\)/, ''));
      const translated = TEXT_MAP_HI[baseText];
      if (translated) {
        el.innerHTML = `${translated} ${countHtml}`;
      }
      return;
    }

    const faqToggle = el.querySelector('.faq-toggle');
    if (faqToggle) {
      const qText = normalizeText(el.dataset.enText.replace(/\+$/, ''));
      const translated = TEXT_MAP_HI[qText];
      if (translated) {
        el.innerHTML = `${translated}<span class="faq-toggle">+</span>`;
      }
      return;
    }

    const icon = el.querySelector('i');
    if (icon) {
      const iconHtml = icon.outerHTML;
      const cleanText = el.dataset.enText;
      const translated = TEXT_MAP_HI[cleanText] || HTML_MAP_HI[cleanText];
      if (translated) {
        if (el.classList.contains('sidebar-item') || el.tagName === 'STRONG' || el.classList.contains('section-title1')) {
          el.innerHTML = `${translated} ${iconHtml}`;
        } else {
          el.innerHTML = `${iconHtml} ${translated}`;
        }
      }
      return;
    }

    const normalizedHtml = normalizeText(el.dataset.enHtml);
    if (HTML_MAP_HI[normalizedHtml]) {
      el.innerHTML = HTML_MAP_HI[normalizedHtml];
      return;
    }

    const cleanText = el.dataset.enText;
    if (TEXT_MAP_HI[cleanText]) {
      el.textContent = TEXT_MAP_HI[cleanText];
    }
  }

  function applyTranslations(lang = getLang()) {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en-IN';
    document.querySelectorAll(SELECTORS).forEach(el => translateElement(el, lang));

    const galleryItems = document.querySelectorAll('.gallery-item');
    if (galleryItems.length) {
      const counts = { all: galleryItems.length };
      galleryItems.forEach(item => {
        const c = item.dataset.category;
        if (c) counts[c] = (counts[c] || 0) + 1;
      });
      document.querySelectorAll('.filter-button, .carousel-filter').forEach(btn => {
        const cEl = btn.querySelector('.filter-count');
        if (cEl && counts[btn.dataset.filter] !== undefined) {
          cEl.textContent = `(${counts[btn.dataset.filter]})`;
        }
      });
    }
  }

  global.CC_I18N = {
    getLang,
    setLang,
    t,
    applyTranslations
  };
})(window);
