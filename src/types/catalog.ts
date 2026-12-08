export type AvailabilityStatus = 'disponivel' | 'sob_encomenda' | 'indisponivel';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface PriceTier {
  minQty: number;
  unitPrice: number;
  label?: string;
}

export interface ProductSpecifications {
  capacity?: string;
  dimensions?: string;
  material?: string;
  finish?: string;
  printArea?: string;
  [key: string]: string | undefined;
}

export type MockupShape = 'mug' | 'shirt' | 'tile' | 'bottle' | 'cushion' | 'keychain' | 'generic';

export interface MockupTemplate {
  shape: MockupShape;
  baseColor: string;
  insideColor?: string;
  handleColor?: string;
  handleStyle?: 'standard' | 'heart';
  effect?: 'none' | 'magic' | 'glitter' | 'marble' | 'chrome' | 'pearl' | 'neon';
}

export interface Product {
  id: string;
  code: string;
  slug: string;
  name: string;
  categoryId: string;
  subcategory: string;
  segment: string;
  description: string;
  features: string[];
  specifications: ProductSpecifications;
  colors: ProductColor[];
  price: number | null;
  promoPrice: number | null;
  isPromoActive: boolean;
  promoText?: string;
  minQuantity: number | null;
  priceTiers: PriceTier[];
  availability: AvailabilityStatus;
  image: string;
  gallery: string[];
  acceptsArts: boolean;
  compatibleArtIds: string[];
  relatedProductIds: string[];
  tags: string[];
  isFeatured: boolean;
  isBestseller: boolean;
  isNew: boolean;
  active: boolean;
  mockupTemplate?: MockupTemplate;
  isDemo?: boolean;
  updatedAt?: string;
}

export interface Art {
  id: string;
  code: string;
  slug: string;
  name: string;
  categoryId: string;
  subcategory: string;
  description: string;
  image: string;
  tags: string[];
  compatibleProductIds: string[];
  isFeatured: boolean;
  isPopular: boolean;
  active: boolean;
  isDemo?: boolean;
  updatedAt?: string;
}

export type CategoryKind = 'product' | 'art';

export interface Category {
  id: string;
  slug: string;
  name: string;
  kind: CategoryKind;
  segment: string;
  description: string;
  image?: string;
  subcategories: string[];
  order: number;
  active: boolean;
  showOnHome: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  order: number;
  active: boolean;
  accentColor?: string;
  isDemo?: boolean;
}

export interface SiteSettings {
  companyName: string;
  tagline: string;
  segmentDescription: string;
  logoUrl: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  instagramHandle: string;
  instagramUrl: string;
  email?: string;
  cityState?: string;
  businessHours?: string;
  heroHeadline: string;
  heroSubheadline: string;
  quoteCalloutTitle: string;
  quoteCalloutText: string;
  footerText: string;
  showDemoNotice: boolean;
}

export interface CatalogData {
  products: Product[];
  arts: Art[];
  categories: Category[];
  banners: Banner[];
  settings: SiteSettings;
}

export interface QuoteItem {
  id: string;
  productId: string;
  artId?: string;
  selectedColor?: string;
  quantity: number;
  notes?: string;
}
