import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price_inr: number;
  category: string;
  is_veg: boolean;
  image_url: string | null;
  is_available: boolean;
};

export type CartItem = {
  id: string;
  name: string;
  price_inr: number;
  is_veg: boolean;
  qty: number;
};

export type OrderItem = {
  id: string;
  name: string;
  price_inr: number;
  qty: number;
};

export type Order = {
  id: string;
  order_type: 'dine_in' | 'takeaway';
  table_number: number | null;
  customer_name: string | null;
  customer_phone: string | null;
  items: OrderItem[];
  total_inr: number;
  status: 'placed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  payment_status: 'pending' | 'paid';
  payment_method: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type HotelSettings = {
  id: number;
  hotel_name: string;
  upi_id: string;
  payee_name: string;
};

export const formatINR = (amount: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);

export function buildUpiLink(
  upiId: string,
  payeeName: string,
  amount: number,
  note: string,
): string {
  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    am: amount.toString(),
    cu: 'INR',
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}
