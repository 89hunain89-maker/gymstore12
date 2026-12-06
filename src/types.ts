export type FreightClass = 'standard' | 'heavy';
export type ActiveStatus = 'active' | 'archived';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled'
  | 'Refunded';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'refunded';
export type PaymentMethod = 'COD' | 'CARD';

export type PakistanProvince =
  | 'Punjab'
  | 'Sindh'
  | 'Islamabad Capital Territory'
  | 'Khyber Pakhtunkhwa'
  | 'Balochistan'
  | 'Azad Kashmir'
  | 'Gilgit-Baltistan';

export interface Category {
  category_id: string;
  category_name: string;
  slug: string;
  description: string;
}

export interface Product {
  product_id: string;
  name: string;
  category_id: string;
  description: string;
  price_pkr: number;
  stock_quantity: number;
  SKU: string;
  images: string[];
  visual_variant: string;
  specifications: Record<string, string>;
  warranty: string;
  weight_kg: number;
  freight_class: FreightClass;
  cod_eligible: boolean;
  featured: boolean;
  active_status: ActiveStatus;
}

export interface CartItem {
  product_id: string;
  quantity: number;
}

export interface CustomerInfo {
  customer_id: string;
  full_name: string;
  mobile: string;
  email: string;
}

export interface AddressInfo {
  address_id: string;
  customer_id: string;
  province: PakistanProvince;
  city: string;
  area: string;
  street_address: string;
  postal_code: string;
  delivery_notes: string;
}

export interface OrderItem {
  order_item_id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  SKU: string;
  image: string;
  quantity: number;
  unit_price_pkr: number;
  line_total: number;
}

export interface PaymentRecord {
  payment_id: string;
  order_id: string;
  provider: string;
  transaction_reference: string;
  amount: number;
  payment_status: PaymentStatus;
  card_brand?: string;
  card_last4?: string;
}

export interface Order {
  order_id: string;
  order_reference: string;
  customer: CustomerInfo;
  address: AddressInfo;
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  total: number;
  delivery_estimate: string;
  freight_note: string;
  payment_method: PaymentMethod;
  payment: PaymentRecord;
  order_status: OrderStatus;
  created_at: string;
}

export interface ShippingQuote {
  serviceable: boolean;
  serviceability_reason?: string;
  zone_label: string;
  delivery_fee: number;
  estimated_window: string;
  has_heavy_freight: boolean;
  freight_note: string;
  cod_available: boolean;
  cod_restriction_reason?: string;
  total_weight_kg: number;
  free_shipping_applied: boolean;
}
