import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { AdminService } from '../../core/admin.service';
import { Order, errMsg } from '../../core/models';
import { LanguageService } from '../../core/language.service';
import { TranslatePipe } from '../../shared/translate.pipe';

@Component({
  selector: 'app-order-details',
  imports: [FormsModule, RouterLink, DatePipe, DecimalPipe, TranslatePipe],
  template: `
    <a routerLink="/admin/orders">← {{ 'Back to orders' | translate }}</a>
    @if (order(); as o) {
      <h1>{{ 'Order details' | translate }}</h1>
      <p class="muted">{{ 'Created' | translate }} {{ o.createdAt | date: 'medium':undefined:language.locale() }}</p>
      <div class="card">
        <h3>{{ 'Customer' | translate }}</h3>
        <p><b>{{ 'Name:' | translate }}</b> {{ o.customer.name }}</p>
        <p><b>{{ 'Phone:' | translate }}</b> {{ o.customer.phone }}</p>
        <p><b>{{ 'Email:' | translate }}</b> {{ o.customer.email || '-' }}</p>
        <p><b>{{ 'Address:' | translate }}</b> {{ o.customer.address || '-' }}</p>
        <p><b>{{ 'Payment:' | translate }}</b> <span class="badge stripe" [class]="o.paymentStatus || 'pending'">{{ (o.paymentStatus || 'pending') | translate }}</span> · {{ (o.paymentMethod || 'cash') | translate }}</p>
      </div>
      <table>
        <thead><tr><th>{{ 'Item' | translate }}</th><th>{{ 'Price' | translate }}</th><th>{{ 'Qty' | translate }}</th><th>{{ 'Subtotal' | translate }}</th></tr></thead>
        <tbody>
          @for (l of o.items; track l.item) {
            <tr><td>{{ l.name }}</td><td>{{ l.price | number: '1.2-2':language.locale() }}</td><td>{{ l.quantity }}</td><td>{{ l.price * l.quantity | number: '1.2-2':language.locale() }}</td></tr>
          }
        </tbody>
      </table>
      <h3>{{ 'Total' | translate }}: {{ o.totalPrice | number: '1.2-2':language.locale() }} {{ 'EGP' | translate }}</h3>
      <div class="card notes-card">
        <label>{{ 'Status' | translate }}</label>
        <select [(ngModel)]="status"><option value="opened">{{ 'Opened' | translate }}</option><option value="closed">{{ 'Closed' | translate }}</option></select>
        <label>{{ 'Add note' | translate }}</label><textarea [(ngModel)]="notes" [placeholder]="'Write a note about this order...' | translate"></textarea>
        @if (msg()) { <p [class]="isError() ? 'error' : 'ok'">{{ msg() }}</p> }
        <button class="primary" (click)="save()">{{ 'Save changes' | translate }}</button>
      </div>
      <div class="card">
        <h3>{{ 'Manager notes' | translate }}</h3>
        @if (o.noteHistory?.length) {
          <div class="note-list">
            @for (note of o.noteHistory; track note._id) {
              <div class="note-entry">
                <span>{{ note.text }}</span>
                <time>{{ note.createdAt | date: 'dd/MM/yyyy - hh:mm a':undefined:language.locale() }}</time>
              </div>
            }
          </div>
        } @else if (o.notes) {
          <div class="note-entry"><span>{{ o.notes }}</span><time>{{ 'Old note' | translate }}</time></div>
        } @else { <p class="muted">{{ 'No notes yet.' | translate }}</p> }
      </div>
    } @else { <p>{{ 'Loading...' | translate }}</p> }`,
})
export class OrderDetails implements OnInit {
  private api = inject(AdminService);
  private route = inject(ActivatedRoute);
  language = inject(LanguageService);
  order = signal<Order | null>(null);
  msg = signal(''); isError = signal(false);
  status = 'opened'; notes = '';

  ngOnInit() {
    this.api.order(this.route.snapshot.paramMap.get('id')!).subscribe(o => {
      this.order.set(o); this.status = o.status; this.notes = '';
    });
  }
  save() {
    const o = this.order(); if (!o) return;
    this.api.updateOrder(o._id, { status: this.status, note: this.notes }).subscribe({
      next: r => { this.order.set(r); this.notes = ''; this.isError.set(false); this.msg.set(this.language.translate('Saved with date and time.')); },
      error: e => { this.isError.set(true); this.msg.set(this.language.translate(errMsg(e))); },
    });
  }
}
