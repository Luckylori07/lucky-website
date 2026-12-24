/* ============================================================
   LUCKY — Data Layer: Catalog, Lucky Box, Customizer & Content
   ============================================================ */

const LUCKY_ANNOUNCEMENTS = [
  'FREE SHIPPING ON ORDERS OVER €100',
  'HANDMADE IN ITALY · SECOND-HAND, REIMAGINED',
  'LUCKY DAY — ONE RANDOM DAY EVERY MONTH · 20% TO 60% OFF'
];

// Reusable Four-Leaf Clover SVG helpers
const CLOVER_SOLID_SVG = (size = 16, cls = '') => `
<svg class="${cls}" viewBox="0 0 100 100" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">
  <path d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(-45 50 50)"/>
  <path d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(45 50 50)"/>
  <path d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(135 50 50)"/>
  <path d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(225 50 50)"/>
  <path d="M50 52Q48 76 58 92" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" fill="none"/>
</svg>`;

const CLOVER_OUTLINE_SVG = (size = 16, cls = '') => `
<svg class="${cls}" viewBox="0 0 100 100" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round" aria-hidden="true">
  <path d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(-45 50 50)" fill="#ffffff"/>
  <path d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(45 50 50)" fill="#ffffff"/>
  <path d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(135 50 50)" fill="#ffffff"/>
  <path d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(225 50 50)" fill="#ffffff"/>
  <path d="M50 52Q48 76 58 92" stroke-linecap="round"/>
</svg>`;

const LUCKY_WORDMARK_SVG = (cls = '') => `
<svg class="${cls}" viewBox="0 0 292 142" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M98 14L20 130H268L276 121H36.5L108.5 14H98Z" fill="currentColor" />
  <path d="M161 30L106 108H277L284 100H120.5L170.5 30H161Z" fill="currentColor" />
  <path d="M148 80.5C145.5 88.5 143 93.8 145.4 95.8C147.8 97.8 153.5 92.2 158.6 81.5C156.2 89.2 154.6 95.2 157.4 96.4C159.8 97.4 163.8 93.5 167.2 88.5M179.8 81.2C176.2 79.6 170.8 82.8 168.4 88.8C166.2 94.4 169.4 97.8 174.6 96.2C178.4 95 182 91.6 184.4 87.6M196.2 65.5L183.8 96.5M200.4 80.5C195.8 85 190.4 88.4 186.8 89.5C190.8 90.2 193.6 93.2 196 95.6C198.2 97.8 202.2 95.4 205.8 90.4M211.2 81.2C208.6 88.6 206.4 94.6 209.2 96.2C212.2 97.8 218.2 91.8 222.8 81.4C220.6 88.2 214.2 108.5 206.4 117.4C201.4 123 196.6 121.6 197.2 116.8C197.9 111.2 206.2 104 218.6 97.6C225.4 94.2 232.2 90.8 238.4 87.4"
    stroke="currentColor" stroke-width="5.1" stroke-linecap="round" stroke-linejoin="round" fill="none" />
</svg>`;

const LUCKY_CATEGORIES = [
  {
    id: 't-shirts',
    label: 'T-SHIRTS',
    title: 'T-Shirts',
    subtitle: 'Heavyweight vintage cotton tees reworked with tonal clover embroidery.',
    image: 'assets/cat-tshirts.jpg'
  },
  {
    id: 'hoodies',
    label: 'HOODIES',
    title: 'Hoodies',
    subtitle: 'Sun-faded, boxy second-hand fleece rebuilt by hand in our Italian studio.',
    image: 'assets/cat-hoodies.jpg'
  },
  {
    id: 'jeans',
    label: 'JEANS',
    title: 'Jeans',
    subtitle: 'Straight and relaxed vintage denim rescued, washed, and signature-stitched.',
    image: 'assets/cat-jeans.jpg'
  }
];

