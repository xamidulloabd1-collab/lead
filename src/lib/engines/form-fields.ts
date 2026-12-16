export interface FormFieldType {
  type: string;
  label: string;
  icon: string;
  defaultLabel: Record<string, string>;
  category: 'basic' | 'contact' | 'business' | 'choice' | 'consent';
}

export const FORM_FIELD_TYPES: FormFieldType[] = [
  { type: 'short_text', label: 'Qisqa matn', icon: 'type', category: 'basic', defaultLabel: { uz: 'Ism', ru: 'Имя', en: 'Name' } },
  { type: 'long_text', label: 'Uzun matn', icon: 'align-left', category: 'basic', defaultLabel: { uz: 'Xabar', ru: 'Сообщение', en: 'Message' } },
  { type: 'email', label: 'Email', icon: 'mail', category: 'contact', defaultLabel: { uz: 'Email', ru: 'Email', en: 'Email' } },
  { type: 'phone', label: 'Telefon', icon: 'phone', category: 'contact', defaultLabel: { uz: 'Telefon', ru: 'Телефон', en: 'Phone' } },
  { type: 'company', label: 'Kompaniya', icon: 'building', category: 'business', defaultLabel: { uz: 'Kompaniya', ru: 'Компания', en: 'Company' } },
  { type: 'number', label: 'Raqam', icon: 'hash', category: 'basic', defaultLabel: { uz: 'Raqam', ru: 'Число', en: 'Number' } },
  { type: 'dropdown', label: 'Dropdown', icon: 'chevron-down', category: 'choice', defaultLabel: { uz: 'Tanlang', ru: 'Выберите', en: 'Select' } },
  { type: 'single_choice', label: 'Bitta tanlov', icon: 'circle', category: 'choice', defaultLabel: { uz: 'Tanlang', ru: 'Выберите', en: 'Choose' } },
  { type: 'multi_choice', label: 'Ko\'p tanlov', icon: 'check-square', category: 'choice', defaultLabel: { uz: 'Tanlang', ru: 'Выберите', en: 'Choose' } },
  { type: 'checkbox', label: 'Checkbox', icon: 'check', category: 'basic', defaultLabel: { uz: 'Tasdiqlash', ru: 'Подтверждение', en: 'Confirm' } },
  { type: 'date', label: 'Sana', icon: 'calendar', category: 'basic', defaultLabel: { uz: 'Sana', ru: 'Дата', en: 'Date' } },
  { type: 'time', label: 'Vaqt', icon: 'clock', category: 'basic', defaultLabel: { uz: 'Vaqt', ru: 'Время', en: 'Time' } },
  { type: 'url', label: 'URL', icon: 'link', category: 'basic', defaultLabel: { uz: 'Sayt', ru: 'Сайт', en: 'Website' } },
  { type: 'product_interest', label: 'Mahsulot qiziqishi', icon: 'package', category: 'business', defaultLabel: { uz: 'Mahsulot', ru: 'Продукт', en: 'Product' } },
  { type: 'service_interest', label: 'Xizmat qiziqishi', icon: 'briefcase', category: 'business', defaultLabel: { uz: 'Xizmat', ru: 'Услуга', en: 'Service' } },
  { type: 'budget_range', label: 'Byudjet', icon: 'dollar-sign', category: 'business', defaultLabel: { uz: 'Byudjet', ru: 'Бюджет', en: 'Budget' } },
  { type: 'contact_preference', label: 'Aloqa usuli', icon: 'phone-call', category: 'contact', defaultLabel: { uz: 'Aloqa usuli', ru: 'Способ связи', en: 'Contact preference' } },
  { type: 'consent', label: 'Rozilik', icon: 'shield', category: 'consent', defaultLabel: { uz: 'Marketing roziligi', ru: 'Маркетинговое согласие', en: 'Marketing consent' } },
];

export function getFieldType(type: string) {
  return FORM_FIELD_TYPES.find(f => f.type === type);
}
