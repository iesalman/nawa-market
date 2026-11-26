import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/cart.service';
import { TranslatePipe } from '../../shared/translate.pipe';
import { LanguageService } from '../../core/language.service';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, DecimalPipe, TranslatePipe],
  template: `
    <h1>{{ 'Cart' | translate }}</h1>
    @if (cart.lines().length) {
      <table>
        <thead><tr><th>{{ 'Item' | translate }}</th><th>{{ 'Price' | translate }}</th><th>{{ 'Qty' | translate }}</th><th>{{ 'Subtotal' | translate }}</th><th></th></tr></thead>
        <tbody>
          @for (l of cart.lines(); track l.itemId) {
            <tr>
              <td>{{ l.name }}</td>
              <td>{{ l.price | number: '1.2-2':language.locale() }}</td>
              <td><input type="number" min="1" style="width:70px" [value]="l.quantity"
                         (change)="cart.setQty(l.itemId, +$any($event.target).value)" /></td>
              <td>{{ l.price * l.quantity | number: '1.2-2':language.locale() }}</td>
              <td><button class="danger" (click)="cart.remove(l.itemId)">{{ 'Remove' | translate }}</button></td>
            </tr>
          }
        </tbody>
      </table>
      <h3>{{ 'Total' | translate }}: {{ cart.total() | number: '1.2-2':language.locale() }} {{ 'EGP' | translate }}</h3>
      <div class="row">
        <button (click)="cart.clear()">{{ 'Clear cart' | translate }}</button>
        <a routerLink="/buy"><button class="primary">{{ 'Buy' | translate }}</button></a>
      </div>
    } @else { <p>{{ 'Your cart is empty.' | translate }} <a routerLink="/">{{ 'Browse items' | translate }}</a></p> }`,
})
export class Cart {
  cart = inject(CartService);
  language = inject(LanguageService);
}
