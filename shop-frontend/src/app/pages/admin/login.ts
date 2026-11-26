import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errMsg } from '../../core/models';
import { LanguageService } from '../../core/language.service';
import { TranslatePipe } from '../../shared/translate.pipe';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, TranslatePipe],
  template: `
    <div class="container" style="max-width:380px">
      <a routerLink="/" class="brand login-brand"><span class="brand-mark">N</span> {{ language.isArabic() ? 'نواة ماركت' : 'Nawa Market' }}</a>
      <div class="row"><button type="button" class="language-toggle" (click)="language.toggle()">{{ language.isArabic() ? 'English' : 'العربية' }}</button></div>
      <form class="card" (ngSubmit)="submit()">
        <p class="eyebrow">{{ 'PRIVATE ACCESS' | translate }}</p>
        <h2>{{ 'Manager Login' | translate }}</h2>
        <p class="muted">{{ 'Sign in to manage your shop.' | translate }}</p>
        <label for="email">{{ 'Email' | translate }}</label><input id="email" [(ngModel)]="email" name="email" type="email" autocomplete="username" required />
        <label for="password">{{ 'Password' | translate }}</label><input id="password" [(ngModel)]="password" name="password" type="password" autocomplete="current-password" required />
        @if (error()) { <p class="error">{{ error() }}</p> }
        <button class="primary" type="submit" [disabled]="busy()">{{ (busy() ? 'Signing in...' : 'Login') | translate }}</button>
      </form>
    </div>`,
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);
  language = inject(LanguageService);
  email = ''; password = '';
  error = signal('');
  busy = signal(false);

  submit() {
    if (!this.email.trim() || !this.password.trim()) {
      this.error.set(this.language.translate('Enter your email and password'));
      return;
    }
    this.busy.set(true);
    this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next: () => { this.busy.set(false); this.router.navigate(['/admin']); },
      error: e => { this.busy.set(false); this.error.set(this.language.translate(errMsg(e))); },
    });
  }
}