const LUCKY_PRODUCTS = [
  {
    id: 'essential-clover-tee',
    name: 'Essential Clover Tee',
    category: 't-shirts',
    categoryLabel: 'T-SHIRTS',
    price: 45,
    tag: '1-of-1 Reworked',
    shortDesc: 'Boxy heavyweight vintage tee with matte chest embroidery.',
    description: 'Sourced from curated Italian vintage archives and professionally sanitized, reshaped to a slightly boxy modern drop-shoulder fit, and finished with our signature tonal four-leaf clover embroidery on the left chest.',
    fabric: '100% Heavyweight Vintage Cotton (240–270 GSM)',
    origin: 'Reworked & stitched in Italy',
    condition: 'Grade A Pre-Loved — Subtle natural fade unique to each piece',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    image: 'assets/cat-tshirts.jpg',
    gallery: ['assets/cat-tshirts.jpg', 'assets/atelier-story.jpg', 'assets/story-macro.jpg'],
    colors: [
      { name: 'Ecru Cream', hex: '#ece7da', filter: 'none' },
      { name: 'Muted Olive', hex: '#7c8763', filter: 'sepia(0.32) hue-rotate(34deg) saturate(1.15) brightness(0.76) contrast(1.06)' },
      { name: 'Washed Black', hex: '#282c28', filter: 'grayscale(1) brightness(0.42) contrast(1.25)' }
    ]
  },
  {
    id: 'atelier-boxy-tee',
    name: 'Atelier Boxy Tee',
    category: 't-shirts',
    categoryLabel: 'T-SHIRTS',
    price: 52,
    tag: 'Limited Drop',
    shortDesc: 'Garment-dyed olive cotton tee with raw hem rework.',
    description: 'Each Atelier Boxy Tee begins as an oversized second-hand blank, custom garment-dyed in muted botanical olive and finished with double-needle collar reinforcement and subtle clover insignia.',
    fabric: '100% Reworked Cotton Jersey (260 GSM)',
    origin: 'Hand-dyed & finished in Italy',
    condition: 'Grade A Reworked — Individual dye tonal variation',
    sizes: ['S', 'M', 'L', 'XL'],
    image: 'assets/cat-tshirts.jpg',
    gallery: ['assets/cat-tshirts.jpg', 'assets/story-macro.jpg', 'assets/atelier-story.jpg'],
    colors: [
      { name: 'Muted Olive', hex: '#7c8763', filter: 'sepia(0.32) hue-rotate(34deg) saturate(1.15) brightness(0.74) contrast(1.08)' },
      { name: 'Forest Green', hex: '#21382a', filter: 'sepia(0.42) hue-rotate(85deg) saturate(1.2) brightness(0.55) contrast(1.2)' },
      { name: 'Ecru Cream', hex: '#ece7da', filter: 'none' }
    ]
  },
  {
    id: 'lucky-archive-tee',
    name: 'Lucky Archive Tee',
    category: 't-shirts',
    categoryLabel: 'T-SHIRTS',
    price: 49,
    tag: 'Bestseller',
    shortDesc: 'Washed charcoal second-hand tee with soft vintage drape.',
    description: 'Selected for its naturally broken-in drape, the Lucky Archive Tee pairs minimal streetwear proportions with high-density dark clover stitching for an effortless everyday staple.',
    fabric: '100% Combed Vintage Cotton',
    origin: 'Curated & embroidered in Italy',
    condition: 'Grade A Pre-Loved — Soft aged handfeel',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    image: 'assets/cat-tshirts.jpg',
    gallery: ['assets/cat-tshirts.jpg', 'assets/atelier-story.jpg', 'assets/story-macro.jpg'],
    colors: [
      { name: 'Vintage Stone', hex: '#aaa69a', filter: 'saturate(0.35) brightness(0.84) contrast(1.08)' },
      { name: 'Washed Black', hex: '#252925', filter: 'grayscale(1) brightness(0.45) contrast(1.22)' },
      { name: 'Sage Mist', hex: '#9fb098', filter: 'sepia(0.22) hue-rotate(55deg) saturate(0.95) brightness(0.88)' }
    ]
  },
  {
    id: 'reworked-olive-hoodie',
    name: 'Reworked Olive Hoodie',
    category: 'hoodies',
    categoryLabel: 'HOODIES',
    price: 88,
    tag: 'Signature Piece',
    shortDesc: 'Heavyweight washed olive-charcoal fleece with sage clover.',
    description: 'Our signature silhouette. Reconstructed from heavyweight second-hand cotton fleece, sun-washed to a deep olive-charcoal hue, and embroidered with a subtle sage-grey four-leaf clover across the heart.',
    fabric: '85% Vintage Cotton / 15% Poly Heavy Fleece (420 GSM)',
    origin: 'Reworked & embroidered in Italy',
    condition: 'Grade A Reworked — Naturally faded seams',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    image: 'assets/cat-hoodies.jpg',
    gallery: ['assets/cat-hoodies.jpg', 'assets/story-macro.jpg', 'assets/hero-model.jpg'],
    colors: [
      { name: 'Olive Charcoal', hex: '#484d42', filter: 'none' },
      { name: 'Ecru Cream', hex: '#e8e2d3', filter: 'brightness(1.42) saturate(0.6) contrast(0.95)' },
      { name: 'Deep Forest', hex: '#1e3326', filter: 'hue-rotate(52deg) saturate(1.35) brightness(0.82) contrast(1.12)' }
    ]
  },
  {
    id: 'everyday-clover-hoodie',
    name: 'Everyday Clover Hoodie',
    category: 'hoodies',
    categoryLabel: 'HOODIES',
    price: 82,
    tag: '1-of-1 Reworked',
    shortDesc: 'Relaxed drop-shoulder hoodie with double-lined hood.',
    description: 'Cut generously through the chest with crisp ribbed cuffs and a structured double-lined hood. Every piece carries its own micro-fade pattern earned from its first life.',
    fabric: '100% Heavyweight Brushed Cotton Fleece (400 GSM)',
    origin: 'Hand-selected & reworked in Italy',
    condition: 'Grade A Pre-Loved — Reinforced pocket bar-tacks',
    sizes: ['S', 'M', 'L', 'XL'],
    image: 'assets/cat-hoodies.jpg',
    gallery: ['assets/cat-hoodies.jpg', 'assets/hero-model.jpg', 'assets/atelier-story.jpg'],
    colors: [
      { name: 'Deep Forest', hex: '#203729', filter: 'hue-rotate(52deg) saturate(1.35) brightness(0.84) contrast(1.12)' },
      { name: 'Olive Charcoal', hex: '#484d42', filter: 'none' },
      { name: 'Ash Stone', hex: '#8f918a', filter: 'saturate(0.18) brightness(1.18) contrast(0.96)' }
    ]
  },
  {
    id: 'nocturne-heavy-hoodie',
    name: 'Nocturne Heavy Hoodie',
    category: 'hoodies',
    categoryLabel: 'HOODIES',
    price: 96,
    tag: 'Campaign Piece',
    shortDesc: 'As seen in our hero campaign. Washed black tonal rework.',
    description: 'Featured in the LUCKY campaign. A monumental washed-black heavyweight pullover finished with raised matte-black tonal clover embroidery for quiet, architectural presence.',
    fabric: '100% Heavyweight Terry Fleece (460 GSM)',
    origin: 'Crafted in small batches in Italy',
    condition: 'Grade A Reworked — Custom enzyme stone wash',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    image: 'assets/hero-model.jpg',
    gallery: ['assets/hero-model.jpg', 'assets/story-macro.jpg', 'assets/cat-hoodies.jpg'],
    colors: [
      { name: 'Washed Black', hex: '#222422', filter: 'none' },
      { name: 'Olive Charcoal', hex: '#4b5045', filter: 'sepia(0.18) hue-rotate(36deg) brightness(1.06)' }
    ]
  },
  {
    id: 'vintage-indigo-jeans',
    name: 'Vintage Clover Jeans',
    category: 'jeans',
    categoryLabel: 'JEANS',
    price: 98,
    tag: '1-of-1 Reworked',
    shortDesc: 'Straight-leg faded mid-indigo denim with stitched clover.',
    description: 'Authentic vintage rigid cotton denim sourced from European archives. Tailored with a clean straight leg, reinforced pocket stitching, and our crisp black clover embroidered on the upper left thigh.',
    fabric: '100% Rigid Vintage Cotton Denim (13.5 oz)',
    origin: 'Tailored & embroidered in Italy',
    condition: 'Grade A Vintage — Authentic whiskering & fade',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    image: 'assets/cat-jeans.jpg',
    gallery: ['assets/cat-jeans.jpg', 'assets/atelier-story.jpg', 'assets/story-macro.jpg'],
    colors: [
      { name: 'Mid Indigo', hex: '#527391', filter: 'none' },
      { name: 'Washed Black', hex: '#2c2f30', filter: 'grayscale(1) brightness(0.68) contrast(1.22)' },
      { name: 'Faded Moss', hex: '#5c6655', filter: 'hue-rotate(-78deg) saturate(0.55) brightness(0.92)' }
    ]
  },
  {
    id: 'archive-raw-denim',
    name: 'Archive Straight Denim',
    category: 'jeans',
    categoryLabel: 'JEANS',
    price: 108,
    tag: 'Atelier Edition',
    shortDesc: 'Relaxed wide-straight reworked denim with vintage patina.',
    description: 'Heavyweight second-hand workwear denim hand-repaired with subtle tonal darning and crowned with the LUCKY clover mark. No two pairs carry the exact same indigo wash.',
    fabric: '100% Heavy Cotton Denim (14 oz)',
    origin: 'Reworked in Italy',
    condition: 'Grade A Reworked — Hand-finished hem',
    sizes: ['S', 'M', 'L', 'XL'],
    image: 'assets/cat-jeans.jpg',
    gallery: ['assets/cat-jeans.jpg', 'assets/atelier-story.jpg'],
    colors: [
      { name: 'Washed Slate', hex: '#5a6368', filter: 'saturate(0.32) brightness(0.86) contrast(1.12)' },
      { name: 'Mid Indigo', hex: '#527391', filter: 'none' }
    ]
  },
  {
    id: 'olive-reworked-longsleeve',
    name: 'Reworked Longsleeve',
    category: 'longsleeves',
    categoryLabel: 'LONGSLEEVES',
    price: 62,
    tag: 'Small Batch',
    shortDesc: 'Vintage olive-sage crewneck longsleeve, relaxed cuff fit.',
    description: 'Part of our four-petal core line. A midweight second-hand longsleeve carefully re-proportioned and stamped with tonal clover embroidery for transitional Italian layering.',
    fabric: '100% Vintage Combed Cotton (250 GSM)',
    origin: 'Reworked & stitched in Italy',
    condition: 'Grade A Pre-Loved — Soft ribbed cuffs',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    image: 'assets/cat-tshirts.jpg',
    gallery: ['assets/cat-tshirts.jpg', 'assets/atelier-story.jpg', 'assets/story-macro.jpg'],
    colors: [
      { name: 'Olive Sage', hex: '#889471', filter: 'sepia(0.28) hue-rotate(42deg) saturate(1.1) brightness(0.82)' },
      { name: 'Ecru Cream', hex: '#ece7da', filter: 'none' },
      { name: 'Charcoal', hex: '#313531', filter: 'grayscale(1) brightness(0.48) contrast(1.22)' }
    ]
  },
  {
    id: 'atelier-utility-denim-jacket',
    name: 'Atelier Denim Workpiece',
    category: 'jeans',
    categoryLabel: 'JEANS',
    price: 135,
    tag: 'Unique 1-of-1',
    shortDesc: 'Patchworked vintage indigo denim rebuilt with oak-thread stitch.',
    description: 'Hand-assembled in our Italian atelier from reclaimed vintage denim panels with contrast reinforced patching, brass hardware, and an interior olive clover label.',
    fabric: '100% Reclaimed Rigid Denim',
    origin: 'Handmade in Italy — Single Edition',
    condition: 'Grade A Artisanal Rework',
    sizes: ['S', 'M', 'L', 'XL'],
    image: 'assets/atelier-story.jpg',
    gallery: ['assets/atelier-story.jpg', 'assets/cat-jeans.jpg', 'assets/story-macro.jpg'],
    colors: [
      { name: 'Vintage Indigo', hex: '#527391', filter: 'none' }
    ]
  }
];

