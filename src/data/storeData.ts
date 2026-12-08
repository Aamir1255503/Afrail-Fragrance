import {
  CustomerReview,
  Perfume,
  PerfumeGender,
  ScentFamily,
  ScentWorld,
} from '../types/store';

/**
 * ============================================================================
 * CENTRALIZED STORE DATA (Fallback / Initial Seed Data)
 * ============================================================================
 * Sabhi hardcoded / static text, perfumes, reviews, boutique details aur
 * configuration ek hi jagah rakhi gayi hai. Jab live APIs disabled hon
 * (USE_LIVE_API = false), website is file ka data dikhati hai.
 */

export const BRAND_CONFIG = {
  brandName: 'Afrail Fragrance',
  logoPath: '/assets/aistudio/624827698_17846466228673999_8082232587107279187_n_d6b70433.jpg',
  heroVideoPath: '/assets/afrail_hero_bg.mp4',
  heroPosterPath: '/src/assets/images/hero_oud_sovereign_1796393727473.jpg',
  currencySymbol: '$',
  freeShippingThreshold: 200,
  standardShippingFee: 18,
  priorityShippingFee: 28,
  defaultPromoCode: 'AFRAIL10',
  boutique: {
    address: '24 Emerald Row, Design District',
    hours: 'Tuesday – Sunday · 11:00 – 20:00',
    phone: '+1 (555) 890-4421',
    email: 'concierge@afrailfragrance.com',
  },
};

export const HERO_CONTENT = {
  headlineWords: ['Dark', 'Botanicals,', 'Distilled', 'in', 'Shadow.'],
  subtitle:
    'Small-batch luxury fragrances aged ninety days in dark oak. Crafted around rare Assam oud, crushed highland fern, smoked saffron, and cold-pressed bergamot.',
  primaryCtaLabel: 'Shop Collection',
  provenanceStats: [
    { label: 'Oil Concentration', value: '22% – 32% Extrait', isAccent: false },
    { label: 'Maceration Cycle', value: '90 Days Dark Cask', isAccent: false },
    { label: 'Botanical Origin', value: 'Wild Harvested', isAccent: false },
    { label: 'Courier Dispatch', value: 'Free Over $200', isAccent: true },
  ],
};

export const SCENT_FAMILIES: ('All' | ScentFamily)[] = [
  'All',
  'Oud & Wood',
  'Botanical',
  'Amber & Spice',
  'Citrus Noir',
];

export const GENDER_CATEGORIES: ('All' | PerfumeGender)[] = [
  'All',
  'Men',
  'Women',
  'Unisex',
];

export const PERFUMES_DATA: Perfume[] = [
  {
    id: 'sovereign-oud',
    perfume_name: 'Sovereign Oud',
    description:
      'Sovereign Oud anchors the Afrail Fragrance house with aged agarwood macerated in charred oak casks. Crisp black cardamom opens into resinous myrrh before settling on a mineral, skin-warming base.',
    notes: 'Black Cardamom, Pink Pepper, Aged Assam Oud, Smoked Incense, Labdanum Resin, Black Amber',
    price_50ml: 195,
    price_100ml: 285,
    category_id: 1,
    category_name: 'Men',
    subcategory_id: 1,
    subcategory_name: 'Oud & Wood',
    stock: 25,
    images: ['/src/assets/images/perfume_musc_imperial_1796393729733.jpg'],
    image: '/src/assets/images/perfume_musc_imperial_1796393729733.jpg',
  },
  {
    id: 'forestine',
    perfume_name: 'Forestine',
    description:
      'Captured in heavy emerald glass, Forestine evokes a rain-washed woodland at dusk. Wild crushed fern and bitter galbanum give way to silver fir balsam and deep, earthy oakmoss.',
    notes: 'Wild Fern, Green Galbanum, Juniper Berry, Silver Fir Balsam, Oakmoss, Virginia Cedar',
    price_50ml: 165,
    price_100ml: 235,
    category_id: 3,
    category_name: 'Unisex',
    subcategory_id: 2,
    subcategory_name: 'Botanical',
    stock: 20,
    images: ['/src/assets/images/hero_oud_sovereign_1796393727473.jpg'],
    image: '/src/assets/images/hero_oud_sovereign_1796393727473.jpg',
  },
  {
    id: 'echoes',
    perfume_name: 'Echoes',
    description:
      'Echoes explores the quiet contrast between cool wet basalt and sun-dried vetiver roots. Sharp angelica and crushed coriander open into smoky earth and dry patchouli heart.',
    notes: 'Angelica Root, Crushed Coriander, Haitian Vetiver, Orris Concrete, Dark Patchouli, Guaiac Wood',
    price_50ml: 155,
    price_100ml: 220,
    category_id: 3,
    category_name: 'Unisex',
    subcategory_id: 2,
    subcategory_name: 'Botanical',
    stock: 18,
    images: ['/src/assets/images/perfume_verdant_vetiver_1796393728121.jpg'],
    image: '/src/assets/images/perfume_verdant_vetiver_1796393728121.jpg',
  },
  {
    id: 'ember-nocturne',
    perfume_name: 'Ember Nocturne',
    description:
      'Housed in smoked glass with warm golden elixir, Ember Nocturne pairs dry Kashmiri saffron and roasted clove with molten benzoin tears and unsweetened dark vanilla bean.',
    notes: 'Kashmiri Saffron, Nutmeg, Siam Benzoin, Cinnamon Bark, Madagascar Vanilla, Roasted Tonka',
    price_50ml: 175,
    price_100ml: 250,
    category_id: 2,
    category_name: 'Women',
    subcategory_id: 3,
    subcategory_name: 'Amber & Spice',
    stock: 15,
    images: ['/src/assets/images/perfume_saffron_noir_1796393728390.jpg'],
    image: '/src/assets/images/perfume_saffron_noir_1796393728390.jpg',
  },
  {
    id: 'eclipse',
    perfume_name: 'Eclipse',
    description:
      'Architectural and composed, Eclipse contrasts crisp smoked Lapsang tea with dense Atlas cedar shavings and powdery Florentine iris. Refined enough for daily tailoring yet unmistakable after dark.',
    notes: 'Black Tea Leaf, Bergamot Zest, Atlas Cedar, Florentine Iris, Suede Accord, White Cedar',
    price_50ml: 170,
    price_100ml: 245,
    category_id: 1,
    category_name: 'Men',
    subcategory_id: 1,
    subcategory_name: 'Oud & Wood',
    stock: 22,
    images: ['/src/assets/images/perfume_emerald_cedar_1796393729556.jpg'],
    image: '/src/assets/images/perfume_emerald_cedar_1796393729556.jpg',
  },
  {
    id: 'nocturne',
    perfume_name: 'Nocturne',
    description:
      'Nocturne reimagines citrus for the evening. Cold-pressed green bergamot rind and bitter petitgrain cut cleanly over dark forest moss and a sheer, magnetic mineral musk finish.',
    notes: 'Green Bergamot, Petitgrain, Black Peppercorn, Neroli Blossom, Tree Moss, Black Musk',
    price_50ml: 145,
    price_100ml: 210,
    category_id: 2,
    category_name: 'Women',
    subcategory_id: 4,
    subcategory_name: 'Citrus Noir',
    stock: 30,
    images: ['/src/assets/images/perfume_bergamot_eclipse_1796393729565.jpg'],
    image: '/src/assets/images/perfume_bergamot_eclipse_1796393729565.jpg',
  },
];

