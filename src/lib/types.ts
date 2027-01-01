export type Locale = "fr" | "en";

export type Theme = "dark" | "light";

export type ProductSize = "50ml" | "100ml";

export type Gender = "homme" | "femme" | "unisexe";

export type ScentFamily = "boise" | "frais" | "floral" | "oriental" | "epice";

export type Occasion = "quotidien" | "soiree" | "bureau" | "ete" | "hiver" | "signature";

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface Product {
  id: number;
  slug: string;
  code: string;
  name: string;
  inspired_by: string;
  inspired_brand: string;
  gender: Gender;
  family: ScentFamily;
  accords: string[];
  description_fr: string;
  description_en: string;
  notes_top_fr: string[];
  notes_top_en: string[];
  notes_heart_fr: string[];
  notes_heart_en: string[];
  notes_base_fr: string[];
  notes_base_en: string[];
  occasions: Occasion[];
  intensity: number; // 1..5
  longevity_hours: number; // e.g. 10
  concentration_pct: number; // e.g. 30
  image_url: string;
  price_50ml: number;
  stock_50ml: number;
  price_100ml: number;
  stock_100ml: number;
  is_bestseller: boolean;
  is_new: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductInput {
  code: string;
  name: string;
  slug?: string;
  inspired_by: string;
  inspired_brand: string;
  gender: Gender;
  family: ScentFamily;
  accords: string[];
  description_fr: string;
  description_en: string;
  notes_top_fr: string[];
  notes_top_en: string[];
  notes_heart_fr: string[];
  notes_heart_en: string[];
  notes_base_fr: string[];
  notes_base_en: string[];
  occasions: Occasion[];
  intensity: number;
  longevity_hours: number;
  concentration_pct: number;
  image_url: string;
  price_50ml: number;
  stock_50ml: number;
  price_100ml: number;
  stock_100ml: number;
  is_bestseller?: boolean;
  is_new?: boolean;
  is_active?: boolean;
}

export interface InventoryStats {
  totalProducts: number;
  activeProducts: number;
  totalUnits50ml: number;
  totalUnits100ml: number;
  totalUnits: number;
  lowStockVariants: number;
  outOfStockVariants: number;
  inventoryValueTnd: number;
}

export interface CartCookieItem {
  id: number;
  size: ProductSize;
  qty: number;
  gift: boolean;
}

export interface HydratedCartItem {
  product: Product;
  size: ProductSize;
  qty: number;
  gift: boolean;
  unitPrice: number;
  stockAvailable: number;
  lineTotal: number;
  giftTotal: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_code: string;
  product_name: string;
  inspired_by: string;
  size: ProductSize;
  quantity: number;
  unit_price: number;
  gift_wrap: boolean;
  image_url: string;
}

export interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  governorate: string;
  city: string;
  address: string;
  note: string;
  payment_method: "cod";
  status: OrderStatus;
  subtotal: number;
  gift_fee: number;
  delivery_fee: number;
  total: number;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  revenueTnd: number;
}

export interface QuizAnswers {
  gender: Gender | "all";
  occasion: Occasion;
  family: ScentFamily | "surprise";
  intensity: "soft" | "balanced" | "intense";
}

export interface QuizRecommendation {
  product: Product;
  matchPercent: number;
  reason_fr: string;
  reason_en: string;
}