const LUCKY_BOX_TIERS = {
  3: {
    pieces: 3,
    title: 'LUCKY BOX — 3 PIECES',
    price: 109,
    value: 165,
    savings: 'Save ~€56',
    tagline: 'A curated starter drop of three unique reworked second-hand pieces.',
    includes: [
      '1 Reworked Vintage Hoodie or Longsleeve',
      '2 One-of-a-Kind Embroidered T-Shirts or 1 Tee + 1 Denim',
      'Stamped kraft collector box with numbered atelier card',
      'Free shipping over €100 automatically included'
    ]
  },
  6: {
    pieces: 6,
    title: 'LUCKY BOX — 6 PIECES',
    price: 199,
    value: 340,
    savings: 'Save ~€141',
    tagline: 'Six hand-picked archival garments curated around your personal palette.',
    includes: [
      '2 Heavyweight Reworked Hoodies / Layering Pieces',
      '2 Signature Vintage Embroidered T-Shirts',
      '2 Vintage Denim / Reworked Bottoms or Archive Pieces',
      'Priority Italian atelier curation + woven tote bag',
      'Express shipping across Italy & EU included'
    ]
  },
  9: {
    pieces: 9,
    title: 'LUCKY BOX — 9 PIECES',
    price: 279,
    value: 520,
    savings: 'Save ~€241',
    tagline: 'The complete reworked wardrobe capsule — nine pieces, zero duplicates.',
    includes: [
      '3 Heavyweight Hoodies & Layering Staples',
      '3 Curated Reworked T-Shirts & Longsleeves',
      '3 Vintage Denim & Archive Reworked Bottoms',
      'Includes at least 1 unreleased 1-of-1 atelier prototype',
      'Express tracked courier + LUCKY Day early access pass'
    ]
  }
};

