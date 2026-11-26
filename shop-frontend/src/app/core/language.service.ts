import { computed, Injectable, signal } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeAr from '@angular/common/locales/ar';

registerLocaleData(localeAr, 'ar-EG');

export type Language = 'en' | 'ar';

const translations: Record<string, string> = {
  'Free delivery on orders over 500 EGP': 'توصيل مجاني للطلبات التي تزيد عن ٥٠٠ ج.م',
  'Call us: 0100 000 0000': 'اتصل بنا: 0100 000 0000',
  'Nawa Market': 'نواة ماركت',
  Home: 'الرئيسية',
  Favorites: 'المفضلة',
  Bag: 'السلة',
  'Manager Login': 'دخول المدير',
  Dashboard: 'لوحة التحكم',
  Orders: 'الطلبات',
  Items: 'المنتجات',
  Categories: 'التصنيفات',
  'View shop': 'عرض المتجر',
  Logout: 'تسجيل الخروج',
  'BIG SHOPPING DAYS': 'عروض تسوق كبيرة',
  'Everything you need.': 'كل ما تحتاجه.',
  'All in one place.': 'في مكان واحد.',
  'Find everyday favorites, fresh essentials and great deals curated just for you.': 'اكتشف احتياجاتك اليومية والمنتجات المميزة والعروض المختارة خصيصًا لك.',
  'Shop now': 'تسوق الآن',
  Fresh: 'طازج',
  everyday: 'كل يوم',
  'Shop by': 'تسوق حسب',
  category: 'التصنيف',
  'All items': 'كل المنتجات',
  "TODAY'S PICKS": 'اختيارات اليوم',
  'Fresh finds for you': 'اخترناها لك',
  'Search products...': 'ابحث عن المنتجات...',
  'Flash sale': 'عروض سريعة',
  'Limited time deals': 'عروض لفترة محدودة',
  'Ends soon': 'تنتهي قريبًا',
  'No items found.': 'لم يتم العثور على منتجات.',
  selection: 'متنوعة',
  'Sold out': 'نفد المخزون',
  EGP: 'ج.م',
  'Add to bag': 'أضف إلى السلة',
  Back: 'رجوع',
  'Add to cart': 'أضف إلى السلة',
  '♥ Saved': '♥ محفوظ',
  '♡ Favorite': '♡ أضف للمفضلة',
  'Go to cart': 'اذهب إلى السلة',
  'Added to cart.': 'تمت الإضافة إلى السلة.',
  'Item not found.': 'المنتج غير موجود.',
  'Loading...': 'جارٍ التحميل...',
  'No favorites yet.': 'لا توجد منتجات في المفضلة بعد.',
  Cart: 'سلة التسوق',
  Item: 'المنتج',
  Price: 'السعر',
  Qty: 'الكمية',
  Subtotal: 'الإجمالي الفرعي',
  Remove: 'حذف',
  Total: 'الإجمالي',
  'Clear cart': 'إفراغ السلة',
  Buy: 'إتمام الشراء',
  'Your cart is empty.': 'سلتك فارغة.',
  'Browse items': 'تصفح المنتجات',
  'Thank you!': 'شكرًا لك!',
  'Your order was received. We will contact you by phone to confirm and arrange delivery.': 'تم استلام طلبك. سنتواصل معك هاتفيًا للتأكيد وترتيب التوصيل.',
  'Back to home': 'العودة للرئيسية',
  'Order summary': 'ملخص الطلب',
  'Your details': 'بياناتك',
  Name: 'الاسم',
  Phone: 'رقم الهاتف',
  Address: 'العنوان',
  'Payment and delivery are arranged by phone call.': 'يتم تنسيق الدفع والتوصيل عبر الهاتف.',
  'Confirm order': 'تأكيد الطلب',
  'Name and phone are required': 'الاسم ورقم الهاتف مطلوبان',
  'Enter your email and password': 'أدخل البريد الإلكتروني وكلمة المرور',
  'PRIVATE ACCESS': 'دخول خاص',
  'Sign in to manage your shop.': 'سجّل الدخول لإدارة متجرك.',
  Email: 'البريد الإلكتروني',
  Password: 'كلمة المرور',
  'Signing in...': 'جارٍ تسجيل الدخول...',
  Login: 'دخول',
  'Total orders': 'إجمالي الطلبات',
  Opened: 'مفتوح',
  Closed: 'مغلق',
  Revenue: 'الإيرادات',
  All: 'الكل',
  Date: 'التاريخ',
  Customer: 'العميل',
  Status: 'الحالة',
  Details: 'التفاصيل',
  'No orders.': 'لا توجد طلبات.',
  'Back to orders': 'العودة إلى الطلبات',
  'Order details': 'تفاصيل الطلب',
  Created: 'تاريخ الإنشاء',
  'Customer:': 'العميل:',
  'Name:': 'الاسم:',
  'Phone:': 'رقم الهاتف:',
  'Address:': 'العنوان:',
  'Write a note about this order...': 'اكتب ملاحظة عن هذا الطلب...',
  'Save changes': 'حفظ التغييرات',
  'Manager notes': 'ملاحظات المدير',
  'No notes yet.': 'لا توجد ملاحظات بعد.',
  'Old note': 'ملاحظة سابقة',
  'Saved with date and time.': 'تم الحفظ مع التاريخ والوقت.',
  'Add note': 'إضافة ملاحظة',
  OFF: 'خصم',
  'Edit category': 'تعديل التصنيف',
  'New category': 'تصنيف جديد',
  Description: 'الوصف',
  Update: 'تحديث',
  Add: 'إضافة',
  Cancel: 'إلغاء',
  Delete: 'حذف',
  Edit: 'تعديل',
  'No categories.': 'لا توجد تصنيفات.',
  'Edit item': 'تعديل المنتج',
  'New item': 'منتج جديد',
  'Product image': 'صورة المنتج',
  'Product preview': 'معاينة المنتج',
  'JPG, PNG or WebP up to 5MB.': 'JPG أو PNG أو WebP حتى ٥ ميجابايت.',
  Quantity: 'الكمية',
  Category: 'التصنيف',
  'Select category': 'اختر تصنيفًا',
  'No items.': 'لا توجد منتجات.',
  'Something went wrong': 'حدث خطأ ما',
  'Customer name and phone are required': 'اسم العميل ورقم هاتفه مطلوبان',
  'Cart is empty': 'السلة فارغة',
  'Invalid item in cart': 'يوجد منتج غير صالح في السلة',
  'Not enough stock for': 'الكمية غير متوفرة للمنتج',
  'Item not found': 'المنتج غير موجود',
  'Order not found': 'الطلب غير موجود',
  'Category not found': 'التصنيف غير موجود',
  'Duplicate value': 'هذه القيمة موجودة بالفعل',
  'Invalid id': 'المعرّف غير صالح',
  'Server error': 'حدث خطأ في الخادم',
  'Invalid email or password': 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
  Unauthorized: 'يجب تسجيل الدخول للمتابعة',
  'Invalid or expired token': 'انتهت صلاحية تسجيل الدخول، أعد تسجيل الدخول',
  'Manager access required': 'هذه الصفحة مخصصة للمدير',
  'Cannot delete a category that has items': 'لا يمكن حذف تصنيف يحتوي على منتجات',
  'Please select an image': 'يرجى اختيار صورة',
};

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly current = signal<Language>(
    typeof localStorage !== 'undefined' && localStorage.getItem('shop-language') === 'ar' ? 'ar' : 'en',
  );
  readonly language = this.current.asReadonly();
  readonly isArabic = computed(() => this.current() === 'ar');
  readonly locale = computed(() => (this.current() === 'ar' ? 'ar-EG' : 'en-US'));

  constructor() {
    this.applyDocumentLanguage();
  }

  toggle() {
    this.setLanguage(this.current() === 'en' ? 'ar' : 'en');
  }

  setLanguage(language: Language) {
    this.current.set(language);
    localStorage.setItem('shop-language', language);
    this.applyDocumentLanguage();
  }

  translate(text: string): string {
    if (!this.isArabic()) return text;
    if (translations[text]) return translations[text];
    if (text.startsWith('Delete "') && text.endsWith('"?')) {
      return `هل تريد حذف "${text.slice(8, -2)}"؟`;
    }
    if (text.startsWith('Not enough stock for "')) {
      return `الكمية غير متوفرة للمنتج "${text.slice('Not enough stock for "'.length)}`;
    }
    return text;
  }

  private applyDocumentLanguage() {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = this.current();
    document.documentElement.dir = this.isArabic() ? 'rtl' : 'ltr';
    document.title = this.isArabic() ? 'نواة ماركت' : 'Nawa Market';
  }
}
