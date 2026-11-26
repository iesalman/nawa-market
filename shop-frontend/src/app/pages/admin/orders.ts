import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { AdminService } from '../../core/admin.service';
import { Order } from '../../core/models';
import { LanguageService } from '../../core/language.service';
import { TranslatePipe } from '../../shared/translate.pipe';

@Component({
  selector: 'app-orders',
  imports: [RouterLink, DatePipe, DecimalPipe, TranslatePipe],
  template: `
    <h1>{{ 'Orders' | translate }}</h1>
    <div class="stats">
      <div class="stat"><span class="muted">{{ 'Total orders' | translate }}</span><strong>{{ orders().length }}</strong></div>
      <div class="stat"><span class="muted">{{ 'Opened' | translate }}</span><strong>{{ openedCount() }}</strong></div>
      <div class="stat"><span class="muted">{{ 'Closed' | translate }}</span><strong>{{ closedCount() }}</strong></div>
      <div class="stat"><span class="muted">{{ 'Revenue' | translate }}</span><strong>{{ revenue() | number: '1.2-2':language.locale() }} {{ 'EGP' | translate }}</strong></div>
    </div>
    <div class="row chips">
      <button [class.active]="status() === ''" (click)="filter('')">{{ 'All' | translate }}</button>
      <button [class.active]="status() === 'opened'" (click)="filter('opened')">{{ 'Opened' | translate }}</button>
      <button [class.active]="status() === 'closed'" (click)="filter('closed')">{{ 'Closed' | translate }}</button>
    </div>
    <table>
      <thead><tr><th>{{ 'Date' | translate }}</th><th>{{ 'Customer' | translate }}</th><th>{{ 'Phone' | translate }}</th><th>{{ 'Total' | translate }}</th><th>{{ 'Payment' | translate }}</th><th>{{ 'Status' | translate }}</th><th></th></tr></thead>
      <tbody>
        @for (o of orders(); track o._id) {
          <tr><td>{{ o.createdAt | date: 'short':undefined:language.locale() }}</td><td>{{ o.customer.name }}</td><td>{{ o.customer.phone }}</td>
            <td>{{ o.totalPrice | number: '1.2-2':language.locale() }}</td>
            <td><span class="badge stripe" [class]="o.paymentStatus || 'pending'">{{ (o.paymentStatus || 'pending') | translate }}</span></td>
            <td><span class="badge" [class]="o.status">{{ o.status | translate }}</span></td>
            <td><a [routerLink]="['/admin/orders', o._id]">{{ 'Details' | translate }}</a></td></tr>
        } @empty { <tr><td colspan="7">{{ 'No orders.' | translate }}</td></tr> }
      </tbody>
    </table>`,
})
export class Orders implements OnInit {
  private api = inject(AdminService);
  language = inject(LanguageService);
  orders = signal<Order[]>([]);
  status = signal('');
  openedCount = () => this.orders().filter(o => o.status === 'opened').length;
  closedCount = () => this.orders().filter(o => o.status === 'closed').length;
  revenue = () => this.orders().reduce((sum, o) => sum + o.totalPrice, 0);
  ngOnInit() { this.load(); }
  filter(s: string) { this.status.set(s); this.load(); }
  load() { this.api.orders(this.status()).subscribe(o => this.orders.set(o)); }
}
