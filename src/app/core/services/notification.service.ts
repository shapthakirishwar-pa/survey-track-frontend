import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Notification } from '../models/models';

const API_URL = 'http://localhost:8081/api';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);

  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  notifications$ = this.notificationsSubject.asObservable();

  /**
   * Get all notifications for current user
   */
  getNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${API_URL}/notifications`).pipe(
      tap((notifications) => {
        this.notificationsSubject.next(notifications);
      })
    );
  }

  /**
   * Get unread notification count
   */
  getUnreadCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${API_URL}/notifications/count`);
  }

  /**
   * Mark notification as read
   */
  markAsRead(id: number): Observable<Notification> {
    return this.http.patch<Notification>(`${API_URL}/notifications/${id}/read`, {});
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead(): Observable<any> {
    return this.http.patch(`${API_URL}/notifications/read-all`, {}).pipe(
      tap(() => {
        const current = this.notificationsSubject.value;
        this.notificationsSubject.next(
          current.map((n) => ({ ...n, isRead: true }))
        );
      })
    );
  }

  /**
   * Delete notification
   */
  deleteNotification(id: number): Observable<any> {
    return this.http.delete(`${API_URL}/notifications/${id}`);
  }
}
