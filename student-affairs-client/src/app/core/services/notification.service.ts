import { Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { Notification } from '../models/models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly notifications = signal<Notification[]>([]);
  readonly unreadCount = signal<number>(0);
  readonly showNotifications = signal<boolean>(false);

  private pollingInterval: any = null;

  constructor(private api: ApiService, private auth: AuthService) { }

  /**
   * Start polling for notifications from the backend.
   */
  startPolling(): void {
    this.loadNotifications();
    this.stopPolling();
    this.pollingInterval = setInterval(() => {
      if (this.auth.isLoggedIn()) {
        this.loadNotifications();
      }
    }, 30000);
  }

  stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  /**
   * Load notifications from the backend API.
   * Only calls getNotifications (not getUnreadCount separately)
   * to avoid triggering CheckAndNotifyAtRiskStudentsAsync twice.
   */
  loadNotifications(): void {
    if (!this.auth.isLoggedIn()) return;

    this.api.getNotifications({ pageNumber: 1, pageSize: 10 }).subscribe({
      next: (res) => {
        this.notifications.set(res.items);
        // Compute unread count locally from the fetched notifications
        const unread = res.items.filter(n => !n.isRead).length;
        this.unreadCount.set(unread);
      },
      error: () => { }
    });
  }

  toggleNotifications(): void {
    this.showNotifications.update(v => !v);
    if (this.showNotifications()) {
      this.loadNotifications();
    }
  }

  closeNotifications(): void {
    this.showNotifications.set(false);
  }

  /**
   * Mark a single notification as read.
   * Updates local state immediately, then syncs with backend.
   */
  markAsRead(n: Notification): void {
    if (n.isRead) return;

    // Update local state immediately (optimistic update)
    const updated = this.notifications().map(notif =>
      notif.id === n.id ? { ...notif, isRead: true } : notif
    );
    this.notifications.set(updated);
    this.unreadCount.update(count => Math.max(0, count - 1));

    // Sync with backend (don't re-fetch to avoid creating new notifications)
    this.api.markAsRead(n.id).subscribe({
      error: () => {
        // Revert on error
        this.notifications.set(this.notifications().map(notif =>
          notif.id === n.id ? { ...notif, isRead: false } : notif
        ));
        this.unreadCount.update(count => count + 1);
      }
    });
  }

  /**
   * Mark all notifications as read.
   * Updates local state immediately, then syncs with backend.
   */
  markAllAsRead(): void {
    const currentNotifications = this.notifications();
    const previousUnread = currentNotifications.filter(n => !n.isRead).length;

    if (previousUnread === 0) return;

    // Update local state immediately (optimistic update)
    const allRead = currentNotifications.map(n => ({ ...n, isRead: true }));
    this.notifications.set(allRead);
    this.unreadCount.set(0);

    // Sync with backend (don't re-fetch to avoid creating new notifications)
    this.api.markAllAsRead().subscribe({
      error: () => {
        // Revert on error
        this.notifications.set(currentNotifications);
        this.unreadCount.set(previousUnread);
      }
    });
  }

  /**
   * Refresh notifications after attendance/grade changes.
   */
  notifyAttendanceSaved(courseName: string, studentCount: number, date: string): void {
    setTimeout(() => this.loadNotifications(), 1500);
  }

  notifyGradeSaved(studentName: string, courseName: string, gradeType: string, score: number, maxScore: number): void {
    setTimeout(() => this.loadNotifications(), 1500);
  }

  notifyGradeDeleted(studentName: string): void {
    setTimeout(() => this.loadNotifications(), 1500);
  }

  /**
   * Clear all state on logout.
   */
  clear(): void {
    this.stopPolling();
    this.notifications.set([]);
    this.unreadCount.set(0);
    this.showNotifications.set(false);
  }
}
