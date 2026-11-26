import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/admin.service';
import { Category, errMsg } from '../../core/models';
import { LanguageService } from '../../core/language.service';
import { TranslatePipe } from '../../shared/translate.pipe';

@Component({
  selector: 'app-categories',
  imports: [FormsModule, TranslatePipe],
  template: `
    <h1>{{ 'Categories' | translate }}</h1>
    <div class="card">
      <h3>{{ (editId ? 'Edit category' : 'New category') | translate }}</h3>
      <label>{{ 'Name' | translate }}</label><input [(ngModel)]="form.name" />
      <label>{{ 'Description' | translate }}</label><input [(ngModel)]="form.description" />
      @if (error()) { <p class="error">{{ error() }}</p> }
      <div class="row">
        <button class="primary" (click)="save()">{{ (editId ? 'Update' : 'Add') | translate }}</button>
        @if (editId) { <button (click)="reset()">{{ 'Cancel' | translate }}</button> }
      </div>
    </div>
    <table>
      <thead><tr><th>{{ 'Name' | translate }}</th><th>{{ 'Description' | translate }}</th><th></th></tr></thead>
      <tbody>
        @for (c of cats(); track c._id) {
          <tr><td>{{ c.name }}</td><td>{{ c.description }}</td>
            <td class="row"><button (click)="edit(c)">{{ 'Edit' | translate }}</button><button class="danger" (click)="remove(c)">{{ 'Delete' | translate }}</button></td></tr>
        } @empty { <tr><td colspan="3">{{ 'No categories.' | translate }}</td></tr> }
      </tbody>
    </table>`,
})
export class Categories implements OnInit {
  private api = inject(AdminService);
  private language = inject(LanguageService);
  cats = signal<Category[]>([]);
  error = signal('');
  editId = '';
  form = { name: '', description: '' };

  ngOnInit() { this.load(); }
  load() { this.api.categories().subscribe(c => this.cats.set(c)); }
  reset() { this.editId = ''; this.form = { name: '', description: '' }; this.error.set(''); }
  edit(c: Category) { this.editId = c._id; this.form = { name: c.name, description: c.description ?? '' }; }
  save() {
    const req = this.editId ? this.api.updateCategory(this.editId, this.form) : this.api.createCategory(this.form);
    req.subscribe({ next: () => { this.reset(); this.load(); }, error: e => this.error.set(this.language.translate(errMsg(e))) });
  }
  remove(c: Category) {
    if (!confirm(this.language.isArabic() ? `هل تريد حذف "${c.name}"؟` : `Delete "${c.name}"?`)) return;
    this.api.deleteCategory(c._id).subscribe({ next: () => this.load(), error: e => this.error.set(this.language.translate(errMsg(e))) });
  }
}
