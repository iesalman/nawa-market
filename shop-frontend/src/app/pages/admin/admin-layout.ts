import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { LanguageService } from '../../core/language.service';
import { TranslatePipe } from '../../shared/translate.pipe';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe],
  template: `
    <header class="nav">
      <span class="brand"><span class="brand-mark">N</span> {{ language.isArabic() ? 'نواة ماركت' : 'Nawa Market' }} <small>{{ 'Dashboard' | translate }}</small></span>
      <nav>
        <a routerLink="/admin/orders" routerLinkActive="active">{{ 'Orders' | translate }}</a>
        <a routerLink="/admin/items" routerLinkActive="active">{{ 'Items' | translate }}</a>
        <a routerLink="/admin/categories" routerLinkActive="active">{{ 'Categories' | translate }}</a>
        <a routerLink="/">{{ 'View shop' | translate }}</a>
        <a href="#" (click)="$event.preventDefault(); auth.logout()">{{ 'Logout' | translate }}</a>
        <button type="button" class="language-toggle" (click)="language.toggle()">{{ language.isArabic() ? 'English' : 'العربية' }}</button>
      </nav>
    </header>
    <main class="container"><router-outlet /></main>`,
})
export class AdminLayout {
  auth = inject(AuthService);
  language = inject(LanguageService);
}
