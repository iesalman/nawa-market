export interface Category { _id: string; name: string; description?: string; }
export interface Item { _id: string; name: string; description?: string; imageUrl?: string; price: number; quantity?: number; inStock?: boolean; category: Category | string; }
export interface CartLine { itemId: string; name: string; price: number; quantity: number; }
export interface OrderItem { item: string; name: string; price: number; quantity: number; }
export interface Order {
  _id: string;
  customer: { name: string; phone: string; email?: string; address?: string };
  items: OrderItem[];
  totalPrice: number;
  paymentMethod?: 'cash' | 'stripe';
  paymentStatus?: 'pending' | 'paid' | 'failed';
  stripeDetails?: { sessionId?: string; paymentIntentId?: string; customerEmail?: string };
  status: 'opened' | 'closed';
  notes?: string;
  noteHistory?: { _id: string; text: string; createdAt: string }[];
  createdAt: string;
}
export const errMsg = (e: any): string => e?.error?.message ?? 'Something went wrong';
export const catName = (c: Category | string): string => (typeof c === 'string' ? '' : c?.name ?? '');
