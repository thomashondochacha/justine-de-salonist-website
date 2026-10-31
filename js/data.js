/* ==========================================================================
   Justine De SALONIST — demonstration data layer
   --------------------------------------------------------------------------
   IMPORTANT (documented limitation):
   Everything here is a FRONTEND DEMONSTRATION. Records are stored in the
   visitor's own LocalStorage — they are NOT sent to the salon, NOT shared
   between devices and NOT visible to the business. See README.md.
   ========================================================================== */
(function (global) {
  'use strict';

  const KEYS = Object.freeze({
    language: 'justineSalonLanguage',
    theme: 'justineSalonTheme',
    bookings: 'justineSalonBookings',
    services: 'justineSalonServices',
    gallery: 'justineSalonGallery',
    branches: 'justineSalonBranches',
    settings: 'justineSalonSettings',
    enquiries: 'justineSalonEnquiries',
    adminSession: 'justineSalonAdminSession'
  });

  const PHONE_INTL = '+254794393827';
  const PHONE_DISPLAY = '0794 393827';

  /* ---------------------------------------------------------------- *
   * Default service catalogue
   * Prices and durations are DEMONSTRATION values (priceSample: true)
   * and must be confirmed by the salon before any public launch.
   * ---------------------------------------------------------------- */
  const DEFAULT_SERVICES = [
    {
      id: 'cornrows',
      slug: 'cornrows',
      category: 'cornrows',
      name: { en: 'Cornrows', sw: 'Cornrows' },
      short: {
        en: 'Clean, carefully sectioned cornrows designed to complement your personal style.',
        sw: 'Misuko ya cornrows iliyopangwa kwa umakini ili kuendana na mtindo unaoupenda.'
      },
      description: {
        en: 'Neat, evenly sectioned cornrows worked close to the scalp. The pattern can follow a simple straight-back direction or a more sculpted design — the choice is discussed with you before styling begins.',
        sw: 'Cornrows nadhifu zilizogawanywa kwa usawa karibu na kichwa. Mchoro unaweza kufuata mwelekeo wa moja kwa moja kuelekea nyuma au ubunifu wa kupindapinda — mchaguzi huu hujadiliwa nawe kabla ya kuanza.'
      },
      image: 'assets/images/service-cornrows.svg',
      price: 1200,
      priceSample: true,
      duration: 150,
      durationSample: true,
      featured: true,
      enabled: true,
      illustrative: true
    },
    {
      id: 'stitch-lines',
      slug: 'stitch-lines',
      category: 'stitch',
      name: { en: 'Stitch Lines', sw: 'Mistari ya Misuko' },
      short: {
        en: 'Sharp stitched partings with a polished finish that holds its shape.',
        sw: 'Mistari mikali ya kushonwa na umaliziaji wa kisasa unaodumu umbo lake.'
      },
      description: {
        en: 'Precision stitch braids built from crisp, straight partings. Ideal when you want a clean, graphic look that still protects the hairline. Finished with a light holding product or a simple wrap.',
        sw: 'Misuko ya stichi iliyoshonwa kwa umakini mkubwa kwa mistari iliyonyooka. Nzuri unapotaka mtindo safi na wa kisasa unaolinda mstari wa nywele. Hukamilishwa kwa bidhaa nyepesi ya kushikilia au kifuniko rahisi.'
      },
      image: 'assets/images/service-stitch-lines.svg',
      price: 1500,
      priceSample: true,
      duration: 180,
      durationSample: true,
      featured: true,
      enabled: true,
      illustrative: true
    },
    {
      id: 'sasha-locks',
      slug: 'sasha-locks',
      category: 'sasha',
      name: { en: 'Sasha Locks', sw: 'Sasha Locks' },
      short: {
        en: 'Statement loc-inspired styling with volume, movement and personality.',
        sw: 'Mtindo wa locks wenye mvuto, ujazo na mwendo unaoakisi utu wako.'
      },
      description: {
        en: 'Sasha locks are a bold, loc-inspired protective style with a soft, sculptural volume. Each set is shaped around your preferred length and density so the finished look feels balanced and easy to maintain.',
        sw: 'Sasha locks ni mtindo wa ulinzi wenye ujasiri na mvuto wa locks, ukiwa na ujazo laini wa kisanaa. Kila seti huundwa kulingana na urefu na unene unaoupendelea ili matokeo yawe ya usawa na rahisi kutunza.'
      },
      image: 'assets/images/service-sasha-locks.svg',
      price: 3000,
      priceSample: true,
      duration: 240,
      durationSample: true,
      featured: true,
      enabled: true,
      illustrative: true
    },
    {
      id: 'protective-styles',
      slug: 'protective-styles',
      category: 'protective',
      name: { en: 'Protective Hairstyles', sw: 'Mitindo ya Ulinzi' },
      short: {
        en: 'Low-tension styling that gives your natural hair a rest.',
        sw: 'Mitindo yenye mvutano mdogo inayolipa nywele zako asili mapumziko.'
      },
      description: {
        en: 'Protective options designed to reduce tension on the scalp and edges — including knots, twists and tucked styles. We talk through your hairline, hair length and daily routine before choosing a direction.',
        sw: 'Chaguo za ulinzi zilizoundwa kupunguza mvutano kwenye kichwa na kingo za nywele — ikiwa ni pamoja na visu, twists na mitindo iliyofichwa. Tunajadili mstari wa nywele, urefu na utaratibu wako wa kila siku kabla ya kuchagua.'
      },
      image: 'assets/images/service-protective.svg',
      price: 1800,
      priceSample: true,
      duration: 180,
      durationSample: true,
      featured: true,
      enabled: true,
      illustrative: true
    },
    {
      id: 'contemporary-african',
      slug: 'contemporary-african',
      category: 'contemporary',
      name: { en: 'Contemporary African Hairstyles', sw: 'Mitindo ya Kisasa ya Kiafrika' },
      short: {
        en: 'Modern African hair design for everyday confidence and special occasions.',
        sw: 'Ubunifu wa kisasa wa nywele za Kiafrika kwa kujiamini kila siku na hafla maalum.'
      },
      description: {
        en: 'Creative finishing for clients who want something current — textured crops, sculpted shapes and occasion styling that draws on contemporary African fashion. Share a reference during booking and availability will be confirmed.',
        sw: 'Umaliziaji wa ubunifu kwa wateja wanaotaka mtindo wa sasa — kupunguzwa kwa nywele zenye muundo, maumbo ya kisanaa na mitindo ya hafla inayotokana na mitindo ya kisasa ya Kiafrika. Shiriki picha ya kielelezo wakati wa kuweka nafasi na upatikanaji utathibitishwa.'
      },
      image: 'assets/images/service-contemporary.svg',
      price: 1000,
      priceSample: true,
      duration: 120,
      durationSample: true,
      featured: true,
      enabled: true,
      illustrative: true
    }
  ];

  /* ---------------------------------------------------------------- *
   * Default illustrative gallery
   * All artwork is generated locally (see tools/generate-art.mjs) and
   * is NOT a photograph of work performed by the salon.
   * ---------------------------------------------------------------- */
  const DEFAULT_GALLERY = [
    { id: 'gal-01', image: 'assets/images/gallery-01.svg', category: 'cornrows', serviceId: 'cornrows', illustrative: true, enabled: true, caption: { en: 'Sculpted cornrow pattern', sw: 'Mchoro wa cornrows wa kisanaa' } },
    { id: 'gal-02', image: 'assets/images/gallery-02.svg', category: 'stitch', serviceId: 'stitch-lines', illustrative: true, enabled: true, caption: { en: 'Fine stitch partings', sw: 'Mistari nyembamba ya stichi' } },
    { id: 'gal-03', image: 'assets/images/gallery-03.svg', category: 'sasha', serviceId: 'sasha-locks', illustrative: true, enabled: true, caption: { en: 'Soft-volume Sasha locks', sw: 'Sasha locks zenye ujazo laini' } },
    { id: 'gal-04', image: 'assets/images/gallery-04.svg', category: 'protective', serviceId: 'protective-styles', illustrative: true, enabled: true, caption: { en: 'Bantu knot protection', sw: 'Ulinzi wa visu vya bantu' } },
    { id: 'gal-05', image: 'assets/images/gallery-05.svg', category: 'contemporary', serviceId: 'contemporary-african', illustrative: true, enabled: true, caption: { en: 'Contemporary textured shape', sw: 'Umbo la kisasa lenye muundo' } },
    { id: 'gal-06', image: 'assets/images/gallery-06.svg', category: 'stitch', serviceId: 'stitch-lines', illustrative: true, enabled: true, caption: { en: 'Straight-back stitch lines', sw: 'Mistari ya stichi ya moja kwa moja' } },
    { id: 'gal-07', image: 'assets/images/gallery-07.svg', category: 'sasha', serviceId: 'sasha-locks', illustrative: true, enabled: true, caption: { en: 'Loc-inspired length', sw: 'Urefu wenye mvuto wa locks' } },
    { id: 'gal-08', image: 'assets/images/gallery-08.svg', category: 'cornrows', serviceId: 'cornrows', illustrative: true, enabled: true, caption: { en: 'Curved cornrow detail', sw: 'Mchoro wa cornrows uliopinda' } },
    { id: 'gal-09', image: 'assets/images/gallery-09.svg', category: 'protective', serviceId: 'protective-styles', illustrative: true, enabled: true, caption: { en: 'Low-tension protective set', sw: 'Seti ya ulinzi yenye mvutano mdogo' } },
    { id: 'gal-10', image: 'assets/images/gallery-10.svg', category: 'contemporary', serviceId: 'contemporary-african', illustrative: true, enabled: true, caption: { en: 'Editorial crop study', sw: 'Utafiti wa mtindo mfupi wa kisasa' } },
    { id: 'gal-11', image: 'assets/images/gallery-11.svg', category: 'sasha', serviceId: 'sasha-locks', illustrative: true, enabled: true, caption: { en: 'Textured Sasha finish', sw: 'Umaliziaji wa Sasha wenye muundo' } },
    { id: 'gal-12', image: 'assets/images/gallery-12.svg', category: 'cornrows', serviceId: 'cornrows', illustrative: true, enabled: true, caption: { en: 'Bold feed-in cornrows', sw: 'Cornrows pana zilizoingizwa' } }
  ];

  /* ---------------------------------------------------------------- *
   * Branches
   * Only town/county and the shared booking line are supplied facts.
   * Hours, street addresses and map links are intentionally empty.
   * ---------------------------------------------------------------- */
  const DEFAULT_BRANCHES = [
    {
      id: 'kehancha',
      name: { en: 'Kehancha', sw: 'Kehancha' },
      town: { en: 'Kehancha, Migori County, Kenya', sw: 'Kehancha, Kaunti ya Migori, Kenya' },
      description: {
        en: 'The Kehancha location is one of two listed bases for Justine De SALONIST. Booking requests made here are sent to the same booking line and confirmed by the salon.',
        sw: 'Kehancha ni moja ya maeneo mawili yanayotajwa kwa Justine De SALONIST. Maombi ya nafasi yanayotumwa hapa hufika kwenye simu hiyo hiyo ya nafasi na huthibitishwa na saluni.'
      },
      phone: PHONE_INTL,
      hours: { en: '', sw: '' },
      services: {
        en: 'Ask which styles are available at this branch when you request your appointment.',
        sw: 'Uliza mitindo ipi inapatikana katika tawi hili unapoomba nafasi yako.'
      },
      mapUrl: '',
      image: 'assets/images/branch-kehancha.svg',
      confirmed: false
    },
    {
      id: 'kurutiyange',
      name: { en: 'Kurutiyange', sw: 'Kurutiyange' },
      town: { en: 'Kurutiyange, Migori County, Kenya', sw: 'Kurutiyange, Kaunti ya Migori, Kenya' },
      description: {
        en: 'Kurutiyange is the second listed location. It shares the same booking process, so your request reaches the salon through one central booking line.',
        sw: 'Kurutiyange ni eneo la pili linalotajwa. Linatumia mchakato huo huo wa nafasi, hivyo ombi lako hufika saluni kupitia simu moja kuu ya nafasi.'
      },
      phone: PHONE_INTL,
      hours: { en: '', sw: '' },
      services: {
        en: 'Ask which styles are available at this branch when you request your appointment.',
        sw: 'Uliza mitindo ipi inapatikana katika tawi hili unapoomba nafasi yako.'
      },
      mapUrl: '',
      image: 'assets/images/branch-kurutiyange.svg',
      confirmed: false
    }
  ];

  /* ---------------------------------------------------------------- *
   * Website settings
   * ---------------------------------------------------------------- */
  const DEFAULT_SETTINGS = {
    businessName: 'Justine De SALONIST',
    bookingPhone: PHONE_INTL,
    tiktokUrl: 'https://www.tiktok.com/@justine.de.salonist',
    youtubeUrl: 'https://m.youtube.com/@Justine-j3j4k/shorts',
    defaultLanguage: 'en',
    defaultTheme: 'system',
    bookingWindowDays: 60,
    minLeadDays: 0,
    demoMode: true,
    updatedAt: null
  };

  const TIME_SLOTS = [
    { value: '09:00', period: 'morning' },
    { value: '10:00', period: 'morning' },
    { value: '11:00', period: 'morning' },
    { value: '12:00', period: 'afternoon' },
    { value: '13:00', period: 'afternoon' },
    { value: '14:00', period: 'afternoon' },
    { value: '15:00', period: 'afternoon' },
    { value: '16:00', period: 'afternoon' },
    { value: '17:00', period: 'evening' },
    { value: '18:00', period: 'evening' }
  ];

  const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

  /* ---------------------------------------------------------------- *
   * Storage helpers (defensive: private mode / quota / disabled storage)
   * ---------------------------------------------------------------- */
  function storageAvailable() {
    try {
      const probe = '__jds_probe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch (err) {
      return false;
    }
  }

  const available = storageAvailable();
  let lastError = available ? null : 'unavailable';

  function readRaw(key) {
    if (!available) return null;
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? null : JSON.parse(raw);
    } catch (err) {
      console.warn('[Justine] Could not read', key, err);
      return null;
    }
  }

  function writeRaw(key, value) {
    if (!available) { lastError = 'unavailable'; return false; }
    try {
      localStorage.setItem(key, JSON.stringify(value));
      lastError = null;
      return true;
    } catch (err) {
      console.warn('[Justine] Could not write', key, err);
      lastError = 'quota';
      return false;
    }
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function emit(type) {
    try {
      window.dispatchEvent(new CustomEvent('salon:datachange', { detail: { type: type } }));
    } catch (err) { /* very old browsers */ }
  }

  function seed() {
    if (!available) return;
    if (readRaw(KEYS.services) === null) writeRaw(KEYS.services, clone(DEFAULT_SERVICES));
    if (readRaw(KEYS.gallery) === null) writeRaw(KEYS.gallery, clone(DEFAULT_GALLERY));
    if (readRaw(KEYS.branches) === null) writeRaw(KEYS.branches, clone(DEFAULT_BRANCHES));
    if (readRaw(KEYS.settings) === null) writeRaw(KEYS.settings, clone(DEFAULT_SETTINGS));
    if (readRaw(KEYS.bookings) === null) writeRaw(KEYS.bookings, []);
    if (readRaw(KEYS.enquiries) === null) writeRaw(KEYS.enquiries, []);
  }

  function list(key, fallback) {
    const stored = readRaw(key);
    return Array.isArray(stored) ? stored : clone(fallback);
  }

  function getSettings() {
    const stored = readRaw(KEYS.settings);
    if (!stored || typeof stored !== 'object') return clone(DEFAULT_SETTINGS);
    return Object.assign(clone(DEFAULT_SETTINGS), stored);
  }

  function saveSettings(patch) {
    const next = Object.assign(getSettings(), patch || {}, { updatedAt: new Date().toISOString() });
    writeRaw(KEYS.settings, next);
    emit('settings');
    return next;
  }

  function saveList(key, items) {
    const ok = writeRaw(key, items);
    if (ok) emit(key.replace('justineSalon', '').toLowerCase());
    return ok;
  }

  function resetAll() {
    [KEYS.bookings, KEYS.services, KEYS.gallery, KEYS.branches, KEYS.settings, KEYS.enquiries].forEach(function (k) {
      try { localStorage.removeItem(k); } catch (err) { /* ignore */ }
    });
    seed();
    emit('reset');
  }

  /* ---------------------------------------------------------------- *
   * Domain helpers
   * ---------------------------------------------------------------- */
  function uid(prefix) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) out += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    return (prefix || 'JDS') + '-' + out;
  }

  function uniqueRef(existing) {
    const taken = new Set((existing || []).map(function (b) { return b.ref; }));
    let ref = uid('JDS');
    let guard = 0;
    while (taken.has(ref) && guard < 12) { ref = uid('JDS'); guard++; }
    return ref;
  }

  function localised(value, lang) {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    return value[lang] || value.en || value.sw || '';
  }

  function formatMoney(amount) {
    if (amount === null || amount === undefined || amount === '') return '';
    const num = Number(amount);
    if (!isFinite(num)) return '';
    return 'KSh ' + num.toLocaleString('en-KE');
  }

  function formatDuration(minutes, lang) {
    if (!minutes) return '';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const hLabel = lang === 'sw' ? 'saa' : 'hr';
    const mLabel = lang === 'sw' ? 'dk' : 'min';
    if (hrs && mins) return hrs + ' ' + hLabel + ' ' + mins + ' ' + mLabel;
    if (hrs) return hrs + ' ' + hLabel;
    return mins + ' ' + mLabel;
  }

  function formatPhoneDisplay(intl) {
    const digits = String(intl || '').replace(/[^\d+]/g, '');
    if (digits.indexOf('+254') === 0 && digits.length === 13) {
      return '0' + digits.slice(4, 7) + ' ' + digits.slice(7, 10) + ' ' + digits.slice(10);
    }
    return intl || '';
  }

  function whatsappNumber(intl) {
    return String(intl || PHONE_INTL).replace(/\D/g, '');
  }

  function whatsappLink(message, intl) {
    return 'https://wa.me/' + whatsappNumber(intl) + '?text=' + encodeURIComponent(message || '');
  }

  function telLink(intl) {
    return 'tel:' + String(intl || PHONE_INTL).replace(/[^\d+]/g, '');
  }

  function getBookings() { return list(KEYS.bookings, []); }

  function saveBooking(booking) {
    const all = getBookings();
    all.unshift(booking);
    writeRaw(KEYS.bookings, all);
    emit('bookings');
    return booking;
  }

  function updateBooking(ref, patch) {
    const all = getBookings();
    const idx = all.findIndex(function (b) { return b.ref === ref; });
    if (idx === -1) return null;
    all[idx] = Object.assign({}, all[idx], patch, { updatedAt: new Date().toISOString() });
    writeRaw(KEYS.bookings, all);
    emit('bookings');
    return all[idx];
  }

  function deleteBooking(ref) {
    const all = getBookings().filter(function (b) { return b.ref !== ref; });
    writeRaw(KEYS.bookings, all);
    emit('bookings');
  }

  function getEnquiries() { return list(KEYS.enquiries, []); }

  function saveEnquiry(enquiry) {
    const all = getEnquiries();
    all.unshift(enquiry);
    writeRaw(KEYS.enquiries, all);
    emit('enquiries');
    return enquiry;
  }

  function updateEnquiry(id, patch) {
    const all = getEnquiries();
    const idx = all.findIndex(function (e) { return e.id === id; });
    if (idx === -1) return null;
    all[idx] = Object.assign({}, all[idx], patch);
    writeRaw(KEYS.enquiries, all);
    emit('enquiries');
    return all[idx];
  }

  function deleteEnquiry(id) {
    writeRaw(KEYS.enquiries, getEnquiries().filter(function (e) { return e.id !== id; }));
    emit('enquiries');
  }

  /** True when a stored ISO date (YYYY-MM-DD) is strictly before today (local time). */
  function isPastDate(isoDate) {
    if (!isoDate) return false;
    const parts = String(isoDate).split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return false;
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const target = new Date(parts[0], parts[1] - 1, parts[2]);
    return target.getTime() < todayStart.getTime();
  }

  function todayISO() {
    const now = new Date();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return now.getFullYear() + '-' + m + '-' + d;
  }

  function addDaysISO(days) {
    const d = new Date();
    d.setDate(d.getDate() + Number(days || 0));
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  global.SalonData = {
    KEYS: KEYS,
    PHONE_INTL: PHONE_INTL,
    PHONE_DISPLAY: PHONE_DISPLAY,
    DEFAULT_SERVICES: DEFAULT_SERVICES,
    DEFAULT_GALLERY: DEFAULT_GALLERY,
    DEFAULT_BRANCHES: DEFAULT_BRANCHES,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    TIME_SLOTS: TIME_SLOTS,
    STATUSES: STATUSES,
    storageAvailable: storageAvailable,
    storageError: function () { return lastError; },
    seed: seed,
    clone: clone,
    emit: emit,
    localised: localised,
    uid: uid,
    uniqueRef: uniqueRef,
    formatMoney: formatMoney,
    formatDuration: formatDuration,
    formatPhoneDisplay: formatPhoneDisplay,
    whatsappNumber: whatsappNumber,
    whatsappLink: whatsappLink,
    telLink: telLink,
    isPastDate: isPastDate,
    todayISO: todayISO,
    addDaysISO: addDaysISO,
    services: {
      all: function () { return list(KEYS.services, DEFAULT_SERVICES); },
      enabled: function () { return list(KEYS.services, DEFAULT_SERVICES).filter(function (s) { return s.enabled !== false; }); },
      save: function (items) { return saveList(KEYS.services, items); },
      reset: function () { writeRaw(KEYS.services, clone(DEFAULT_SERVICES)); emit('services'); }
    },
    gallery: {
      all: function () { return list(KEYS.gallery, DEFAULT_GALLERY); },
      enabled: function () { return list(KEYS.gallery, DEFAULT_GALLERY).filter(function (g) { return g.enabled !== false; }); },
      save: function (items) { return saveList(KEYS.gallery, items); },
      reset: function () { writeRaw(KEYS.gallery, clone(DEFAULT_GALLERY)); emit('gallery'); }
    },
    branches: {
      all: function () { return list(KEYS.branches, DEFAULT_BRANCHES); },
      save: function (items) { return saveList(KEYS.branches, items); },
      reset: function () { writeRaw(KEYS.branches, clone(DEFAULT_BRANCHES)); emit('branches'); }
    },
    settings: { get: getSettings, save: saveSettings, reset: function () { writeRaw(KEYS.settings, clone(DEFAULT_SETTINGS)); emit('settings'); } },
    bookings: { all: getBookings, save: saveBooking, update: updateBooking, remove: deleteBooking },
    enquiries: { all: getEnquiries, save: saveEnquiry, update: updateEnquiry, remove: deleteEnquiry },
    resetAll: resetAll
  };
})(window);
