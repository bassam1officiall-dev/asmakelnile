export type OrderingMechanic =
  | 'by_weight'
  | 'size_and_sauce'
  | 'size_and_cooking'
  | 'size_only'
  | 'fixed_meal';

export interface SizePrices {
  small: number;
  medium: number;
  large: number;
}

export interface WeightOption {
  value: number;
  label: string;
  shortLabel: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  mechanic: OrderingMechanic;
  pricePerKg?: number;
  sizes?: SizePrices;
  fixedPrice?: number;
  description?: string;
  includedSides?: string[];
  cookingOptions?: string[];
  sauceOptions?: string[];
  isAvailable: boolean;
  isPopular?: boolean;
  popularTag?: string;
  keywords?: string[];
}

export interface MenuCategory {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge?: string;
  iconName:
    | 'fish'
    | 'shell'
    | 'utensils'
    | 'flame'
    | 'crown'
    | 'pot'
    | 'wheat'
    | 'soup'
    | 'sandwich'
    | 'bowl';
}

export const WEIGHT_OPTIONS: WeightOption[] = [
  { value: 0.25, label: 'ربع كيلو (0.25 كجم)', shortLabel: 'ربع كيلو' },
  { value: 0.5, label: 'نص كيلو (0.5 كجم)', shortLabel: 'نص كيلو' },
  { value: 0.75, label: 'كيلو إلا ربع (0.75 كجم)', shortLabel: 'كيلو إلا ربع' },
  { value: 1, label: '1 كيلو', shortLabel: '1 كيلو' },
  { value: 1.5, label: '1.5 كيلو', shortLabel: '1.5 كيلو' },
  { value: 2, label: '2 كيلو', shortLabel: '2 كيلو' },
];

export const SIZE_LABELS: Record<keyof SizePrices, string> = {
  small: 'صغير',
  medium: 'وسط',
  large: 'كبير',
};

export const FRESH_FISH_COOKING_OPTIONS = [
  'مقلي',
  'مشوي ردة',
  'مشوي زيت وليمون',
  'سنجاري',
  'صينية',
];

export const SHELLFISH_COOKING_OPTIONS = [
  'مقلي',
  'مشوي بترفلاي',
  'مسلوق',
  'طاجن',
];

export const MEAL_COOKING_OPTIONS = [
  'مقلي',
  'مشوي ردة',
  'زيت وليمون',
  'سنجاري',
];

export const DEFAULT_SAUCE_OPTIONS = ['صوص أحمر', 'صوص كريمة أبيض'];

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'fresh-fish',
    title: 'الأسماك الفريش',
    shortTitle: 'أسماك فريش',
    subtitle: 'بالكيلو — اختر الوزن وطريقة التسوية الطازجة',
    badge: 'طازج يومياً',
    iconName: 'fish',
  },
  {
    id: 'shellfish',
    title: 'عالم القشريات',
    shortTitle: 'القشريات',
    subtitle: 'جمبري، فيليه، سبيط، سالمون، استاكوزا وكابوريا بالكيلو',
    badge: 'بالكيلو',
    iconName: 'shell',
  },
  {
    id: 'fish-meals',
    title: 'وجبات الأسماك',
    shortTitle: 'وجبات سمك',
    subtitle: 'التسوية حسب اختيارك — مقلي أو مشوي ردة أو زيت وليمون أو سنجاري',
    iconName: 'utensils',
  },
  {
    id: 'fried-meals',
    title: 'وجبات المقلي',
    shortTitle: 'وجبات مقلي',
    subtitle: 'شامل: أرز صيادية + عيش + سلطة + طحينة',
    badge: 'قيمة عالية',
    iconName: 'flame',
  },
  {
    id: 'luxury-meals',
    title: 'وجبات الفخامة',
    shortTitle: 'الفخامة',
    subtitle: 'شامل: شوربة سي فود + أرز + عيش + سلطة + طحينة',
    badge: 'VIP',
    iconName: 'crown',
  },
  {
    id: 'casseroles',
    title: 'طواجن النيل',
    shortTitle: 'الطواجن',
    subtitle: 'اختيارك بين صوص أحمر أو صوص كريمة أبيض',
    badge: 'الأشهر',
    iconName: 'pot',
  },
  {
    id: 'pasta',
    title: 'مكرونات النيل',
    shortTitle: 'المكرونات',
    subtitle: 'اختيارك بين صوص أحمر أو صوص كريمة أبيض',
    iconName: 'wheat',
  },
  {
    id: 'soups',
    title: 'شوربة النيل',
    shortTitle: 'الشوربة',
    subtitle: 'اختيارك بين صوص أحمر أو صوص كريمة أبيض',
    iconName: 'soup',
  },
  {
    id: 'sandwiches',
    title: 'ساندوتشات النيل',
    shortTitle: 'الساندوتشات',
    subtitle: 'عيش طازج وحشوة مليانة — تبدأ من 30 ج',
    badge: 'تبدأ من 30 ج',
    iconName: 'sandwich',
  },
  {
    id: 'rice',
    title: 'أرز أسماك النيل',
    shortTitle: 'الأرز',
    subtitle: 'أرز صيادية غني بالتوابل والإضافات البحرية',
    iconName: 'bowl',
  },
];

