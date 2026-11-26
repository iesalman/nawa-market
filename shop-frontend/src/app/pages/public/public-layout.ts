import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { FavoritesService } from '../../core/favorites.service';
import { LanguageService } from '../../core/language.service';
import { TranslatePipe } from '../../shared/translate.pipe';

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe],
  template: `
    <div class="top-strip">{{ 'Free delivery on orders over 500 EGP' | translate }} <span>{{ 'Call us: 0100 000 0000' | translate }}</span></div>
    <header class="nav">
      <a routerLink="/" class="brand"><span class="brand-mark">N</span> {{ language.isArabic() ? 'نواة ماركت' : 'Nawa Market' }}</a>
      <nav>
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">{{ 'Home' | translate }}</a>
        <a routerLink="/favorites" routerLinkActive="active">♡ {{ 'Favorites' | translate }} <span class="nav-count">{{ fav.ids().length }}</span></a>
        <a routerLink="/cart" routerLinkActive="active">{{ 'Bag' | translate }} <span class="nav-count">{{ cart.count() }}</span></a>
        <a class="nav-login" routerLink="/admin/login">{{ 'Manager Login' | translate }}</a>
        <button type="button" class="language-toggle" (click)="language.toggle()">{{ language.isArabic() ? 'English' : 'العربية' }}</button>
      </nav>
    </header>
    <main class="container"><router-outlet /></main>`,
})
export class PublicLayout {
  cart = inject(CartService);
  fav = inject(FavoritesService);
  language = inject(LanguageService);
}
