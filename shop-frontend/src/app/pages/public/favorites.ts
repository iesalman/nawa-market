import { Component, effect, inject, signal } from '@angular/core';
import { FavoritesService } from '../../core/favorites.service';
import { CatalogService } from '../../core/catalog.service';
import { Item } from '../../core/models';
import { ItemCard } from '../../shared/item-card';
import { TranslatePipe } from '../../shared/translate.pipe';

@Component({
  selector: 'app-favorites',
  imports: [ItemCard, TranslatePipe],
  template: `
    <h1>{{ 'Favorites' | translate }}</h1>
    <div class="grid">
      @for (i of items(); track i._id) { <app-item-card [item]="i" /> } @empty { <p>{{ 'No favorites yet.' | translate }}</p> }
    </div>`,
})
export class Favorites {
  private fav = inject(FavoritesService);
  private api = inject(CatalogService);
  items = signal<Item[]>([]);

  constructor() {
    effect(() => {
      const ids = this.fav.ids();
      if (!ids.length) { this.items.set([]); return; }
      this.api.byIds(ids).subscribe(r => this.items.set(r));
    });
  }
}
