import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/cart.service';
import { CatalogService } from '../../core/catalog.service';
import { errMsg } from '../../core/models';
import { LanguageService } from '../../core/language.service';
import { TranslatePipe } from '../../shared/translate.pipe';

@Component({
  selector: 'app-buy',
  imports: [FormsModule, RouterLink, DecimalPipe, TranslatePipe],
  template: `
    <h1>{{ 'Buy' | translate }}</h1>
    @if (cancelled()) {
      <div class="card">
        <h2>{{ 'Payment cancelled' | translate }}</h2>
        <p>{{ 'Your payment was cancelled. Your cart is still saved, so you can try again at any time.' | translate }}</p>
        <a routerLink="/cart">{{ 'Back to cart' | translate }}</a>
      </div>
    } @else if (done()) {
      <div class="card"><h2>{{ 'Payment confirmed' | translate }}</h2>
        <p>{{ 'Your order is paid and being prepared. We will contact you soon to confirm delivery.' | translate }}</p>
        <a routerLink="/">{{ 'Back to home' | translate }}</a></div>
    } @else if (!cart.lines().length) {
      <p>{{ 'Your cart is empty.' | translate }} <a routerLink="/">{{ 'Browse items' | translate }}</a></p>
    } @else {
      <div class="card">
        <h3>{{ 'Order summary' | translate }}</h3>
        @for (l of cart.lines(); track l.itemId) { <div>{{ l.name }} × {{ l.quantity }} — {{ l.price * l.quantity | number: '1.2-2':language.locale() }}</div> }
        <h3>{{ 'Total' | translate }}: {{ cart.total() | number: '1.2-2':language.locale() }} {{ 'EGP' | translate }}</h3>
      </div>
      <div class="card">
        <h3>{{ 'Your details' | translate }}</h3>
        <label>{{ 'Name' | translate }}</label><input [(ngModel)]="name" />
        <label>{{ 'Email' | translate }}</label><input type="email" [(ngModel)]="email" />
        <label>{{ 'Phone' | translate }}</label><input [(ngModel)]="phone" />
        <label>{{ 'Address' | translate }}</label><textarea [(ngModel)]="address"></textarea>
        <label>{{ 'Payment method' | translate }}</label>
        <div class="row">
          <label><input type="radio" name="paymentMethod" [value]="'stripe'" [(ngModel)]="paymentMethod" /> Stripe</label>
          <label><input type="radio" name="paymentMethod" [value]="'cash'" [(ngModel)]="paymentMethod" /> {{ 'Cash on delivery' | translate }}</label>
        </div>
        @if (error()) { <p class="error">{{ error() }}</p> }
        <p class="muted">{{ 'Payment and delivery are arranged by phone call.' | translate }}</p>
        <button class="primary" [disabled]="busy()" (click)="submit()">{{ 'Confirm order' | translate }}</button>
      </div>
    }`,
})
export class Buy implements OnInit {
  cart = inject(CartService);
  private api = inject(CatalogService);
  private route = inject(ActivatedRoute);
  language = inject(LanguageService);
  name = ''; email = ''; phone = ''; address = '';
  paymentMethod = 'stripe';
  error = signal(''); busy = signal(false); done = signal(false); cancelled = signal(false);

  ngOnInit() {
    this.route.queryParamMap.subscribe(params => {
      const orderId = params.get('orderId');
      const sessionId = params.get('session_id');
      const cancelled = params.get('cancelled') === 'true';

      if (cancelled) {
        this.cancelled.set(true);
        this.done.set(false);
        return;
      }

      if (orderId && sessionId) {
        this.verifyStripeSession(orderId, sessionId);
      }
    });
  }

  verifyStripeSession(orderId: string, sessionId: string) {
    this.busy.set(true);
    this.api.getOrderStatus(orderId, sessionId).subscribe({
      next: res => {
        this.busy.set(false);
        if (res.verified) {
          this.cart.clear();
          this.done.set(true);
        } else {
          this.error.set(this.language.translate('Payment is still pending verification.'));
        }
      },
      error: e => {
        this.busy.set(false);
        this.error.set(this.language.translate(errMsg(e)));
      },
    });
  }

  submit() {
    if (!this.name.trim() || !this.phone.trim()) { this.error.set(this.language.translate('Name and phone are required')); return; }
    if (this.paymentMethod === 'stripe' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
      this.error.set(this.language.translate('Enter a valid email address for Stripe checkout'));
      return;
    }
    this.busy.set(true); this.error.set('');
    this.api.createOrder({ name: this.name, phone: this.phone, email: this.email, address: this.address }, this.cart.lines(), this.paymentMethod as 'cash' | 'stripe').subscribe({
      next: res => {
        this.busy.set(false);
        if (this.paymentMethod === 'stripe' && res.checkoutUrl) {
          window.location.href = res.checkoutUrl;
          return;
        }
        this.cart.clear(); this.done.set(true);
      },
      error: e => { this.error.set(this.language.translate(errMsg(e))); this.busy.set(false); },
    });
  }
}