const FRIED_MEAL_SIDES = ['أرز صيادية', 'عيش', 'سلطة', 'طحينة'];
const LUXURY_MEAL_SIDES = ['شوربة سي فود', 'أرز', 'عيش', 'سلطة', 'طحينة'];

export const MENU_ITEMS: MenuItem[] = [
  // ── Category 1: الأسماك الفريش (22 items) ──────────────────
  {
    id: 'ff-bolti',
    categoryId: 'fresh-fish',
    name: 'بلطي',
    mechanic: 'by_weight',
    pricePerKg: 140,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['بلطى', 'سمك بلطي'],
  },
  {
    id: 'ff-mackerel',
    categoryId: 'fresh-fish',
    name: 'ماكريل',
    mechanic: 'by_weight',
    pricePerKg: 260,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['ماكريل', 'روسي'],
  },
  {
    id: 'ff-bouri',
    categoryId: 'fresh-fish',
    name: 'بوري',
    mechanic: 'by_weight',
    pricePerKg: 300,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['بورى', 'سمك بوري'],
  },
  {
    id: 'ff-makarona-baladi',
    categoryId: 'fresh-fish',
    name: 'مكرونة بلدي سويسي',
    mechanic: 'by_weight',
    pricePerKg: 280,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['مكرونه بلدي', 'سويسي'],
  },
  {
    id: 'ff-makarona-imported',
    categoryId: 'fresh-fish',
    name: 'مكرونة مستوردة',
    mechanic: 'by_weight',
    pricePerKg: 150,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['مكرونه مستورده'],
  },
  {
    id: 'ff-eels-small',
    categoryId: 'fresh-fish',
    name: 'ثعابين صغيرة',
    mechanic: 'by_weight',
    pricePerKg: 350,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['تعبان', 'تعابين صغيره'],
  },
  {
    id: 'ff-loot',
    categoryId: 'fresh-fish',
    name: 'لووت',
    mechanic: 'by_weight',
    pricePerKg: 350,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['لوت'],
  },
  {
    id: 'ff-barbuni',
    categoryId: 'fresh-fish',
    name: 'بربوني',
    mechanic: 'by_weight',
    pricePerKg: 380,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['بربونى'],
  },
  {
    id: 'ff-denis',
    categoryId: 'fresh-fish',
    name: 'دنيس',
    mechanic: 'by_weight',
    pricePerKg: 750,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'ff-qarous',
    categoryId: 'fresh-fish',
    name: 'قاروص',
    mechanic: 'by_weight',
    pricePerKg: 650,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'ff-eels-large',
    categoryId: 'fresh-fish',
    name: 'ثعابين كبيرة',
    mechanic: 'by_weight',
    pricePerKg: 650,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['تعبان كبير', 'تعابين كبيره'],
  },
  {
    id: 'ff-waqar',
    categoryId: 'fresh-fish',
    name: 'وقار',
    mechanic: 'by_weight',
    pricePerKg: 650,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'ff-hamour',
    categoryId: 'fresh-fish',
    name: 'هامور',
    mechanic: 'by_weight',
    pricePerKg: 550,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'ff-koshari',
    categoryId: 'fresh-fish',
    name: 'كشري',
    mechanic: 'by_weight',
    pricePerKg: 550,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['كشرى', 'سمك كشري'],
  },
  {
    id: 'ff-derak',
    categoryId: 'fresh-fish',
    name: 'دراك',
    mechanic: 'by_weight',
    pricePerKg: 350,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'ff-sharifa',
    categoryId: 'fresh-fish',
    name: 'شريفة',
    mechanic: 'by_weight',
    pricePerKg: 500,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['شريفه'],
  },
  {
    id: 'ff-morgan',
    categoryId: 'fresh-fish',
    name: 'مرجان',
    mechanic: 'by_weight',
    pricePerKg: 300,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'ff-qeshr-bayad',
    categoryId: 'fresh-fish',
    name: 'قشر بياض',
    mechanic: 'by_weight',
    pricePerKg: 300,
    cookingOptions: FRESH_FISH_COOKING_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'ff-gandofli',
    categoryId: 'fresh-fish',
    name: 'جندوفلي',
    mechanic: 'by_weight',
    pricePerKg: 200,
    cookingOptions: SHELLFISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['جندوفلى'],
  },
  {
    id: 'ff-mussels',
    categoryId: 'fresh-fish',
    name: 'بلح بحر',
    mechanic: 'by_weight',
    pricePerKg: 550,
    cookingOptions: SHELLFISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['بلح البحر'],
  },
  {
    id: 'ff-squid-eggs',
    categoryId: 'fresh-fish',
    name: 'بيض سبيط',
    mechanic: 'by_weight',
    pricePerKg: 800,
    cookingOptions: SHELLFISH_COOKING_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'ff-roe-bouri',
    categoryId: 'fresh-fish',
    name: 'بطارخ بوري',
    mechanic: 'by_weight',
    pricePerKg: 850,
    cookingOptions: ['مقلي', 'مشوي زيت وليمون', 'زبدة', 'طاجن'],
    isAvailable: true,
    keywords: ['بطارخ بورى'],
  },

  // ── Category 2: عالم القشريات (14 items) ──────────────────
  {
    id: 'sh-shrimp-small-fried',
    categoryId: 'shellfish',
    name: 'جمبري صغير مقلي',
    mechanic: 'by_weight',
    pricePerKg: 700,
    cookingOptions: ['مقلي'],
    isAvailable: true,
    keywords: ['جمبرى صغير'],
  },
  {
    id: 'sh-shrimp-med-fried',
    categoryId: 'shellfish',
    name: 'جمبري وسط مقلي',
    mechanic: 'by_weight',
    pricePerKg: 1100,
    cookingOptions: ['مقلي'],
    isAvailable: true,
    keywords: ['جمبرى وسط'],
  },
  {
    id: 'sh-shrimp-jumbo-fried',
    categoryId: 'shellfish',
    name: 'جمبري جامبو مقلي',
    mechanic: 'by_weight',
    pricePerKg: 1300,
    cookingOptions: ['مقلي'],
    isAvailable: true,
    keywords: ['جمبرى جامبو'],
  },
  {
    id: 'sh-fillet-fried',
    categoryId: 'shellfish',
    name: 'سمك فلية مقلي',
    mechanic: 'by_weight',
    pricePerKg: 340,
    cookingOptions: ['مقلي'],
    isAvailable: true,
    keywords: ['فليه', 'فيليه', 'فلية مقلي'],
  },
  {
    id: 'sh-fillet-grilled',
    categoryId: 'shellfish',
    name: 'سمك فلية مشوي',
    mechanic: 'by_weight',
    pricePerKg: 380,
    cookingOptions: ['مشوي ردة', 'مشوي زيت وليمون', 'مشوي بترفلاي'],
    isAvailable: true,
    keywords: ['فليه مشوي', 'فيليه مشوي'],
  },
  {
    id: 'sh-fillet-qeshr-bayad',
    categoryId: 'shellfish',
    name: 'فلية قشر بياض',
    mechanic: 'by_weight',
    pricePerKg: 650,
    cookingOptions: ['مقلي', 'مشوي زيت وليمون', 'سنجاري', 'طاجن'],
    isAvailable: true,
    keywords: ['فيليه قشر بياض', 'فليه قشر بياض'],
  },
  {
    id: 'sh-shrimp-shell-med',
    categoryId: 'shellfish',
    name: 'جمبري قشر وسط',
    mechanic: 'by_weight',
    pricePerKg: 850,
    cookingOptions: SHELLFISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['جمبرى قشر وسط'],
  },
  {
    id: 'sh-shrimp-shell-jumbo',
    categoryId: 'shellfish',
    name: 'جمبري قشر جامبو',
    mechanic: 'by_weight',
    pricePerKg: 1250,
    cookingOptions: SHELLFISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['جمبرى قشر جامبو'],
  },
  {
    id: 'sh-squid',
    categoryId: 'shellfish',
    name: 'سبيط',
    mechanic: 'by_weight',
    pricePerKg: 700,
    cookingOptions: SHELLFISH_COOKING_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'sh-calamari-baladi',
    categoryId: 'shellfish',
    name: 'كالماري بلدي',
    mechanic: 'by_weight',
    pricePerKg: 700,
    cookingOptions: SHELLFISH_COOKING_OPTIONS,
    isAvailable: true,
    keywords: ['كالمارى بلدى', 'كاليماري'],
  },
  {
    id: 'sh-salmon',
    categoryId: 'shellfish',
    name: 'سالمون',
    mechanic: 'by_weight',
    pricePerKg: 850,
    cookingOptions: ['مشوي زيت وليمون', 'مشوي بترفلاي', 'مقلي', 'صينية'],
    isAvailable: true,
    keywords: ['سلمون'],
  },
  {
    id: 'sh-lobster-large',
    categoryId: 'shellfish',
    name: 'استاكوزا كبيرة',
    mechanic: 'by_weight',
    pricePerKg: 3000,
    cookingOptions: ['مشوي بترفلاي', 'مسلوق', 'طاجن'],
    isAvailable: true,
  },
  {
    id: 'sh-lobster-small',
    categoryId: 'shellfish',
    name: 'استاكوزا صغيرة',
    mechanic: 'by_weight',
    pricePerKg: 1500,
    cookingOptions: ['مشوي بترفلاي', 'مسلوق', 'طاجن'],
    isAvailable: true,
  },
  {
    id: 'sh-crab',
    categoryId: 'shellfish',
    name: 'كابوريا',
    mechanic: 'by_weight',
    pricePerKg: 300,
    cookingOptions: ['مسلوق', 'مشوي بترفلاي', 'طاجن'],
    isAvailable: true,
    keywords: ['كابوريا'],
  },

  // ── Category 3: وجبات الأسماك (3 items) ───────────────────
  {
    id: 'fm-bolti',
    categoryId: 'fish-meals',
    name: 'وجبة بلطي',
    mechanic: 'size_and_cooking',
    sizes: { small: 80, medium: 100, large: 120 },
    cookingOptions: MEAL_COOKING_OPTIONS,
    includedSides: ['أرز صيادية', 'عيش', 'سلطة', 'طحينة'],
    isAvailable: true,
    isPopular: true,
    popularTag: 'تبدأ من 80 ج',
    keywords: ['وجبه بلطي', 'وجبه بلطى'],
  },
  {
    id: 'fm-mackerel',
    categoryId: 'fish-meals',
    name: 'وجبة ماكريل',
    mechanic: 'size_and_cooking',
    sizes: { small: 160, medium: 180, large: 200 },
    cookingOptions: MEAL_COOKING_OPTIONS,
    includedSides: ['أرز صيادية', 'عيش', 'سلطة', 'طحينة'],
    isAvailable: true,
    keywords: ['وجبه ماكريل'],
  },
  {
    id: 'fm-bouri',
    categoryId: 'fish-meals',
    name: 'وجبة بوري',
    mechanic: 'size_and_cooking',
    sizes: { small: 180, medium: 200, large: 250 },
    cookingOptions: MEAL_COOKING_OPTIONS,
    includedSides: ['أرز صيادية', 'عيش', 'سلطة', 'طحينة'],
    isAvailable: true,
    keywords: ['وجبه بوري', 'وجبه بورى'],
  },

  // ── Category 4: وجبات المقلي (5 items) ────────────────────
  {
    id: 'fr-shrimp-small',
    categoryId: 'fried-meals',
    name: 'جمبري صغير',
    mechanic: 'size_only',
    sizes: { small: 80, medium: 100, large: 150 },
    includedSides: FRIED_MEAL_SIDES,
    description: 'وجبة جمبري صغير مقلي مقرمش',
    isAvailable: true,
    keywords: ['وجبه جمبري صغير'],
  },
  {
    id: 'fr-shrimp-med',
    categoryId: 'fried-meals',
    name: 'جمبري وسط',
    mechanic: 'size_only',
    sizes: { small: 150, medium: 200, large: 250 },
    includedSides: FRIED_MEAL_SIDES,
    description: 'وجبة جمبري وسط مقلي طازج',
    isAvailable: true,
    keywords: ['وجبه جمبري وسط'],
  },
  {
    id: 'fr-fillet',
    categoryId: 'fried-meals',
    name: 'وجبة فلية',
    mechanic: 'size_only',
    sizes: { small: 80, medium: 100, large: 150 },
    includedSides: FRIED_MEAL_SIDES,
    isAvailable: true,
    keywords: ['وجبه فيليه', 'وجبه فليه'],
  },
  {
    id: 'fr-squid',
    categoryId: 'fried-meals',
    name: 'وجبة سبيط',
    mechanic: 'size_only',
    sizes: { small: 80, medium: 100, large: 150 },
    includedSides: FRIED_MEAL_SIDES,
    isAvailable: true,
    keywords: ['وجبه سبيط'],
  },
  {
    id: 'fr-mix',
    categoryId: 'fried-meals',
    name: 'وجبة ميكس (جمبري - فلية - سبيط)',
    mechanic: 'size_only',
    sizes: { small: 80, medium: 100, large: 150 },
    includedSides: FRIED_MEAL_SIDES,
    isAvailable: true,
    isPopular: true,
    popularTag: 'الأكثر مبيعاً',
    keywords: ['ميكس مقلي', 'وجبه ميكس', 'مكس'],
  },

  // ── Category 5: وجبات الفخامة (4 items) ───────────────────
  {
    id: 'lx-denis',
    categoryId: 'luxury-meals',
    name: 'وجبة دنيس',
    mechanic: 'fixed_meal',
    fixedPrice: 350,
    includedSides: LUXURY_MEAL_SIDES,
    description: 'دنيس الفخامة طازج بتحضير خاص',
    isAvailable: true,
    isPopular: true,
    popularTag: 'فخامة 350 ج',
    keywords: ['وجبه دنيس الفخامه'],
  },
  {
    id: 'lx-salmon',
    categoryId: 'luxury-meals',
    name: 'وجبة سالمون',
    mechanic: 'fixed_meal',
    fixedPrice: 450,
    includedSides: LUXURY_MEAL_SIDES,
    isAvailable: true,
    keywords: ['وجبه سالمون', 'سلمون'],
  },
  {
    id: 'lx-roe',
    categoryId: 'luxury-meals',
    name: 'وجبة بطارخ',
    mechanic: 'fixed_meal',
    fixedPrice: 400,
    includedSides: LUXURY_MEAL_SIDES,
    isAvailable: true,
    keywords: ['وجبه بطارخ'],
  },
  {
    id: 'lx-lobster',
    categoryId: 'luxury-meals',
    name: 'وجبة استاكوزا',
    mechanic: 'fixed_meal',
    fixedPrice: 950,
    includedSides: LUXURY_MEAL_SIDES,
    isAvailable: true,
    keywords: ['وجبه استاكوزا'],
  },

  // ── Category 6: طواجن النيل (6 items) ─────────────────────
  {
    id: 'cs-crab',
    categoryId: 'casseroles',
    name: 'طاجن كابوريا',
    mechanic: 'size_and_sauce',
    sizes: { small: 100, medium: 200, large: 300 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'cs-roe',
    categoryId: 'casseroles',
    name: 'طاجن بطارخ',
    mechanic: 'size_and_sauce',
    sizes: { small: 250, medium: 500, large: 750 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'cs-shrimp',
    categoryId: 'casseroles',
    name: 'طاجن جمبري',
    mechanic: 'size_and_sauce',
    sizes: { small: 220, medium: 435, large: 650 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['طاجن جمبرى'],
  },
  {
    id: 'cs-squid',
    categoryId: 'casseroles',
    name: 'طاجن سبيط',
    mechanic: 'size_and_sauce',
    sizes: { small: 200, medium: 300, large: 500 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
  },
  {
    id: 'cs-seafood',
    categoryId: 'casseroles',
    name: 'طاجن سي فود',
    mechanic: 'size_and_sauce',
    sizes: { small: 200, medium: 250, large: 350 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['سيفود'],
  },
  {
    id: 'cs-viagra',
    categoryId: 'casseroles',
    name: 'طاجن فياجرا النيل (بيض سبيط - بطارخ - جمبري)',
    mechanic: 'size_and_sauce',
    sizes: { small: 300, medium: 500, large: 800 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    isPopular: true,
    popularTag: 'أسطورة النيل',
    keywords: ['فياجرا', 'طاجن فياجرا'],
  },

  // ── Category 7: مكرونات النيل (4 items) ───────────────────
  {
    id: 'ps-seafood',
    categoryId: 'pasta',
    name: 'مكرونة سي فود',
    mechanic: 'size_and_sauce',
    sizes: { small: 150, medium: 200, large: 300 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['مكرونه سي فود'],
  },
  {
    id: 'ps-shrimp',
    categoryId: 'pasta',
    name: 'مكرونة جمبري',
    mechanic: 'size_and_sauce',
    sizes: { small: 200, medium: 250, large: 350 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['مكرونه جمبري', 'مكرونه جمبرى'],
  },
  {
    id: 'ps-calamari',
    categoryId: 'pasta',
    name: 'مكرونة كالماري',
    mechanic: 'size_and_sauce',
    sizes: { small: 150, medium: 200, large: 300 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['مكرونه كالماري', 'كاليماري'],
  },
  {
    id: 'ps-mussels-spaghetti',
    categoryId: 'pasta',
    name: 'سباجتي بلح بحر',
    mechanic: 'size_and_sauce',
    sizes: { small: 150, medium: 200, large: 300 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['سباجيتي', 'بلح البحر'],
  },

  // ── Category 8: شوربة النيل (5 items) ─────────────────────
  {
    id: 'sp-seafood',
    categoryId: 'soups',
    name: 'شوربة سي فود',
    mechanic: 'size_and_sauce',
    sizes: { small: 100, medium: 120, large: 140 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['شوربه سي فود'],
  },
  {
    id: 'sp-boneless',
    categoryId: 'soups',
    name: 'شوربة مخلية',
    mechanic: 'size_and_sauce',
    sizes: { small: 150, medium: 180, large: 200 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['شوربه مخليه'],
  },
  {
    id: 'sp-shrimp',
    categoryId: 'soups',
    name: 'شوربة جمبري',
    mechanic: 'size_and_sauce',
    sizes: { small: 150, medium: 180, large: 200 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['شوربه جمبري'],
  },
  {
    id: 'sp-viagra',
    categoryId: 'soups',
    name: 'شوربة فياجرا',
    mechanic: 'size_and_sauce',
    sizes: { small: 200, medium: 250, large: 300 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['شوربه فياجرا'],
  },
  {
    id: 'sp-dynamite',
    categoryId: 'soups',
    name: 'شوربة ديناميت',
    mechanic: 'size_and_sauce',
    sizes: { small: 250, medium: 300, large: 350 },
    sauceOptions: DEFAULT_SAUCE_OPTIONS,
    isAvailable: true,
    keywords: ['شوربه ديناميت'],
  },

  // ── Category 9: ساندوتشات النيل (14 items) ────────────────
  {
    id: 'sw-shrimp-small',
    categoryId: 'sandwiches',
    name: 'جمبري صغير',
    mechanic: 'size_only',
    sizes: { small: 30, medium: 40, large: 50 },
    isAvailable: true,
    isPopular: true,
    popularTag: 'يبدأ من 30 ج',
    keywords: ['ساندوتش جمبري صغير', 'جمبرى صغير'],
  },
  {
    id: 'sw-shrimp-med',
    categoryId: 'sandwiches',
    name: 'جمبري وسط',
    mechanic: 'size_only',
    sizes: { small: 60, medium: 80, large: 100 },
    isAvailable: true,
    keywords: ['ساندوتش جمبري وسط'],
  },
  {
    id: 'sw-shrimp-large',
    categoryId: 'sandwiches',
    name: 'جمبري كبير',
    mechanic: 'size_only',
    sizes: { small: 120, medium: 140, large: 160 },
    isAvailable: true,
    keywords: ['ساندوتش جمبري كبير'],
  },
  {
    id: 'sw-fillet-fried',
    categoryId: 'sandwiches',
    name: 'فلية مقلي',
    mechanic: 'size_only',
    sizes: { small: 30, medium: 40, large: 50 },
    isAvailable: true,
    keywords: ['ساندوتش فليه مقلي', 'فيليه مقلي'],
  },
  {
    id: 'sw-fillet-grilled',
    categoryId: 'sandwiches',
    name: 'فلية مشوي',
    mechanic: 'size_only',
    sizes: { small: 50, medium: 80, large: 100 },
    isAvailable: true,
    keywords: ['ساندوتش فليه مشوي', 'فيليه مشوي'],
  },
  {
    id: 'sw-squid-fried',
    categoryId: 'sandwiches',
    name: 'سبيط مقلي',
    mechanic: 'size_only',
    sizes: { small: 30, medium: 40, large: 50 },
    isAvailable: true,
    keywords: ['ساندوتش سبيط مقلي'],
  },
  {
    id: 'sw-fajita-shrimp',
    categoryId: 'sandwiches',
    name: 'فاهيتا جمبري',
    mechanic: 'size_only',
    sizes: { small: 80, medium: 100, large: 120 },
    isAvailable: true,
    keywords: ['فاهيتا جمبرى'],
  },
  {
    id: 'sw-fajita-seafood',
    categoryId: 'sandwiches',
    name: 'فاهيتا سي فود',
    mechanic: 'size_only',
    sizes: { small: 80, medium: 100, large: 120 },
    isAvailable: true,
  },
  {
    id: 'sw-fajita-squid',
    categoryId: 'sandwiches',
    name: 'فاهيتا سبيط',
    mechanic: 'size_only',
    sizes: { small: 80, medium: 100, large: 120 },
    isAvailable: true,
  },
  {
    id: 'sw-kofta-shrimp',
    categoryId: 'sandwiches',
    name: 'كفتة جمبري',
    mechanic: 'size_only',
    sizes: { small: 50, medium: 80, large: 100 },
    isAvailable: true,
    keywords: ['كفته جمبري', 'كفته جمبرى'],
  },
  {
    id: 'sw-roe-fried',
    categoryId: 'sandwiches',
    name: 'بطارخ مقلي',
    mechanic: 'size_only',
    sizes: { small: 100, medium: 150, large: 200 },
    isAvailable: true,
  },
  {
    id: 'sw-roe-butter',
    categoryId: 'sandwiches',
    name: 'بطارخ زبدة',
    mechanic: 'size_only',
    sizes: { small: 100, medium: 150, large: 200 },
    isAvailable: true,
    keywords: ['بطارخ زبده'],
  },
  {
    id: 'sw-salmon',
    categoryId: 'sandwiches',
    name: 'سالمون',
    mechanic: 'size_only',
    sizes: { small: 200, medium: 250, large: 300 },
    isAvailable: true,
    keywords: ['ساندوتش سالمون', 'سلمون'],
  },
  {
    id: 'sw-mix-seafood',
    categoryId: 'sandwiches',
    name: 'ميكس سي فود',
    mechanic: 'size_only',
    sizes: { small: 60, medium: 80, large: 100 },
    isAvailable: true,
    keywords: ['ساندوتش ميكس'],
  },

  // ── Category 10: أرز أسماك النيل (5 items) ────────────────
  {
    id: 'rc-plain',
    categoryId: 'rice',
    name: 'أرز سادة',
    mechanic: 'size_only',
    sizes: { small: 15, medium: 20, large: 25 },
    isAvailable: true,
    keywords: ['رز سادة', 'ارز ساده', 'صيادية'],
  },
  {
    id: 'rc-fillet',
    categoryId: 'rice',
    name: 'أرز فلية',
    mechanic: 'size_only',
    sizes: { small: 60, medium: 80, large: 100 },
    isAvailable: true,
    keywords: ['رز فليه', 'ارز فيليه'],
  },
  {
    id: 'rc-shrimp',
    categoryId: 'rice',
    name: 'أرز جمبري',
    mechanic: 'size_only',
    sizes: { small: 60, medium: 80, large: 100 },
    isAvailable: true,
    keywords: ['رز جمبري', 'ارز جمبرى'],
  },
  {
    id: 'rc-squid',
    categoryId: 'rice',
    name: 'أرز سبيط',
    mechanic: 'size_only',
    sizes: { small: 60, medium: 80, large: 100 },
    isAvailable: true,
    keywords: ['رز سبيط'],
  },
  {
    id: 'rc-seafood',
    categoryId: 'rice',
    name: 'أرز سي فود',
    mechanic: 'size_only',
    sizes: { small: 100, medium: 150, large: 200 },
    isAvailable: true,
    keywords: ['رز سي فود'],
  },
];

// Curated order for "ترشيحات بتاع الغلابة"
export const POPULAR_ITEM_IDS = [
  'sw-shrimp-small',
  'fm-bolti',
  'fr-mix',
  'cs-viagra',
  'lx-denis',
];

export function getPopularItems(): MenuItem[] {
  return POPULAR_ITEM_IDS.map((id) => MENU_ITEMS.find((item) => item.id === id)).filter(
    (item): item is MenuItem => Boolean(item)
  );
}

export function getItemStartingPrice(item: MenuItem): number {
  if (item.mechanic === 'by_weight') return item.pricePerKg ?? 0;
  if (item.mechanic === 'fixed_meal') return item.fixedPrice ?? 0;
  if (item.sizes) return item.sizes.small;
  return 0;
}
