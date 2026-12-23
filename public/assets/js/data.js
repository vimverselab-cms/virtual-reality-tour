/* ============================================================
   DRISHTI 360 — tours, scenes, hotspots, guides, slots, reviews, FAQ
   Sample data for the theme. Prices are indicative and every
   availability figure is a demo snapshot confirmed by the studio.
   Panoramas: true 2:1 equirectangular frames in /assets/img/pano/
   (illustrated demo frames — replace with your own recordings).
   Photos: Unsplash IDs; Store.photo(id, width) builds the CDN URL.
   priceFrom: null means "use CONFIG.fees[category]".
   ============================================================ */
window.DATA = {
  cities: ['Dhaka', 'Narayanganj', 'Sundarbans', 'Chattogram'],
  categories: [
    { id: 'heritage', label: 'Heritage' },
    { id: 'museum', label: 'Museum' },
    { id: 'hotel', label: 'Hotel' },
    { id: 'campus', label: 'Campus' },
    { id: 'nature', label: 'Nature' }
  ],

  tours: [
    {
      id: 'lalbagh',
      name: 'Lalbagh Fort',
      subtitle: 'Heritage walk',
      city: 'Dhaka',
      area: 'Lalbagh, Old Dhaka',
      category: 'heritage',
      poster: 'photo-1780247473531-02c1cad72d4e',
      posterAlt: 'Visitors on the lawns of Lalbagh Fort under a clear blue sky',
      gallery: [
        { id: 'photo-1642752970033-dcf85e55cc7c', alt: 'A domed tomb with a long water channel in front of it' },
        { id: 'photo-1780247723167-306f5afb5293', alt: 'Old brick ruins beside a green lawn' },
        { id: 'photo-1662563013196-f71e724704aa', alt: 'A visitor walking on a garden path towards a large building' }
      ],
      durationMin: 90,
      priceFrom: null,
      entryNote: 'Venue entry ticket bought at the gate (not included).',
      summary: 'An unfinished Mughal fort from 1678, with the marble-and-sandstone tomb of Pari Bibi, a three-domed mosque and the Diwan-i-Aam set in long garden walks. Preview five recorded scenes, then walk them with a guide who knows the stories behind every gate.',
      highlights: [
        'South gate and the fortification walls',
        'Tomb of Pari Bibi with its water channel',
        'Three-domed fort mosque (exterior only)',
        'Diwan-i-Aam and the old hammam',
        'Quiet photo stops away from the crowds'
      ],
      guideIds: ['nusrat', 'tanvir', 'mitali', 'joynal'],
      includes: ['Licensed-style local guide for the full route', 'Route planned to avoid the midday sun', 'Entry queue coordination at the gate', 'Bottled water for each guest'],
      excludes: ['Venue entry tickets', 'Transport to and from Lalbagh', 'Food and drinks', 'Photography fees if the venue charges them'],
      practical: {
        meeting: 'Near the main gate on Lalbagh Road; the exact point is shared on WhatsApp after confirmation.',
        bring: 'Comfortable shoes, a hat or umbrella, modest clothing for the mosque area.',
        access: 'Mostly level garden paths; a few steps at the tomb and hall. Ask us for a step-free route.',
        weather: 'Monsoon showers are common from June to September. We move or shorten the walk in heavy rain.'
      },
      scenes: [
        { id: 'south-gate', title: 'South gate', panorama: '/assets/img/pano/lalbagh-south-gate.svg', thumb: 'photo-1674885674914-8405f1a986a3', thumbAlt: 'A large old building with two towers', yaw: 0, pitch: 4, hfov: 100,
          hotspots: [
            { id: 'gate-info', type: 'info', label: 'The south gate', text: 'A three-storey gateway with corner turrets. Most visitors enter here; the old moat once ran along this wall.', yaw: 0, pitch: 11 },
            { id: 'gate-in', type: 'scene', label: 'Walk through the gate', yaw: 0, pitch: 1, target: 'garden-walk' }
          ] },
        { id: 'garden-walk', title: 'Garden walk', panorama: '/assets/img/pano/lalbagh-garden-walk.svg', thumb: 'photo-1662563013196-f71e724704aa', thumbAlt: 'A visitor walking on a garden path towards a large building', yaw: 0, pitch: 2, hfov: 100,
          hotspots: [
            { id: 'channel-info', type: 'info', label: 'Water channels', text: 'Stone channels and fountains once linked the tomb, the hall and the mosque in a classic Mughal garden plan.', yaw: 0, pitch: -8 },
            { id: 'to-tomb', type: 'scene', label: 'Tomb of Pari Bibi', yaw: 0, pitch: 4, target: 'pari-bibi' },
            { id: 'to-mosque', type: 'scene', label: 'Fort mosque', yaw: -81, pitch: 3, target: 'mosque' },
            { id: 'to-diwan', type: 'scene', label: 'Diwan-i-Aam', yaw: 96, pitch: 2, target: 'diwan' },
            { id: 'to-gate', type: 'scene', label: 'Back to the gate', yaw: 180, pitch: 4, target: 'south-gate' }
          ] },
        { id: 'pari-bibi', title: 'Tomb of Pari Bibi', panorama: '/assets/img/pano/lalbagh-pari-bibi.svg', thumb: 'photo-1642752970033-dcf85e55cc7c', thumbAlt: 'A domed tomb with a long water channel in front of it', yaw: 0, pitch: 8, hfov: 95,
          hotspots: [
            { id: 'tomb-info', type: 'info', label: 'A daughter remembered', text: 'Built for Pari Bibi, daughter of Shaista Khan. The interior mixes white marble, black basalt and glazed tiles.', yaw: 0, pitch: 21 },
            { id: 'marble-info', type: 'info', label: 'Stone from far away', text: 'The marble and sandstone were brought from outside Bengal, which is rare for buildings of this period in Dhaka.', yaw: -11, pitch: 4 },
            { id: 'to-diwan2', type: 'scene', label: 'Diwan-i-Aam', yaw: 78, pitch: 2, target: 'diwan' },
            { id: 'to-garden', type: 'scene', label: 'Back to the garden', yaw: 180, pitch: -1, target: 'garden-walk' }
          ] },
        { id: 'mosque', title: 'Fort mosque', panorama: '/assets/img/pano/lalbagh-mosque.svg', thumb: 'photo-1780247473531-02c1cad72d4e', thumbAlt: 'Visitors on the lawns of Lalbagh Fort under a clear blue sky', yaw: 0, pitch: 8, hfov: 100,
          hotspots: [
            { id: 'mosque-info', type: 'info', label: 'Still in use', text: 'The three-domed mosque is an active place of prayer. Tours view it from outside and pause during prayer times.', yaw: 0, pitch: 18 },
            { id: 'to-garden2', type: 'scene', label: 'Back to the garden', yaw: -140, pitch: 0, target: 'garden-walk' }
          ] },
        { id: 'diwan', title: 'Diwan-i-Aam and hammam', panorama: '/assets/img/pano/lalbagh-diwan.svg', thumb: 'photo-1780247723167-306f5afb5293', thumbAlt: 'Old brick ruins beside a green lawn', yaw: 0, pitch: 4, hfov: 100,
          hotspots: [
            { id: 'hall-info', type: 'info', label: 'Hall of audience', text: 'A two-storey hall where the governor met the public, with a bath house (hammam) on the lower level.', yaw: 0, pitch: 7 },
            { id: 'tank-info', type: 'info', label: 'The old tank', text: 'A square water tank with steps on every side, once used for the garden and for cooling the hall.', yaw: -70, pitch: -3 },
            { id: 'to-tomb2', type: 'scene', label: 'Tomb of Pari Bibi', yaw: -117, pitch: 3, target: 'pari-bibi' }
          ] }
      ],
      faq: [
        { q: 'Can we go inside the tomb?', a: 'The tomb interior is sometimes closed for conservation. Your guide confirms what is open on the day; the walk works either way.' },
        { q: 'Is the fort open on Sundays?', a: 'Opening days and hours are set by the venue and can change. We check them before confirming your slot, but cannot guarantee them.' }
      ]
    },
    {
      id: 'ahsan-manzil',
      name: 'Ahsan Manzil',
      subtitle: 'Pink Palace museum',
      city: 'Dhaka',
      area: 'Kumartoli, Old Dhaka',
      category: 'museum',
      poster: 'photo-1693585172757-b9e057feb878',
      posterAlt: 'The pink palace of Ahsan Manzil with palm trees in front',
      gallery: [
        { id: 'photo-1692599338360-2ed390c060d9', alt: 'A large pink palace beside a green park' },
        { id: 'photo-1674884734801-9ad239333f43', alt: 'Visitors walking up a wide flight of stairs' },
        { id: 'photo-1664095163365-409ae33fce5c', alt: 'A brick walkway leading to a pink building' }
      ],
      durationMin: 75,
      priceFrom: null,
      entryNote: 'Museum ticket bought at the counter (not included).',
      summary: 'The former palace of the Nawabs of Dhaka on the Buriganga riverfront, now a museum. Preview the lawn, the grand staircase, the Durbar Hall, the ballroom and the river verandah, then visit with a guide who brings the Nawab family history to life.',
      highlights: [
        'Riverfront lawn and the pink facade',
        'The grand open staircase',
        'Durbar Hall with portraits and chandeliers',
        'Ballroom with its wooden floor',
        'River verandah view over the Buriganga'
      ],
      guideIds: ['nusrat', 'farhana', 'arif'],
      includes: ['Guide for the full museum route', 'Story of the Nawab family and the 1888 tornado', 'Ticket queue help', 'Quiet route suggestions for families'],
      excludes: ['Museum ticket', 'Boat ride on the Buriganga', 'Transport', 'Photography inside galleries where it is not allowed'],
      practical: {
        meeting: 'Outside the museum ticket counter; the exact point is shared on WhatsApp after confirmation.',
        bring: 'A small bag only (large bags may need the cloakroom), water, a hand fan in summer.',
        access: 'The main floor is reached by the open staircase. Ask us about lift or ramp access before you book.',
        weather: 'The tour is mostly indoors; the lawn and verandah are shaded in the afternoon.'
      },
      scenes: [
        { id: 'riverfront-lawn', title: 'Riverfront lawn', panorama: '/assets/img/pano/ahsan-riverfront-lawn.svg', thumb: 'photo-1693585172757-b9e057feb878', thumbAlt: 'The pink palace of Ahsan Manzil with palm trees in front', yaw: 0, pitch: 8, hfov: 100,
          hotspots: [
            { id: 'dome-info', type: 'info', label: 'The great dome', text: 'Rebuilt after the 1888 tornado, the dome became the landmark of the Dhaka riverfront for boats arriving on the Buriganga.', yaw: 0, pitch: 24 },
            { id: 'river-info', type: 'info', label: 'Buriganga river', text: 'The palace faced the river; guests once arrived by boat and walked up through this lawn.', yaw: 180, pitch: -2 },
            { id: 'to-stair', type: 'scene', label: 'Grand staircase', yaw: 0, pitch: 0, target: 'grand-stair' }
          ] },
        { id: 'grand-stair', title: 'Grand staircase', panorama: '/assets/img/pano/ahsan-grand-stair.svg', thumb: 'photo-1674884734801-9ad239333f43', thumbAlt: 'Visitors walking up a wide flight of stairs', yaw: 0, pitch: 10, hfov: 100,
          hotspots: [
            { id: 'stair-info', type: 'info', label: 'An open welcome', text: 'The wide open staircase leads straight from the lawn to the first floor — one of the widest in the city at the time.', yaw: 0, pitch: -2 },
            { id: 'to-durbar', type: 'scene', label: 'Enter the Durbar Hall', yaw: 0, pitch: 14, target: 'durbar-hall' },
            { id: 'to-lawn', type: 'scene', label: 'Back to the lawn', yaw: 180, pitch: -2, target: 'riverfront-lawn' }
          ] },
        { id: 'durbar-hall', title: 'Durbar Hall', panorama: '/assets/img/pano/ahsan-durbar-hall.svg', thumb: 'photo-1625244724120-1fd1d34d00f6', thumbAlt: 'A gold chandelier on a white ceiling', yaw: 0, pitch: 6, hfov: 105,
          hotspots: [
            { id: 'chand-info', type: 'info', label: 'Chandeliers', text: 'The hall is lit by restored chandeliers. Look up: the ceiling panels were repainted from old photographs.', yaw: 0, pitch: 41 },
            { id: 'portrait-info', type: 'info', label: 'Family portraits', text: 'Portraits of the Nawab family line the walls. Your guide explains who is who and how the family shaped Dhaka.', yaw: -74, pitch: 34 },
            { id: 'to-ball', type: 'scene', label: 'Ballroom', yaw: 90, pitch: 3, target: 'ballroom' },
            { id: 'to-stair2', type: 'scene', label: 'Back to the staircase', yaw: 180, pitch: 2, target: 'grand-stair' }
          ] },
        { id: 'ballroom', title: 'Ballroom', panorama: '/assets/img/pano/ahsan-ballroom.svg', thumb: 'photo-1625244724120-1fd1d34d00f6', thumbAlt: 'A gold chandelier on a white ceiling', yaw: 0, pitch: 4, hfov: 105,
          hotspots: [
            { id: 'floor-info', type: 'info', label: 'Wooden floor', text: 'A wooden dance floor laid over the brick structure — unusual in Dhaka and carefully restored.', yaw: 0, pitch: -18 },
            { id: 'to-verandah', type: 'scene', label: 'River verandah', yaw: 0, pitch: 3, target: 'verandah' },
            { id: 'to-durbar2', type: 'scene', label: 'Durbar Hall', yaw: -90, pitch: 3, target: 'durbar-hall' }
          ] },
        { id: 'verandah', title: 'River verandah', panorama: '/assets/img/pano/ahsan-verandah.svg', thumb: 'photo-1692599338360-2ed390c060d9', thumbAlt: 'A large pink palace beside a green park', yaw: 0, pitch: 2, hfov: 100,
          hotspots: [
            { id: 'boats-info', type: 'info', label: 'River traffic', text: 'Wooden boats and launches still cross the Buriganga here at dusk — the best light of the tour.', yaw: 0, pitch: -1 },
            { id: 'to-ball2', type: 'scene', label: 'Back to the ballroom', yaw: 180, pitch: 4, target: 'ballroom' }
          ] }
      ],
      faq: [
        { q: 'How long should we plan?', a: 'The guided route takes about 75 minutes. Allow extra time for the ticket queue on weekends.' },
        { q: 'Can children join?', a: 'Yes. Children get a 30% discount on the guide fee; the museum sets its own ticket price for children.' }
      ]
    },
    {
      id: 'sonargaon',
      name: 'Sonargaon Folk Art Museum',
      subtitle: 'Folk art and crafts',
      city: 'Narayanganj',
      area: 'Sonargaon, Narayanganj',
      category: 'museum',
      poster: 'photo-1603293000399-9d6a8fdbe44e',
      posterAlt: 'A large white mansion beside a pond at Sonargaon',
      gallery: [
        { id: 'photo-1592916484898-905e40f9e61d', alt: 'A white and brown old building among green trees' },
        { id: 'photo-1646498310834-e0f0c463d58f', alt: 'A carved wooden door with a decorative pattern' },
        { id: 'photo-1646498312885-1cdf12ffe9a2', alt: 'An old building with a wooden door and steps' }
      ],
      durationMin: 120,
      priceFrom: null,
      entryNote: 'Museum and grounds ticket bought at the gate (not included).',
      summary: 'Bara Sardar Bari by its pond, a courtyard of arches, the folk gallery of nakshi kantha and pottery, and the craft lane where artisans work. Four scenes to preview the grounds before a relaxed two-hour visit.',
      highlights: ['Bara Sardar Bari mansion by the pond', 'Inner courtyard of arches', 'Nakshi kantha and terracotta in the folk gallery', 'Craft lane with working artisans'],
      guideIds: ['farhana', 'rafiq', 'sabrina'],
      includes: ['Guide for the museum and grounds', 'Introductions to artisans in the craft lane (when present)', 'Suggested lunch stops nearby', 'Route printed on WhatsApp'],
      excludes: ['Museum and grounds ticket', 'Transport from Dhaka (about 1–1.5 hours by road)', 'Craft purchases', 'Lunch'],
      practical: {
        meeting: 'At the main entrance of the folk art museum grounds; details are shared on WhatsApp after confirmation.',
        bring: 'Cash for small craft purchases, comfortable shoes, sun protection.',
        access: 'Wide paved paths around the pond; the mansion has steps. Ask us for an easier route.',
        weather: 'The grounds are open-air. In heavy rain we stay longer in the galleries.'
      },
      scenes: [
        { id: 'sardar-bari', title: 'Bara Sardar Bari', panorama: '/assets/img/pano/sonargaon-sardar-bari.svg', thumb: 'photo-1603293000399-9d6a8fdbe44e', thumbAlt: 'A large white mansion beside a pond at Sonargaon', yaw: 0, pitch: 4, hfov: 100,
          hotspots: [
            { id: 'bari-info', type: 'info', label: 'A merchant mansion', text: 'Built for a wealthy family and restored as part of the museum grounds. The arched front faces the pond.', yaw: 0, pitch: 6 },
            { id: 'pond-info', type: 'info', label: 'The pond', text: 'Ponds like this cooled the house and gave it a reflection at dusk.', yaw: 22, pitch: -3 },
            { id: 'to-court', type: 'scene', label: 'Inner courtyard', yaw: 0, pitch: 0, target: 'courtyard' },
            { id: 'to-lane', type: 'scene', label: 'Craft lane', yaw: 90, pitch: 0, target: 'craft-lane' }
          ] },
        { id: 'courtyard', title: 'Inner courtyard', panorama: '/assets/img/pano/sonargaon-courtyard.svg', thumb: 'photo-1592916484898-905e40f9e61d', thumbAlt: 'A white and brown old building among green trees', yaw: 0, pitch: 6, hfov: 105,
          hotspots: [
            { id: 'arch-info', type: 'info', label: 'Arcade of arches', text: 'Rooms open onto a shaded arcade on every side — a layout that kept the house cool in summer.', yaw: 0, pitch: 4 },
            { id: 'to-gallery', type: 'scene', label: 'Folk gallery', yaw: 0, pitch: -2, target: 'folk-gallery' },
            { id: 'to-bari', type: 'scene', label: 'Back to the mansion front', yaw: 180, pitch: -2, target: 'sardar-bari' }
          ] },
        { id: 'folk-gallery', title: 'Folk gallery', panorama: '/assets/img/pano/sonargaon-folk-gallery.svg', thumb: 'photo-1646498310834-e0f0c463d58f', thumbAlt: 'A carved wooden door with a decorative pattern', yaw: 0, pitch: 2, hfov: 100,
          hotspots: [
            { id: 'kantha-info', type: 'info', label: 'Nakshi kantha', text: 'Embroidered quilts made from layers of old saris, each telling a story in running stitch.', yaw: -81, pitch: 4 },
            { id: 'pottery-info', type: 'info', label: 'Terracotta and pottery', text: 'Everyday pots, toys and plaques from riverside potter villages.', yaw: 108, pitch: 4 },
            { id: 'to-court2', type: 'scene', label: 'Back to the courtyard', yaw: 180, pitch: -3, target: 'courtyard' }
          ] },
        { id: 'craft-lane', title: 'Craft lane', panorama: '/assets/img/pano/sonargaon-craft-lane.svg', thumb: 'photo-1646498312885-1cdf12ffe9a2', thumbAlt: 'An old building with a wooden door and steps', yaw: 0, pitch: 2, hfov: 100,
          hotspots: [
            { id: 'stall-info', type: 'info', label: 'Working stalls', text: 'Artisans sell and demonstrate jamdani, wood carving and shola craft. Who is present changes by season.', yaw: 23, pitch: -1 },
            { id: 'loom-info', type: 'info', label: 'Handlooms', text: 'If a loom is running, ask before taking photos — most weavers are happy to explain their work.', yaw: -11, pitch: 0 },
            { id: 'to-bari2', type: 'scene', label: 'Back to the mansion', yaw: -126, pitch: 2, target: 'sardar-bari' }
          ] }
      ],
      faq: [
        { q: 'Can you combine this with Panam Nagar?', a: 'Yes. Panam Nagar is next door; ask on WhatsApp for a combined half-day route and a single quote.' },
        { q: 'Is transport included?', a: 'No. We can suggest a driver, but transport is arranged and paid separately.' }
      ]
    },
    {
      id: 'panam-nagar',
      name: 'Panam Nagar',
      subtitle: 'Old merchant lanes',
      city: 'Narayanganj',
      area: 'Sonargaon, Narayanganj',
      category: 'heritage',
      poster: 'photo-1706269071705-f30a75aba3a3',
      posterAlt: 'A narrow street lined with old two-storey buildings on both sides',
      gallery: [
        { id: 'photo-1749998994238-af5c292292bb', alt: 'Old, decaying brick arches and walls' },
        { id: 'photo-1750942705514-e4830cefb2d3', alt: 'An ornate corner of an old building' },
        { id: 'photo-1718445270583-4ddae78adb1b', alt: 'A man walking down a path next to a body of water' }
      ],
      durationMin: 60,
      priceFrom: 1000,
      entryNote: 'Site ticket bought at the gate (not included).',
      summary: 'A single lane of more than fifty merchant houses from the 19th and early 20th century, with a canal behind them. Preview the lane, an ornate facade, a courtyard house and the old canal before a slow, careful walk.',
      highlights: ['The lane of merchant houses', 'Ornate facades and cast-iron details', 'A courtyard house layout', 'The old canal behind the lane'],
      guideIds: ['rafiq', 'sabrina', 'joynal'],
      includes: ['Guide for the full lane', 'Safety briefing for fragile buildings', 'Photo stops at the best light', 'Map of the lane on WhatsApp'],
      excludes: ['Site ticket', 'Transport', 'Entry into private or closed houses'],
      practical: {
        meeting: 'At the Panam Nagar gate; details are shared on WhatsApp after confirmation.',
        bring: 'Sturdy shoes; the lane surface is uneven in places.',
        access: 'One flat lane, but with broken edges. Buildings are viewed from outside.',
        weather: 'Best in the late afternoon. In heavy rain the walk is shortened.'
      },
      scenes: [
        { id: 'lane-entrance', title: 'Lane entrance', panorama: '/assets/img/pano/panam-lane-entrance.svg', thumb: 'photo-1706269071705-f30a75aba3a3', thumbAlt: 'A narrow street lined with old two-storey buildings on both sides', yaw: 0, pitch: 4, hfov: 100,
          hotspots: [
            { id: 'facade-info', type: 'info', label: 'Merchant houses', text: 'Cloth merchants built these houses along a single trade lane, each trying to outdo the next.', yaw: -20, pitch: 13 },
            { id: 'to-mid', type: 'scene', label: 'Walk down the lane', yaw: 0, pitch: 0, target: 'mid-lane' }
          ] },
        { id: 'mid-lane', title: 'Middle of the lane', panorama: '/assets/img/pano/panam-mid-lane.svg', thumb: 'photo-1750942705514-e4830cefb2d3', thumbAlt: 'An ornate corner of an old building', yaw: 0, pitch: 6, hfov: 105,
          hotspots: [
            { id: 'orn-info', type: 'info', label: 'Look up', text: 'Stucco ornament, arched windows and iron balconies mix Mughal, European and local styles.', yaw: 79, pitch: 40 },
            { id: 'to-house', type: 'scene', label: 'Courtyard house', yaw: 90, pitch: 0, target: 'courtyard-house' },
            { id: 'to-canal', type: 'scene', label: 'The old canal', yaw: 0, pitch: -1, target: 'old-canal' },
            { id: 'to-entry', type: 'scene', label: 'Back to the entrance', yaw: 180, pitch: -1, target: 'lane-entrance' }
          ] },
        { id: 'courtyard-house', title: 'Courtyard house', panorama: '/assets/img/pano/panam-courtyard-house.svg', thumb: 'photo-1749998993482-947d98aa73e0', thumbAlt: 'An old building facade with a window and a door', yaw: 0, pitch: 6, hfov: 105,
          hotspots: [
            { id: 'court-info', type: 'info', label: 'Life around a courtyard', text: 'Rooms face an open courtyard; the family lived upstairs and traded downstairs.', yaw: 0, pitch: 5 },
            { id: 'tulsi-info', type: 'info', label: 'Courtyard tree', text: 'Many houses kept a tree or a tulsi plant at the heart of the courtyard.', yaw: 45, pitch: 8 },
            { id: 'to-mid2', type: 'scene', label: 'Back to the lane', yaw: -90, pitch: -3, target: 'mid-lane' }
          ] },
        { id: 'old-canal', title: 'Old canal', panorama: '/assets/img/pano/panam-old-canal.svg', thumb: 'photo-1718445270583-4ddae78adb1b', thumbAlt: 'A man walking down a path next to a body of water', yaw: 0, pitch: 2, hfov: 100,
          hotspots: [
            { id: 'ruin-info', type: 'info', label: 'Brick ruins', text: 'Some houses are partly collapsed. Please stay on the path; your guide knows the safe spots.', yaw: -31, pitch: 3 },
            { id: 'canal-info', type: 'info', label: 'The canal', text: 'The canal protected the lane and carried goods to the river.', yaw: 0, pitch: -3 },
            { id: 'to-mid3', type: 'scene', label: 'Back to the lane', yaw: 180, pitch: 0, target: 'mid-lane' }
          ] }
      ],
      faq: [
        { q: 'Can we go inside the houses?', a: 'Most houses are fragile and closed. The tour views them from the lane; your guide points out what is open on the day.' },
        { q: 'Is it suitable for children?', a: 'Yes, with close supervision. The lane has uneven edges and old walls.' }
      ]
    },
    {
      id: 'sundarbans',
      name: 'Sundarbans Gateway',
      subtitle: 'Mangrove day trip from Mongla',
      city: 'Sundarbans',
      area: 'Mongla, Bagerhat',
      category: 'nature',
      poster: 'photo-1673777140345-e153a272b1a5',
      posterAlt: 'A man in a small boat on a river lined with trees',
      gallery: [
        { id: 'photo-1781967204226-842435dd782f', alt: 'A spotted deer with antlers in a dense, rooted forest' },
        { id: 'photo-1612103183244-7598b792bb05', alt: 'Green trees beside a river' },
        { id: 'photo-1549300461-11c5b94e8855', alt: 'Water surrounded by tall green trees' }
      ],
      durationMin: 240,
      priceFrom: null,
      entryNote: 'Forest permit and boat fee are separate and arranged with the operator.',
      summary: 'A day on the water from Mongla: the jetty, the wide Pasur river channel, a narrow creek under the mangroves, a forest watchtower and a raised boardwalk. Preview the route, then join a small group with a nature guide.',
      highlights: ['Mongla jetty and river traffic', 'Pasur river channel', 'Narrow creek under mangrove roots', 'Watchtower view over the canopy', 'Boardwalk trail (where open)'],
      guideIds: ['arif', 'mitali'],
      includes: ['Nature guide for the full day', 'Route briefing and safety talk', 'Coordination with a licensed boat operator', 'Packed water and a light snack'],
      excludes: ['Forest permits and boat fee', 'Travel to Mongla', 'Lunch on board (available from the operator)', 'Overnight stays'],
      practical: {
        meeting: 'At the Mongla jetty; the boat and the exact time are shared on WhatsApp after confirmation.',
        bring: 'Light long sleeves, insect repellent, a hat, a dry bag for phones, cash for the operator.',
        access: 'Boarding needs a few steps; boardwalks have railings. Tell us about mobility needs before booking.',
        weather: 'Trips depend on tide and weather warnings. The studio or the operator may move or cancel for safety.'
      },
      scenes: [
        { id: 'mongla-jetty', title: 'Mongla jetty', panorama: '/assets/img/pano/sundarbans-mongla-jetty.svg', thumb: 'photo-1709370359259-71d3d7e05458', thumbAlt: 'A boat docked at a jetty in the middle of a river', yaw: 0, pitch: 2, hfov: 100,
          hotspots: [
            { id: 'jetty-info', type: 'info', label: 'Boarding point', text: 'Boats leave from here with the morning tide. Arrive 30 minutes early for the safety briefing.', yaw: 20, pitch: 0 },
            { id: 'to-channel', type: 'scene', label: 'Head down the river', yaw: 0, pitch: -1, target: 'river-channel' }
          ] },
        { id: 'river-channel', title: 'Pasur river channel', panorama: '/assets/img/pano/sundarbans-river-channel.svg', thumb: 'photo-1673777140345-e153a272b1a5', thumbAlt: 'A man in a small boat on a river lined with trees', yaw: 0, pitch: 2, hfov: 100,
          hotspots: [
            { id: 'bank-info', type: 'info', label: 'Mangrove banks', text: 'Sundari and gewa trees line the banks. Watch for kingfishers and, with luck, spotted deer at the water.', yaw: -67, pitch: 2 },
            { id: 'to-creek', type: 'scene', label: 'Turn into the creek', yaw: 0, pitch: 0, target: 'narrow-creek' },
            { id: 'to-jetty', type: 'scene', label: 'Back to the jetty', yaw: 180, pitch: 0, target: 'mongla-jetty' }
          ] },
        { id: 'narrow-creek', title: 'Narrow creek', panorama: '/assets/img/pano/sundarbans-narrow-creek.svg', thumb: 'photo-1612103183244-7598b792bb05', thumbAlt: 'Green trees beside a river', yaw: 0, pitch: 2, hfov: 100,
          hotspots: [
            { id: 'root-info', type: 'info', label: 'Breathing roots', text: 'Pneumatophores push up from the mud so the trees can breathe at high tide.', yaw: 67, pitch: -3 },
            { id: 'tide-info', type: 'info', label: 'Tide line', text: 'The water here rises and falls twice a day; boat times follow the tide.', yaw: -42, pitch: -5 },
            { id: 'to-tower', type: 'scene', label: 'Climb the watchtower', yaw: 11, pitch: 7, target: 'watchtower' },
            { id: 'to-river', type: 'scene', label: 'Back to the river', yaw: 180, pitch: -2, target: 'river-channel' }
          ] },
        { id: 'watchtower', title: 'Forest watchtower', panorama: '/assets/img/pano/sundarbans-watchtower.svg', thumb: 'photo-1549300461-11c5b94e8855', thumbAlt: 'Water surrounded by tall green trees', yaw: 0, pitch: -4, hfov: 105,
          hotspots: [
            { id: 'canopy-info', type: 'info', label: 'Over the canopy', text: 'From the top you see how creeks thread through the forest. Keep voices low — wildlife is close.', yaw: 37, pitch: -6 },
            { id: 'to-board', type: 'scene', label: 'Down to the boardwalk', yaw: -104, pitch: -7, target: 'boardwalk' }
          ] },
        { id: 'boardwalk', title: 'Boardwalk trail', panorama: '/assets/img/pano/sundarbans-boardwalk.svg', thumb: 'photo-1781967204257-3d37d7f9c02a', thumbAlt: 'A spotted deer standing in a misty forest', yaw: 0, pitch: 2, hfov: 100,
          hotspots: [
            { id: 'trail-info', type: 'info', label: 'Stay on the boards', text: 'The raised trail protects roots and keeps you above the mud. Some sections close for repair.', yaw: 0, pitch: -1 },
            { id: 'deer-info', type: 'info', label: 'Spotted deer', text: 'Deer often feed near the trail early in the day. Watch quietly and never feed them.', yaw: -23, pitch: -2 },
            { id: 'to-creek2', type: 'scene', label: 'Back to the creek', yaw: 180, pitch: -1, target: 'narrow-creek' }
          ] }
      ],
      faq: [
        { q: 'Will we see a tiger?', a: 'Very unlikely, and we never promise wildlife sightings. The tour is about the forest, the river and its smaller residents.' },
        { q: 'What if the weather turns?', a: 'Safety comes first. If there is a weather warning, the operator may not sail; we offer another date.' }
      ]
    },
    {
      id: 'bay-crest-hotel',
      name: 'Bay Crest Hotel',
      subtitle: 'Lobby, rooms and rooftop preview',
      city: 'Chattogram',
      area: 'Agrabad, Chattogram',
      category: 'hotel',
      poster: 'photo-1782890790046-2aefb0b503cb',
      posterAlt: 'A modern hotel lobby with lounge seating and a reception desk',
      gallery: [
        { id: 'photo-1660557989695-14fac79c086d', alt: 'A black marble reception desk with gold trim in a hotel lobby' },
        { id: 'photo-1587702068694-a909ef4aa346', alt: 'A lobby lounge with leather sofas and armchairs' },
        { id: 'photo-1596436889106-be35e843f974', alt: 'White lounge chairs and umbrellas beside a swimming pool under palm trees' }
      ],
      durationMin: 45,
      priceFrom: null,
      entryNote: 'Walk-through only; rooms and venue hire are quoted by the hotel.',
      summary: 'A sample hotel walk-through for event planners and families: lobby, lounge, conference hall and the rooftop pool deck over the port city. "Bay Crest Hotel" is a fictional demo venue for this theme.',
      highlights: ['Lobby and reception', 'Lounge seating for small meetings', 'Conference hall set for 60', 'Rooftop pool deck at blue hour'],
      guideIds: ['tanvir', 'sabrina'],
      includes: ['Host-led walk-through', 'Floor plan and capacity sheet on WhatsApp', 'Time to ask questions about events'],
      excludes: ['Room booking or venue hire', 'Food and drinks', 'Parking'],
      practical: {
        meeting: 'At the reception desk; your host meets you there.',
        bring: 'Your guest count and event date if you are planning one.',
        access: 'Lifts to every floor; the pool deck has a ramp.',
        weather: 'The rooftop may close in storms; the rest is indoors.'
      },
      scenes: [
        { id: 'lobby', title: 'Lobby and reception', panorama: '/assets/img/pano/hotel-lobby.svg', thumb: 'photo-1660557989695-14fac79c086d', thumbAlt: 'A black marble reception desk with gold trim in a hotel lobby', yaw: 0, pitch: 2, hfov: 105,
          hotspots: [
            { id: 'desk-info', type: 'info', label: 'Reception', text: 'Your host meets you here. Ask for the event planner sheet if you are planning a function.', yaw: 0, pitch: -6 },
            { id: 'to-lounge', type: 'scene', label: 'Lounge', yaw: 101, pitch: -1, target: 'lounge' },
            { id: 'to-roof', type: 'scene', label: 'Lift to the rooftop', yaw: -79, pitch: -1, target: 'rooftop' }
          ] },
        { id: 'lounge', title: 'Lounge', panorama: '/assets/img/pano/hotel-lounge.svg', thumb: 'photo-1587702068694-a909ef4aa346', thumbAlt: 'A lobby lounge with leather sofas and armchairs', yaw: 0, pitch: 0, hfov: 105,
          hotspots: [
            { id: 'city-info', type: 'info', label: 'City windows', text: 'Floor-to-ceiling windows over the street; the corner seats are the quietest for meetings.', yaw: 90, pitch: 4 },
            { id: 'to-hall', type: 'scene', label: 'Conference hall', yaw: 0, pitch: -1, target: 'conference-hall' },
            { id: 'to-lobby', type: 'scene', label: 'Back to the lobby', yaw: -90, pitch: -1, target: 'lobby' }
          ] },
        { id: 'conference-hall', title: 'Conference hall', panorama: '/assets/img/pano/hotel-conference-hall.svg', thumb: 'photo-1431540015161-0bf868a2d407', thumbAlt: 'A boardroom with an oval wooden table and chairs', yaw: 0, pitch: 2, hfov: 105,
          hotspots: [
            { id: 'screen-info', type: 'info', label: 'Screen and sound', text: 'A projector and a two-microphone sound kit are standard; ask the hotel for more.', yaw: 0, pitch: 5 },
            { id: 'tables-info', type: 'info', label: 'Layouts', text: 'Shown in a classroom layout for about 60. Banquet and U-shape layouts are possible.', yaw: 63, pitch: -11 },
            { id: 'to-lounge2', type: 'scene', label: 'Back to the lounge', yaw: 180, pitch: -1, target: 'lounge' }
          ] },
        { id: 'rooftop', title: 'Rooftop pool deck', panorama: '/assets/img/pano/hotel-rooftop.svg', thumb: 'photo-1596436889106-be35e843f974', thumbAlt: 'White lounge chairs and umbrellas beside a swimming pool under palm trees', yaw: 0, pitch: 0, hfov: 100,
          hotspots: [
            { id: 'port-info', type: 'info', label: 'Port lights', text: 'At blue hour the port cranes and the city lights come on across the skyline.', yaw: -24, pitch: 0 },
            { id: 'pool-info', type: 'info', label: 'Pool deck', text: 'Open to hotel guests; event hire after 19:00 by arrangement with the hotel.', yaw: 0, pitch: -10 },
            { id: 'to-lobby2', type: 'scene', label: 'Lift to the lobby', yaw: 180, pitch: 0, target: 'lobby' }
          ] }
      ],
      faq: [
        { q: 'Is this a real hotel?', a: 'No. Bay Crest Hotel is a fictional demo venue for this theme. Replace it with your own client venue.' },
        { q: 'Can I book a room through this tour?', a: 'No. The walk-through is a preview; rooms and venue hire are booked directly with the hotel.' }
      ]
    },
    {
      id: 'curzon-campus',
      name: 'Curzon Hall Campus',
      subtitle: 'Campus architecture walk',
      city: 'Dhaka',
      area: 'Shahbag, Dhaka',
      category: 'campus',
      poster: 'photo-1648201158624-7141d2bb44e9',
      posterAlt: 'A large red brick building with many windows',
      gallery: [
        { id: 'photo-1626964143945-b13d22dfe399', alt: 'A brown building beside a green lawn' },
        { id: 'photo-1656007190684-e4f575c37e99', alt: 'A grassy area with buildings in the background' },
        { id: 'photo-1541829070764-84a7d30dd3f3', alt: 'Rows of wooden desks and chairs in an empty university lecture hall' }
      ],
      durationMin: 60,
      priceFrom: null,
      entryNote: 'Campus grounds are free to walk; some buildings are open to visitors only on certain days.',
      summary: 'The red-brick Curzon Hall, its arched arcades, the inner quadrangle and a lecture hall. Preview the route for alumni visits, school groups and architecture students.',
      highlights: ['Front lawn and the red-brick facade', 'Arched arcade', 'Inner quadrangle', 'A lecture hall (when open)'],
      guideIds: ['tanvir', 'nusrat', 'joynal'],
      includes: ['Guide for the campus walk', 'Architecture notes for students', 'Group photo stop on the front lawn'],
      excludes: ['Access to closed buildings', 'Transport', 'Food'],
      practical: {
        meeting: 'At the front lawn; details are shared on WhatsApp after confirmation.',
        bring: 'Quiet voices near classes and exam halls.',
        access: 'Level lawns and paved paths; the arcade has a few steps.',
        weather: 'The arcade gives shelter in rain.'
      },
      scenes: [
        { id: 'front-lawn', title: 'Front lawn', panorama: '/assets/img/pano/campus-front-lawn.svg', thumb: 'photo-1648201158624-7141d2bb44e9', thumbAlt: 'A large red brick building with many windows', yaw: 0, pitch: 4, hfov: 100,
          hotspots: [
            { id: 'hall-info', type: 'info', label: 'Red brick and arches', text: 'Built in the early 1900s, the hall blends Mughal arches and domes with European proportions.', yaw: 0, pitch: 8 },
            { id: 'to-arcade', type: 'scene', label: 'Into the arcade', yaw: 0, pitch: 1, target: 'arcade' }
          ] },
        { id: 'arcade', title: 'Arched arcade', panorama: '/assets/img/pano/campus-arcade.svg', thumb: 'photo-1626964143945-b13d22dfe399', thumbAlt: 'A brown building beside a green lawn', yaw: 0, pitch: 4, hfov: 105,
          hotspots: [
            { id: 'arcade-info', type: 'info', label: 'Shade by design', text: 'Deep arcades keep classrooms cool and dry — a practical answer to Dhaka sun and monsoon.', yaw: 22, pitch: 12 },
            { id: 'to-quad', type: 'scene', label: 'Inner quadrangle', yaw: 90, pitch: -4, target: 'quadrangle' },
            { id: 'to-lawn', type: 'scene', label: 'Back to the lawn', yaw: 180, pitch: 0, target: 'front-lawn' }
          ] },
        { id: 'quadrangle', title: 'Inner quadrangle', panorama: '/assets/img/pano/campus-quadrangle.svg', thumb: 'photo-1656007190684-e4f575c37e99', thumbAlt: 'A grassy area with buildings in the background', yaw: 0, pitch: 6, hfov: 105,
          hotspots: [
            { id: 'tree-info', type: 'info', label: 'The old tree', text: 'Generations of students have met under the courtyard trees between classes.', yaw: -53, pitch: 28 },
            { id: 'to-lecture', type: 'scene', label: 'Lecture hall', yaw: 0, pitch: 0, target: 'lecture-hall' },
            { id: 'to-arcade2', type: 'scene', label: 'Back to the arcade', yaw: -90, pitch: 0, target: 'arcade' }
          ] },
        { id: 'lecture-hall', title: 'Lecture hall', panorama: '/assets/img/pano/campus-lecture-hall.svg', thumb: 'photo-1541829070764-84a7d30dd3f3', thumbAlt: 'Rows of wooden desks and chairs in an empty university lecture hall', yaw: 0, pitch: 2, hfov: 105,
          hotspots: [
            { id: 'board-info', type: 'info', label: 'Lecture room', text: 'Visits happen only when the room is free; your guide checks on the day.', yaw: 0, pitch: 4 },
            { id: 'to-quad2', type: 'scene', label: 'Back to the quadrangle', yaw: 180, pitch: -1, target: 'quadrangle' }
          ] }
      ],
      faq: [
        { q: 'Can school groups book?', a: 'Yes, up to 12 per guide. For larger groups we split into two guides; ask on WhatsApp.' },
        { q: 'Are classrooms always open?', a: 'No. Teaching comes first; rooms are visited only when free.' }
      ]
    }
  ],

  /* Six scenes for the landing scene strip: [tourId, sceneId] */
  featuredScenes: [
    ['lalbagh', 'pari-bibi'],
    ['ahsan-manzil', 'durbar-hall'],
    ['sundarbans', 'narrow-creek'],
    ['panam-nagar', 'mid-lane'],
    ['sonargaon', 'folk-gallery'],
    ['bay-crest-hotel', 'rooftop']
  ],
  /* The landing teaser viewer shows this tour's first scene */
  teaserTour: 'ahsan-manzil',

  guides: [
    { id: 'nusrat', name: 'Nusrat Jahan', initials: 'NJ', photo: null, languages: ['Bangla', 'English'], specialties: ['Mughal architecture', 'Old Dhaka stories'], years: 9, rating: 4.9, tours: ['lalbagh', 'ahsan-manzil', 'curzon-campus'],
      bio: 'Nusrat grew up two lanes from Lalbagh and studied architecture history. She leads slow, story-led walks and is good at keeping teenagers interested.',
      quote: 'She knew why every gate faces the way it does. My parents loved it.', slots: ['Sat 09:00', 'Sat 16:00', 'Sun 09:00', 'Tue 16:00', 'Thu 09:00'] },
    { id: 'tanvir', name: 'Tanvir Ahmed', initials: 'TA', photo: null, languages: ['Bangla', 'English'], specialties: ['Architecture and design', 'Event venues'], years: 6, rating: 4.7, tours: ['lalbagh', 'bay-crest-hotel', 'curzon-campus'],
      bio: 'An architect by training, Tanvir leads campus walks for students and venue walk-throughs for event planners, with floor plans ready on WhatsApp.',
      quote: 'Clear, practical and on time. The capacity sheet saved us a second visit.', slots: ['Sat 16:00', 'Mon 09:00', 'Mon 16:00', 'Wed 09:00', 'Thu 16:00'] },
    { id: 'farhana', name: 'Farhana Akter', initials: 'FA', photo: null, languages: ['Bangla', 'English'], specialties: ['Nawabi history', 'Folk crafts'], years: 11, rating: 4.9, tours: ['ahsan-manzil', 'sonargaon'],
      bio: 'Farhana worked in museum education for a decade. She connects objects to the people who made and used them, and adapts the pace for older visitors.',
      quote: 'Our grandmother walked the whole palace because Farhana set the pace for her.', slots: ['Sun 09:00', 'Sun 16:00', 'Tue 09:00', 'Wed 16:00'] },
    { id: 'rafiq', name: 'Rafiqul Islam', initials: 'RI', photo: null, languages: ['Bangla'], specialties: ['Folk crafts', 'Village heritage'], years: 14, rating: 4.8, tours: ['sonargaon', 'panam-nagar'],
      bio: 'Rafiq is from Sonargaon and knows many of the artisans by name. His tours are in Bangla, with plenty of time to watch the craft lane at work.',
      quote: 'He introduced us to a weaver we would never have found ourselves.', slots: ['Sat 09:00', 'Mon 09:00', 'Tue 16:00', 'Thu 09:00'] },
    { id: 'mitali', name: 'Mitali Das', initials: 'MD', photo: null, languages: ['Bangla', 'English'], specialties: ['River ecology', 'Family tours'], years: 7, rating: 4.8, tours: ['sundarbans', 'lalbagh'],
      bio: 'Mitali studied environmental science in Khulna and leads river days with a calm safety briefing and a sharp eye for birds.',
      quote: 'The kids still talk about the breathing roots.', slots: ['Sat 09:00', 'Sun 09:00', 'Wed 09:00', 'Thu 16:00'] },
    { id: 'arif', name: 'Arif Hossain', initials: 'AH', photo: null, languages: ['Bangla', 'English'], specialties: ['River ecology', 'Photography walks'], years: 10, rating: 4.6, tours: ['sundarbans', 'ahsan-manzil'],
      bio: 'A wildlife photographer turned guide, Arif plans routes around the light and the tide and helps guests get the shot without disturbing anything.',
      quote: 'Patient, quiet and he knew exactly where the kingfishers sit.', slots: ['Sun 16:00', 'Mon 09:00', 'Tue 09:00', 'Thu 09:00'] },
    { id: 'sabrina', name: 'Sabrina Karim', initials: 'SK', photo: null, languages: ['English', 'Bangla'], specialties: ['Accessible routes', 'Photography walks'], years: 5, rating: 4.7, tours: ['sonargaon', 'panam-nagar', 'bay-crest-hotel'],
      bio: 'Sabrina plans step-free and shorter routes for guests with mobility needs, and checks every path before the visit.',
      quote: 'She planned a route my father could manage in his wheelchair.', slots: ['Sat 16:00', 'Mon 16:00', 'Wed 09:00', 'Wed 16:00'] },
    { id: 'joynal', name: 'Joynal Abedin', initials: 'JA', photo: null, languages: ['Bangla'], specialties: ['Old Dhaka stories', 'Mughal architecture'], years: 18, rating: 4.9, tours: ['lalbagh', 'panam-nagar', 'curzon-campus'],
      bio: 'Joynal has guided in Old Dhaka for almost two decades. His Bangla walks are full of local sayings, food stops and family histories.',
      quote: 'Like walking with an uncle who knows everyone in Old Dhaka.', slots: ['Sun 09:00', 'Tue 09:00', 'Tue 16:00', 'Thu 16:00'] }
  ],

  /* Demo availability grid (a snapshot; the studio confirms real slots on WhatsApp). capacity = guests per slot. */
  slots: [
    { id: 'sat-0900', day: 'Sat', time: '09:00', capacity: 12, taken: 7 },
    { id: 'sat-1600', day: 'Sat', time: '16:00', capacity: 12, taken: 10 },
    { id: 'sun-0900', day: 'Sun', time: '09:00', capacity: 12, taken: 3 },
    { id: 'sun-1600', day: 'Sun', time: '16:00', capacity: 12, taken: 12 },
    { id: 'mon-0900', day: 'Mon', time: '09:00', capacity: 12, taken: 5 },
    { id: 'mon-1600', day: 'Mon', time: '16:00', capacity: 12, taken: 2 },
    { id: 'tue-0900', day: 'Tue', time: '09:00', capacity: 12, taken: 0 },
    { id: 'tue-1600', day: 'Tue', time: '16:00', capacity: 12, taken: 8 },
    { id: 'wed-0900', day: 'Wed', time: '09:00', capacity: 12, taken: 4 },
    { id: 'wed-1600', day: 'Wed', time: '16:00', capacity: 12, taken: 11 },
    { id: 'thu-0900', day: 'Thu', time: '09:00', capacity: 12, taken: 6 },
    { id: 'thu-1600', day: 'Thu', time: '16:00', capacity: 12, taken: 1 }
  ],

  pricingTiers: [
    { id: 'shared', name: 'Shared small group', price: 'category', unit: 'per person', group: 'Up to 12 guests per guide', points: ['Join other guests on a fixed slot', 'Guide fee by tour type', 'Children get a 30% discount', 'Best for couples and solo visitors'] },
    { id: 'private', name: 'Private group', price: 'private', unit: 'per person + private guide fee', group: 'Your group only, 1–12 guests', featured: true, points: ['Your own guide and pace', 'Same per-person fee plus one private guide fee', 'Pick Bangla or English', 'Best for families and school groups'] },
    { id: 'custom', name: 'Studio day', price: 'quote', unit: 'quoted on WhatsApp', group: 'Groups over 12 or two tours in a day', points: ['Two tours planned into one day', 'Extra guides for big groups', 'Optional 360° recording of your venue', 'Quote confirmed by a person'] }
  ],

  trust: ['Recorded 360° tours', 'Local guides', 'Small groups up to 12', 'Bangla or English', 'Free look-around preview', 'Confirmed by a person on WhatsApp'],

  reviews: [
    { name: 'Shahana', tour: 'lalbagh', rating: 5, text: 'We looked around the fort on the 360° preview the night before, so my mother knew where the steps were. The walk itself was lovely.', date: '2026-11-22' },
    { name: 'Imran', tour: 'sundarbans', rating: 5, text: 'Clear about permits and the boat fee from the start. No surprises on the day, and the creek was the highlight.', date: '2026-11-08' },
    { name: 'Lamia', tour: 'ahsan-manzil', rating: 4, text: 'Great stories in the Durbar Hall. The ticket queue was long on Friday, so go early.', date: '2026-10-30' },
    { name: 'Rezaul', tour: 'curzon-campus', rating: 5, text: 'Took 11 architecture students. Booking on WhatsApp was quick and the guide had plans ready.', date: '2026-10-12' },
    { name: 'Priya', tour: 'panam-nagar', rating: 5, text: 'The preview showed us exactly which part of the lane to save for the evening light.', date: '2026-09-27' },
    { name: 'Mahmud', tour: 'bay-crest-hotel', rating: 4, text: 'Useful walk-through for our event planning; the capacity sheet came the same day.', date: '2026-09-14' }
  ],

  faq: [
    { q: 'What does "360° tour" mean here?', a: 'Each scene is a recorded panorama you can drag to look around in any direction, with pins for information and links to the next scene. It is a recording, not a live camera.' },
    { q: 'Do I need a VR headset?', a: 'No. The tours work in any modern browser on a phone, tablet or computer. Drag, swipe or use the arrow keys to look around.' },
    { q: 'How big can my group be?', a: 'From 1 to 12 guests per booking and guide. For bigger groups we add guides — ask us on WhatsApp for a quote.' },
    { q: 'How is my booking confirmed?', a: 'You send a request on WhatsApp from this site. A person at the studio checks the guide and the slot and replies to confirm. Nothing is reserved or charged on this site.' },
    { q: 'Are entry tickets included?', a: 'Usually not. Venue entry, museum tickets, forest permits and boat fees are separate unless a tour clearly lists them as included.' },
    { q: 'What happens if it rains?', a: 'Most tours run in light rain. In heavy rain or a weather warning we shorten, move or reschedule the visit with you.' },
    { q: 'Can we change or cancel?', a: 'Yes. Free changes and cancellations up to 24 hours before the confirmed slot. See the cancellation tab in our policies.' },
    { q: 'Which languages do guides speak?', a: 'Every tour is available in Bangla; most are also available in English. Choose the language when you book.' }
  ],

  districts: ['Bagerhat', 'Bandarban', 'Barguna', 'Barishal', 'Bhola', 'Bogura', 'Brahmanbaria', 'Chandpur', 'Chapai Nawabganj', 'Chattogram', 'Chuadanga', 'Cox\'s Bazar', 'Cumilla', 'Dhaka', 'Dinajpur', 'Faridpur', 'Feni', 'Gaibandha', 'Gazipur', 'Gopalganj', 'Habiganj', 'Jamalpur', 'Jashore', 'Jhalokathi', 'Jhenaidah', 'Joypurhat', 'Khagrachhari', 'Khulna', 'Kishoreganj', 'Kurigram', 'Kushtia', 'Lakshmipur', 'Lalmonirhat', 'Madaripur', 'Magura', 'Manikganj', 'Meherpur', 'Moulvibazar', 'Munshiganj', 'Mymensingh', 'Naogaon', 'Narail', 'Narayanganj', 'Narsingdi', 'Natore', 'Netrokona', 'Nilphamari', 'Noakhali', 'Pabna', 'Panchagarh', 'Patuakhali', 'Pirojpur', 'Rajbari', 'Rajshahi', 'Rangamati', 'Rangpur', 'Satkhira', 'Shariatpur', 'Sherpur', 'Sirajganj', 'Sunamganj', 'Sylhet', 'Tangail', 'Thakurgaon']
};