const LUCKY_CUSTOM_ITEMS = [
  { id: 't-shirt', name: 'Vintage T-Shirt', basePrice: 48, extraBack: 12 },
  { id: 'hoodie', name: 'Heavyweight Hoodie', basePrice: 88, extraBack: 15 },
  { id: 'jeans', name: 'Straight Jeans', basePrice: 98, extraBack: 15 },
  { id: 'longsleeve', name: 'Longsleeve Tee', basePrice: 62, extraBack: 12 }
];

const LUCKY_CUSTOM_COLORS = [
  { id: 'washed-black', name: 'Washed Black', hex: '#282b28', stroke: '#141714', defaultInk: '#eef0e8' },
  { id: 'olive', name: 'Muted Olive', hex: '#6f7b56', stroke: '#4d573a', defaultInk: '#f4f2eb' },
  { id: 'forest', name: 'Forest Green', hex: '#1d3427', stroke: '#112118', defaultInk: '#dce3cf' },
  { id: 'ecru', name: 'Ecru Cream', hex: '#ede9de', stroke: '#c7c1b4', defaultInk: '#172a1f' },
  { id: 'vintage-grey', name: 'Vintage Grey', hex: '#90938c', stroke: '#6d7069', defaultInk: '#172a1f' },
  { id: 'indigo', name: 'Faded Indigo', hex: '#4f6d86', stroke: '#354b5e', defaultInk: '#f2efe7' }
];

