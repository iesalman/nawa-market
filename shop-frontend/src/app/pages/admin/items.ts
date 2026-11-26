import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { AdminService } from '../../core/admin.service';
import { Category, Item, catName, errMsg } from '../../core/models';
import { LanguageService } from '../../core/language.service';
import { TranslatePipe } from '../../shared/translate.pipe';

const empty = () => ({ name: '', description: '', price: 0, quantity: 0, category: '' });

@Component({
  selector: 'app-items',
  imports: [FormsModule, DecimalPipe, TranslatePipe],
  template: `
    <h1>{{ 'Items' | translate }}</h1>
    <div class="card">
      <h3>{{ (editId ? 'Edit item' : 'New item') | translate }}</h3>
      <label>{{ 'Name' | translate }}</label><input [(ngModel)]="form.name" />
      <label>{{ 'Description' | translate }}</label><textarea [(ngModel)]="form.description"></textarea>
      <label>{{ 'Product image' | translate }}</label>
      <input type="file" accept="image/*" (change)="selectImage($event)" />
      @if (preview()) { <img class="admin-preview" [src]="preview()" [alt]="'Product preview' | translate" /> }
      <small class="muted">{{ 'JPG, PNG or WebP up to 5MB.' | translate }}</small>
      <label>{{ 'Price' | translate }}</label><input type="number" min="0" [(ngModel)]="form.price" />
      <label>{{ 'Quantity' | translate }}</label><input type="number" min="0" [(ngModel)]="form.quantity" />
      <label>{{ 'Category' | translate }}</label>
      <select [(ngModel)]="form.category">
        <option value="" disabled>{{ 'Select category' | translate }}</option>
        @for (c of cats(); track c._id) { <option [value]="c._id">{{ c.name }}</option> }
      </select>
      @if (error()) { <p class="error">{{ error() }}</p> }
      <div class="row">
        <button class="primary" (click)="save()">{{ (editId ? 'Update' : 'Add') | translate }}</button>
        @if (editId) { <button (click)="reset()">{{ 'Cancel' | translate }}</button> }
      </div>
    </div>
    <table>
      <thead><tr><th>{{ 'Name' | translate }}</th><th>{{ 'Category' | translate }}</th><th>{{ 'Price' | translate }}</th><th>{{ 'Quantity' | translate }}</th><th></th></tr></thead>
      <tbody>
        @for (i of items(); track i._id) {
          <tr><td>{{ i.name }}</td><td>{{ cat(i.category) }}</td><td>{{ i.price | number: '1.2-2':language.locale() }}</td><td>{{ i.quantity }}</td>
            <td class="row"><button (click)="edit(i)">{{ 'Edit' | translate }}</button><button class="danger" (click)="remove(i)">{{ 'Delete' | translate }}</button></td></tr>
        } @empty { <tr><td colspan="5">{{ 'No items.' | translate }}</td></tr> }
      </tbody>
    </table>`,
})
export class Items implements OnInit {
  private api = inject(AdminService);
  language = inject(LanguageService);
  items = signal<Item[]>([]);
  cats = signal<Category[]>([]);
  error = signal('');
  editId = '';
  form = empty();
  selectedImage: File | null = null;
  preview = signal('');
  cat = catName;

  ngOnInit() { this.api.categories().subscribe(c => this.cats.set(c)); this.load(); }
  load() { this.api.items().subscribe(i => this.items.set(i)); }
  reset() { this.editId = ''; this.form = empty(); this.error.set(''); this.selectedImage = null; this.preview.set(''); }
  edit(i: Item) {
    this.editId = i._id;
    this.form = {
      name: i.name, description: i.description ?? '', price: i.price, quantity: i.quantity ?? 0,
      category: typeof i.category === 'string' ? i.category : i.category._id,
    };
    this.selectedImage = null;
    this.preview.set(i.imageUrl ?? '');
  }
  selectImage(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.selectedImage = file;
    if (file) this.preview.set(URL.createObjectURL(file));
  }
  save() {
    const saveItem = (imageUrl?: string) => {
      const body = imageUrl ? { ...this.form, imageUrl } : this.form;
      const req = this.editId ? this.api.updateItem(this.editId, body) : this.api.createItem(body);
      req.subscribe({ next: () => { this.reset(); this.load(); }, error: e => this.error.set(this.language.translate(errMsg(e))) });
    };
    if (this.selectedImage) {
      this.api.uploadImage(this.selectedImage).subscribe({
        next: result => saveItem(result.imageUrl),
        error: e => this.error.set(this.language.translate(errMsg(e))),
      });
    } else saveItem();
  }
  remove(i: Item) {
    if (!confirm(this.language.isArabic() ? `هل تريد حذف "${i.name}"؟` : `Delete "${i.name}"?`)) return;
    this.api.deleteItem(i._id).subscribe({ next: () => this.load(), error: e => this.error.set(this.language.translate(errMsg(e))) });
  }
}
