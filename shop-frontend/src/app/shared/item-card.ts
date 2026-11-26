import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../core/cart.service';
import { FavoritesService } from '../core/favorites.service';
import { Item, catName } from '../core/models';
import { imageUrl } from '../core/config';
import { TranslatePipe } from './translate.pipe';
import { LanguageService } from '../core/language.service';

@Component({
  selector: 'app-item-card',
  imports: [RouterLink, DecimalPipe, TranslatePipe],
  template: `
    <article class="product-card">
      <a class="product-image" [class.sold-out-image]="item().inStock === false" [routerLink]="['/items', item()._id]">
        @if (item().imageUrl || item().name) { <img [src]="img(item().imageUrl, item().name)" [alt]="item().name" /> }
        @else { <span>{{ 'Fresh' | translate }}<br />{{ 'selection' | translate }}</span> }
        @if (item().inStock === false) { <span class="sold-out-badge">{{ 'Sold out' | translate }}</span> }
      </a>
      <div class="product-body">
        <small class="eyebrow">{{ cat(item().category) }}</small>
        <h3><a [routerLink]="['/items', item()._id]">{{ item().name }}</a></h3>
        <p class="muted product-description">{{ item().description }}</p>
        <div class="product-footer"><p class="price">{{ item().price | number: '1.2-2':language.locale() }} <small>{{ 'EGP' | translate }}</small></p>
        <button class="favorite-btn" (click)="fav.toggle(item()._id)">{{ fav.has(item()._id) ? '♥' : '♡' }}</button></div>
        <button class="primary product-action" [disabled]="item().inStock === false" (click)="cart.add(item())">
          {{ (item().inStock === false ? 'Sold out' : 'Add to bag') | translate }} <span>{{ item().inStock === false ? '×' : '+' }}</span>
        </button>
      </div>
    </article>`,
})
export class ItemCard {
  item = input.required<Item>();
  cart = inject(CartService);
  fav = inject(FavoritesService);
  language = inject(LanguageService);
  cat = catName;
  img = imageUrl;
}
