import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API } from './config';
import { CartLine, Category, Item } from './models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private http = inject(HttpClient);
  categories() { return this.http.get<Category[]>(`${API}/categories`); }
  items(category = '', search = '') {
    let p = new HttpParams();
    if (category) p = p.set('category', category);
    if (search) p = p.set('search', search);
    return this.http.get<Item[]>(`${API}/items`, { params: p });
  }
  item(id: string) { return this.http.get<Item>(`${API}/items/${id}`); }
  byIds(ids: string[]) { return this.http.post<Item[]>(`${API}/items/by-ids`, { ids }); }
  createOrder(customer: { name: string; phone: string; email?: string; address?: string }, lines: CartLine[], paymentMethod: 'cash' | 'stripe' = 'cash') {
    return this.http.post<{ _id: string; totalPrice: number; paymentMethod: 'cash' | 'stripe'; paymentStatus: 'pending' | 'paid' | 'failed'; checkoutUrl?: string }>(`${API}/orders`, {
      paymentMethod,
      customer,
      items: lines.map(l => ({ itemId: l.itemId, quantity: l.quantity })),
    });
  }
  getOrderStatus(orderId: string, sessionId?: string) {
    let params = new HttpParams();
    if (sessionId) params = params.set('session_id', sessionId);
    return this.http.get<{ paymentStatus: string; status: string; verified: boolean; session?: any }>(`${API}/orders/${orderId}/status`, { params });
  }
}
