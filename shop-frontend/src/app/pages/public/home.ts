import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../core/catalog.service';
import { Category, Item } from '../../core/models';
import { ItemCard } from '../../shared/item-card';
import { TranslatePipe } from '../../shared/translate.pipe';

@Component({
  selector: 'app-home',
  imports: [FormsModule, ItemCard, TranslatePipe],
  template: `
    <section class="hero shop-hero">
      <div class="hero-copy"><p class="eyebrow">{{ 'BIG SHOPPING DAYS' | translate }}</p><h1>{{ 'Everything you need.' | translate }}<br /><em>{{ 'All in one place.' | translate }}</em></h1><p>{{ 'Find everyday favorites, fresh essentials and great deals curated just for you.' | translate }}</p><button class="hero-cta" (click)="scrollToProducts()">{{ 'Shop now' | translate }} <span>→</span></button></div>
      <div class="hero-art"><div class="art-circle"></div><div class="art-card art-card-one">✦<small>{{ 'Fresh' | translate }}<br />{{ 'everyday' | translate }}</small></div><div class="art-card art-card-two">50%<small>{{ 'OFF' | translate }}</small></div></div>
    </section>
    <section class="category-bar">
      <div class="category-label"><span class="category-icon">▦</span><strong>{{ 'Shop by' | translate }}<br />{{ 'category' | translate }}</strong></div>
      <button [class.active]="!cat()" (click)="pick('')"><span>✦</span> {{ 'All items' | translate }}</button>
      @for (c of cats(); track c._id) { <button [class.active]="cat() === c._id" (click)="pick(c._id)"><span>{{ categoryIcon(c.name) }}</span>{{ c.name }}</button> }
    </section>
    <section class="catalog-section" id="products">
      <div class="section-heading"><div><p class="eyebrow">{{ "TODAY'S PICKS" | translate }}</p><h2>{{ 'Fresh finds for you' | translate }}</h2></div>
        <div class="search-box"><input [(ngModel)]="search" (keyup.enter)="load()" [placeholder]="'Search products...' | translate" /><button class="primary" (click)="load()">⌕</button></div>
      </div>
      <div class="sale-heading"><div><span class="sale-dot"></span><strong>{{ 'Flash sale' | translate }}</strong><small>{{ 'Limited time deals' | translate }}</small></div><span class="sale-timer">{{ 'Ends soon' | translate }}</span></div>
      <div class="grid product-grid">
        @for (i of items(); track i._id) { <app-item-card [item]="i" /> } @empty { <p>{{ 'No items found.' | translate }}</p> }
      </div>
    </section>`,
})
export class Home implements OnInit {
  private api = inject(CatalogService);
  cats = signal<Category[]>([]);
  items = signal<Item[]>([]);
  cat = signal('');
  search = '';
  categoryIcon(name: string) { return name.toLowerCase().includes('drink') ? '◒' : name.toLowerCase().includes('snack') ? '◈' : '✦'; }
  scrollToProducts() { document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }); }
  ngOnInit() { this.api.categories().subscribe(c => this.cats.set(c)); this.load(); }
  pick(id: string) { this.cat.set(id); this.load(); }
  load() { this.api.items(this.cat(), this.search).subscribe(i => this.items.set(i)); }
}
