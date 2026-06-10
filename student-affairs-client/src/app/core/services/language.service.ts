import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly currentLang = signal<'en' | 'ar'>('en');

  constructor() {
    const savedLang = localStorage.getItem('lang') as 'en' | 'ar';
    if (savedLang) {
      this.currentLang.set(savedLang);
      document.documentElement.dir = savedLang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = savedLang;
    }
  }

  toggleLang(): void {
    const newLang = this.currentLang() === 'en' ? 'ar' : 'en';
    this.currentLang.set(newLang);
    localStorage.setItem('lang', newLang);
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLang;
  }

  isArabic(): boolean {
    return this.currentLang() === 'ar';
  }
}
