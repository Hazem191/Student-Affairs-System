import { Component, signal, computed, effect } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { ApiService } from './core/services/api.service';
import { Notification } from './core/models/models';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  sidebarOpen = signal(false);
  currentLang = signal<'en' | 'ar'>('en');

  notifications = signal<Notification[]>([]);
  unreadCount = signal<number>(0);
  showNotifications = signal<boolean>(false);

  constructor(public auth: AuthService, private api: ApiService, private router: Router) {
    const savedLang = localStorage.getItem('lang') as 'en' | 'ar';
    if (savedLang) this.currentLang.set(savedLang);

    // Reactively load notifications when logged in
    effect(() => {
      if (this.auth.isLoggedIn()) {
        this.loadNotifications();
      } else {
        this.unreadCount.set(0);
        this.notifications.set([]);
      }
    });
  }

  get isAuthPage(): boolean {
    const url = this.router.url;
    return url === '/login' || url === '/register' || url === '/landing' || url === '/';
  }

  toggleSidebar(): void {
    this.sidebarOpen.update(v => !v);
  }

  toggleLang(): void {
    const newLang = this.currentLang() === 'en' ? 'ar' : 'en';
    this.currentLang.set(newLang);
    localStorage.setItem('lang', newLang);
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLang;
  }

  logout(): void {
    this.auth.logout();
  }

  getInitials(): string {
    const name = this.auth.user()?.fullName || '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  loadNotifications(): void {
    if (!this.auth.isLoggedIn()) return;
    this.api.getUnreadCount().subscribe(res => {
      this.unreadCount.set(res.data || 0);
    });
    this.api.getNotifications({ pageNumber: 1, pageSize: 5 }).subscribe(res => {
      this.notifications.set(res.items);
    });
  }

  toggleNotifications(): void {
    this.showNotifications.update(v => !v);
    if (this.showNotifications()) {
      this.loadNotifications();
    }
  }

  markAsRead(n: Notification): void {
    if (n.isRead) return;
    this.api.markAsRead(n.id).subscribe(() => {
      this.loadNotifications();
    });
  }

  markAllAsRead(): void {
    this.api.markAllAsRead().subscribe(() => {
      this.loadNotifications();
    });
  }
}
