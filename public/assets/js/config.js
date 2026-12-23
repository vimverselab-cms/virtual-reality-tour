/* ============================================================
   DRISHTI 360 — owner configuration (EDIT HERE ONLY)
   Brand, WhatsApp number, fees, group limits, viewer options and
   storage keys. Every page reads window.CONFIG.
   ============================================================ */
window.CONFIG = {
  brandName: 'Drishti 360 Studio',
  shortName: 'Drishti 360',
  tagline: 'Look around first. Then go.',
  refPrefix: 'VT',

  /* WhatsApp: international format, digits only (no +, spaces or dashes) */
  whatsappNumber: '8801712000003',
  whatsappHello: 'Assalamu alaikum, I want to book a guided tour',

  currency: '৳',
  numberLocale: 'en-IN',

  studio: {
    address: 'Level 2, 14 Armanitola Lane, Old Dhaka 1100',
    hours: 'Sat–Thu 10:00–19:00',
    email: 'hello@drishti360.example',
    phone: '01712-000003',
    phoneHref: '+8801712000003',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Armanitola+Old+Dhaka',
    reply: 'We usually reply on WhatsApp within 2 working hours.'
  },

  social: { facebook: '#', instagram: '#', youtube: '#', tiktok: '#' },

  booking: {
    minGroup: 1,
    maxGroup: 12,
    leadHours: 24,
    languages: ['Bangla', 'English'],
    meetingPointNote: 'Shared on WhatsApp after confirmation'
  },

  /* Indicative guide fee per person (taka) by tour category. Venue entry tickets are separate unless a tour lists them. */
  fees: { heritage: 1200, museum: 900, hotel: 1500, campus: 700, nature: 2200, privateGuideExtra: 800, childDiscountPct: 30 },

  viewer: {
    defaultHfov: 100,
    minHfov: 60,
    maxHfov: 120,
    autoRotate: false,            /* keep false: auto-rotation makes many people motion-sick */
    showCompass: true,
    /* Shown in the viewer while the bundled illustrated panoramas are in use. Set '' once you use your own recorded 360° frames. */
    demoLabel: 'Illustrated demo panorama'
  },

  storageKeys: {
    draft: 'vr.draft.v1',
    shortlist: 'vr.shortlist.v1',
    bookings: 'vr.bookings.v1',
    profile: 'vr.profile.v1',
    theme: 'vr.theme.v1',
    recent: 'vr.recent.v1',
    hint: 'vr.hint.v1',
    tip: 'vr.tip.v1'
  }
};
