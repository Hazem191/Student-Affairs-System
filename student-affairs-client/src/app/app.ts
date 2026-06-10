import { Component, signal, computed, effect, HostListener } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { LanguageService } from './core/services/language.service';
import { NotificationService } from './core/services/notification.service';
import { ThemeService } from './core/services/theme.service';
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

  constructor(
    public auth: AuthService,
    public lang: LanguageService,
    public notif: NotificationService,
    public theme: ThemeService,
    private router: Router
  ) {
    // Reactively start/stop notification polling when login state changes
    effect(() => {
      if (this.auth.isLoggedIn()) {
        this.notif.startPolling();
      } else {
        this.notif.clear();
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
    this.lang.toggleLang();
  }

  logout(): void {
    this.notif.clear();
    this.auth.logout();
  }

  getInitials(): string {
    const name = this.auth.user()?.fullName || '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  toggleNotifications(): void {
    this.notif.toggleNotifications();
  }

  markAsRead(n: Notification): void {
    this.notif.markAsRead(n);
  }

  markAllAsRead(): void {
    this.notif.markAllAsRead();
  }

  // Close notifications dropdown when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.notif.showNotifications()) {
      const target = event.target as HTMLElement;
      if (!target.closest('.notifications-dropdown') && !target.closest('.notification-bell-btn')) {
        this.notif.closeNotifications();
      }
    }
  }
}
