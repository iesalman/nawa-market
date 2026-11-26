import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/cart.service';
import { FavoritesService } from '../../core/favorites.service';
import { CatalogService } from '../../core/catalog.service';
import { Item, catName } from '../../core/models';
import { imageUrl } from '../../core/config';
import { TranslatePipe } from '../../shared/translate.pipe';
import { LanguageService } from '../../core/language.service';

@Component({
  selector: 'app-item-details',
  imports: [RouterLink, DecimalPipe, TranslatePipe],
  template: `
    <a routerLink="/">← {{ 'Back' | translate }}</a>
    @if (item(); as i) {
      <div class="detail-grid">
      <div class="detail-image">@if (i.imageUrl || i.name) { <img [src]="img(i.imageUrl, i.name)" [alt]="i.name" /> } @else { <span>{{ 'Fresh' | translate }}<br />{{ 'selection' | translate }}</span> }</div>
      <div class="card detail-content">
        <small class="eyebrow">{{ cat(i.category) }}</small>
        <h1>{{ i.name }}</h1>
        <p>{{ i.description }}</p>
        <p class="price">{{ i.price | number: '1.2-2':language.locale() }} {{ 'EGP' | translate }}</p>
        <div class="row">
          <button class="primary" [disabled]="i.inStock === false" (click)="cart.add(i); added.set(true)">
            {{ (i.inStock === false ? 'Sold out' : 'Add to cart') | translate }}
          </button>
          <button (click)="fav.toggle(i._id)">{{ (fav.has(i._id) ? '♥ Saved' : '♡ Favorite') | translate }}</button>
          <a routerLink="/cart">{{ 'Go to cart' | translate }}</a>
        </div>
        </div>
        @if (added()) { <p class="ok">{{ 'Added to cart.' | translate }}</p> }
      </div>
    } @else if (notFound()) { <p class="error">{{ 'Item not found.' | translate }}</p> } @else { <p>{{ 'Loading...' | translate }}</p> }`,
})
export class ItemDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(CatalogService);
  cart = inject(CartService);
  fav = inject(FavoritesService);
  language = inject(LanguageService);
  item = signal<Item | null>(null);
  notFound = signal(false);
  added = signal(false);
  cat = catName;
  img = imageUrl;

  ngOnInit() {
    this.api.item(this.route.snapshot.paramMap.get('id')!).subscribe({
      next: i => this.item.set(i),
      error: () => this.notFound.set(true),
    });
  }
}
