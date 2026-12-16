import type { BuiltinMessageKey } from './en.js';
import type { MessageValue } from './types.js';

export const ar: Readonly<Record<BuiltinMessageKey, MessageValue>> = {
  // Validation
  'validation.required': 'هذا الحقل مطلوب.',
  'validation.tooShort': {
    one: 'أدخل حرفًا واحدًا على الأقل.',
    two: 'أدخل حرفين على الأقل.',
    few: 'أدخل {min} أحرف على الأقل.',
    many: 'أدخل {min} حرفًا على الأقل.',
    other: 'أدخل {min} حرف على الأقل.',
  },
  'validation.tooLong': {
    one: 'أدخل حرفًا واحدًا كحد أقصى.',
    two: 'أدخل حرفين كحد أقصى.',
    few: 'أدخل {max} أحرف كحد أقصى.',
    many: 'أدخل {max} حرفًا كحد أقصى.',
    other: 'أدخل {max} حرف كحد أقصى.',
  },
  'validation.invalidEmail': 'أدخل عنوان بريد إلكتروني صحيحًا.',
  'validation.invalidAmount': 'أدخل مبلغًا صحيحًا.',
  'validation.invalidDate': 'أدخل تاريخًا صحيحًا.',
  'validation.outOfRange': 'أدخل قيمة بين {min} و{max}.',
  'validation.minValue': 'أدخل قيمة لا تقل عن {min}.',
  'validation.maxValue': 'أدخل قيمة لا تزيد عن {max}.',
  'validation.passwordMismatch': 'كلمتا المرور غير متطابقتين.',

  // Network & sign-in
  'error.network.offline': 'أنت غير متصل بالإنترنت. ستتم مزامنة التغييرات عند عودة الاتصال.',
  'error.network.timeout': 'انتهت مهلة الطلب. يُرجى المحاولة مرة أخرى.',
  'error.network.server': 'حدث خطأ من جانبنا. يُرجى المحاولة مرة أخرى.',
  'error.generic': 'حدث خطأ ما. يُرجى المحاولة مرة أخرى.',
  'auth.sessionExpired': 'انتهت صلاحية الجلسة. سجّل الدخول مجددًا للمتابعة.',
  'auth.signInLinkSent': 'تحقّق من {email} للحصول على رابط تسجيل الدخول.',
  'auth.signInFailed': 'لم يكتمل تسجيل الدخول. يُرجى المحاولة مرة أخرى.',
  'auth.signInTitle': 'تسجيل الدخول إلى {app}',
  'auth.signInHint': 'سنرسل لك رابط تسجيل دخول عبر البريد الإلكتروني دون الحاجة لكلمة مرور.',
  'auth.emailLabel': 'البريد الإلكتروني',
  'auth.emailPlaceholder': 'you@example.com',
  'auth.passwordLabel': 'كلمة المرور',
  'auth.sendLink': 'أرسل رابط تسجيل الدخول',
  'auth.sending': 'جارٍ الإرسال…',
  'auth.signIn': 'تسجيل الدخول',
  'auth.continueWithGoogle': 'المتابعة باستخدام Google',
  'auth.orWithEmail': 'أو بالبريد الإلكتروني',
  'auth.signOut': 'تسجيل الخروج',
  'auth.checkEmailTitle': 'تحقّق من بريدك الإلكتروني',
  'auth.checkEmailBody':
    'أرسلنا رابط تسجيل الدخول إلى {email}. افتحه على هذا الجهاز للمتابعة في {app}.',
  'auth.tryDifferentEmail': 'استخدام بريد إلكتروني آخر',

  // Success & actions
  'status.saved': 'تم الحفظ.',
  'status.deleted': 'تم الحذف.',
  'status.copied': 'تم النسخ إلى الحافظة.',
  'action.undo': 'تراجع',
  'action.retry': 'إعادة المحاولة',
  'action.dismiss': 'إغلاق',
  'action.close': 'إغلاق',
  'action.cancel': 'إلغاء',
  'action.confirm': 'تأكيد',
  'action.save': 'حفظ',
  'action.delete': 'حذف',
  'action.clearAll': 'مسح الكل',
  'action.back': 'رجوع',
  'action.more': 'المزيد',
  'action.moreFilters': 'مزيد من الفلاتر',
  'action.showPassword': 'إظهار كلمة المرور',
  'action.hidePassword': 'إخفاء كلمة المرور',

  // Confirm dialogs
  'confirm.delete.title': 'هل تريد حذف هذا العنصر؟',
  'confirm.delete.body': 'لا يمكن التراجع عن هذا الإجراء.',
  'confirm.delete.confirm': 'حذف',
  'confirm.discard.title': 'تجاهل التغييرات غير المحفوظة؟',
  'confirm.discard.body': 'ستفقد جميع التعديلات التي أجريتها في هذه الشاشة.',
  'confirm.discard.confirm': 'تجاهل التغييرات',
  'confirm.signOut.title': 'تسجيل الخروج من {app}؟',
  'confirm.signOut.body': 'يمكنك تسجيل الدخول مجددًا في أي وقت للوصول إلى بيانات {appFull}.',
  'confirm.signOut.confirm': 'تسجيل الخروج',

  // Empty states
  'empty.noResults.title': 'لا توجد نتائج',
  'empty.noResults.body': 'جرّب عبارة بحث مختلفة أو تحقّق من الإملاء.',
  'empty.nothingHere.title': 'لا يوجد شيء هنا بعد',
  'empty.nothingHere.body': 'ستظهر العناصر التي تضيفها هنا.',
  'empty.noFilterMatches.title': 'لا توجد عناصر تطابق هذه الفلاتر',
  'empty.noFilterMatches.body': 'امسح الفلاتر أو عدّلها لعرض المزيد من العناصر.',
  'empty.notFound.title': 'غير موجود',
  'empty.notFound.body': 'ربما تم نقل هذا العنصر أو حذفه.',

  // Loading & chrome
  'loading.default': 'جارٍ التحميل…',
  'loading.saving': 'جارٍ الحفظ…',
  'loading.checking': 'جارٍ التحقّق…',
  'nav.main': 'التنقل الرئيسي',
  'nav.breadcrumb': 'مسار التنقل',
  'nav.skipToContent': 'انتقل إلى المحتوى',
  'nav.more': 'المزيد',
  'theme.switchToLight': 'التبديل إلى الوضع الفاتح',
  'theme.switchToDark': 'التبديل إلى الوضع الداكن',

  // Counted / pluralized UI strings (full 6-form Arabic CLDR support)
  'filter.activeCount': {
    zero: 'لا توجد فلاتر نشطة',
    one: 'فلتر واحد نشط',
    two: 'فلتران نشطان',
    few: '{count} فلاتر نشطة',
    many: '{count} فلترًا نشطًا',
    other: '{count} فلتر نشط',
  },
  'table.selectedCount': {
    zero: 'لم يتم تحديد أي عنصر',
    one: 'تم تحديد عنصر واحد',
    two: 'تم تحديد عنصرين',
    few: 'تم تحديد {count} عناصر',
    many: 'تم تحديد {count} عنصرًا',
    other: 'تم تحديد {count} عنصر',
  },
  'pagination.pageOf': 'صفحة {page} من {total}',
  'pagination.previous': 'السابق',
  'pagination.next': 'التالي',

  // Accessibility labels
  'a11y.required': 'مطلوب',
  'a11y.optional': 'اختياري',
  'a11y.notifications': 'الإشعارات',
} as const;