export const SCENT_WORLDS_DATA: ScentWorld[] = [
  {
    gender: 'Men',
    title: 'For Men',
    subtitle: 'Oud & Tailored Woods',
    description:
      'Smoked Assam agarwood, Atlas cedar shavings, and dry black tea balanced for evening tailoring.',
    startingPrice: 170,
    image: '/src/assets/images/perfume_musc_imperial_1796393729733.jpg',
  },
  {
    gender: 'Women',
    title: 'For Women',
    subtitle: 'Spiced Amber & Citrus Noir',
    description:
      'Dry Kashmiri saffron, dark plum, and cold-pressed Calabrian bergamot anchored by warm benzoin.',
    startingPrice: 145,
    image: '/src/assets/images/perfume_saffron_noir_1796393728390.jpg',
  },
  {
    gender: 'Unisex',
    title: 'Unisex Botanicals',
    subtitle: 'Wild Fern & Haitian Vetiver',
    description:
      'Rain-washed forest canopy, crushed silver fern, and earthy vetiver root stripped of artificial sweetness.',
    startingPrice: 155,
    image: '/src/assets/images/hero_oud_sovereign_1796393727473.jpg',
  },
];

export const CUSTOMER_REVIEWS_DATA: CustomerReview[] = [
  {
    id: 'rev-1',
    reviewerName: 'Tariq Mahmood',
    reviewerContext: 'Architect · Dubai',
    perfumeId: 'sovereign-oud',
    perfumeName: 'Sovereign Oud',
    volume: '100 ml Extrait',
    rating: 5,
    comment:
      'Replaced my everyday evening oud after one wear. Two sprays lasted past midnight on my wool coat, opening dry with cardamom and settling into clean smoked resin without synthetic sweetness.',
  },
  {
    id: 'rev-2',
    reviewerName: 'Nadia Al-Mansoor',
    reviewerContext: 'Creative Director · London',
    perfumeId: 'ember-nocturne',
    perfumeName: 'Ember Nocturne',
    volume: '50 ml Eau de Parfum',
    rating: 5,
    comment:
      'Most amber-vanilla fragrances turn syrupy within an hour. Ember Nocturne keeps its toasted saffron edge from morning meetings straight through dinner.',
  },
  {
    id: 'rev-3',
    reviewerName: 'Daniela Vance',
    reviewerContext: 'Gallery Curator · New York',
    perfumeId: 'forestine',
    perfumeName: 'Forestine',
    volume: '100 ml Eau de Parfum',
    rating: 5,
    comment:
      'Smells genuinely like cold pine needles and damp oakmoss after rain. The heavy dark green glass bottle looks sculpted on a dresser and arrived in two days.',
  },
  {
    id: 'rev-4',
    reviewerName: 'Hamza Qureshi',
    reviewerContext: 'Product Designer · Lahore',
    perfumeId: 'eclipse',
    perfumeName: 'Eclipse',
    volume: '50 ml Eau de Parfum',
    rating: 5,
    comment:
      'Clean smoked black tea over dry cedarwood. Quiet enough for studio work yet leaves an unmistakable trail when you step outdoors.',
  },
];