const LUCKY_CUSTOM_GRAPHICS = [
  { id: 'clover-solid', name: 'Solid Clover', type: 'svg', html: () => CLOVER_SOLID_SVG(120) },
  { id: 'clover-outline', name: 'Outline Clover', type: 'svg', html: () => CLOVER_OUTLINE_SVG(120) },
  { id: 'lucky-script', name: 'Lucky Script', type: 'svg', html: () => LUCKY_WORDMARK_SVG('') },
  {
    id: 'stamp',
    name: 'New Luck Stamp',
    type: 'svg',
    html: () => `
      <svg viewBox="0 0 180 96" fill="none" stroke="currentColor" stroke-width="2.5">
        <rect x="6" y="6" width="168" height="84" />
        <text x="90" y="42" text-anchor="middle" fill="currentColor" stroke="none" font-family="Archivo, sans-serif" font-weight="900" font-size="18" letter-spacing="2">SECOND HAND</text>
        <line x1="28" y1="54" x2="152" y2="54" stroke-width="1.5"/>
        <text x="90" y="75" text-anchor="middle" fill="currentColor" stroke="none" font-family="Archivo, sans-serif" font-weight="700" font-size="14" letter-spacing="3.5">NEW LUCK</text>
      </svg>`
  },
  {
    id: 'atelier-it',
    name: 'Atelier Italy',
    type: 'svg',
    html: () => `
      <svg viewBox="0 0 160 110" fill="none" stroke="currentColor">
        <circle cx="80" cy="55" r="46" stroke-width="2.5" stroke-dasharray="4 3"/>
        <text x="80" y="44" text-anchor="middle" fill="currentColor" stroke="none" font-family="Archivo, sans-serif" font-weight="900" font-size="16" letter-spacing="2">LUCKY</text>
        <text x="80" y="62" text-anchor="middle" fill="currentColor" stroke="none" font-family="Inter, sans-serif" font-weight="700" font-size="9" letter-spacing="2.2">HANDMADE IN</text>
        <text x="80" y="78" text-anchor="middle" fill="currentColor" stroke="none" font-family="Archivo, sans-serif" font-weight="800" font-size="12" letter-spacing="3">ITALY</text>
      </svg>`
  },
  {
    id: 'none',
    name: 'No Graphic',
    type: 'none',
    html: () => `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2"><circle cx="20" cy="20" r="14" opacity="0.5"/><line x1="10" y1="30" x2="30" y2="10" opacity="0.5"/></svg>`
  }
];

const LUCKY_PROMO_CODES = {
  'LUCKY20': { pct: 20, label: '20% Lucky Day Discount' },
  'LUCKY30': { pct: 30, label: '30% Lucky Day Discount' },
  'LUCKY40': { pct: 40, label: '40% Lucky Day Discount' },
  'LUCKY10': { pct: 10, label: '10% Welcome List Discount' }
};
