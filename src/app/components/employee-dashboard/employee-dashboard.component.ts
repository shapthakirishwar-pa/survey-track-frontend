import { Component, signal, inject, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SurveyService } from '../../core/services/survey.service';
import { NotificationService } from '../../core/services/notification.service';
import { AuthService } from '../../core/services/auth.service';
import { Survey, CurrentUser } from '../../core/models/models';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-dashboard.component.html'
})
export class EmployeeDashboardComponent implements OnInit {
  private surveyService = inject(SurveyService);
  private router = inject(Router);
  private notifService = inject(NotificationService);
  private authService = inject(AuthService);

  // UI State
  showNotifDropdown = signal(false);
  isProfileOpen = signal(false);
  isLoading = signal(true);
  errorMessage = signal('');

  // Surveys and notifications
  surveys = signal<Survey[]>([]);
  notifications = signal<any[]>([]);
  unreadCount = computed(() => this.notifications().filter(n => !n.isRead).length);

  // Password Form State
  passwordData = signal({
    current: '',
    new: '',
    confirm: ''
  });

  // User data
  user = signal<CurrentUser | null>(null);

  // Derived signals for filtering
  pendingSurveys = computed(() =>
    this.surveys().filter(s => !s.completed && s.status === 'ACTIVE')
  );

  completedSurveys = computed(() =>
    this.surveys().filter(s => s.completed)
  );

  ngOnInit() {
    // Get current user from auth service
    this.authService.currentUser$.subscribe(user => {
      this.user.set(user);
    });
    this.loadSurveys();
    this.loadNotifications();
  }

  /**
   * Load active surveys for employee
   */
  private loadSurveys() {
    this.isLoading.set(true);
    this.surveyService.getActiveSurveys().subscribe({
      next: (surveys) => {
        this.surveys.set(surveys);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set('Failed to load surveys');
        this.isLoading.set(false);
        console.error('Error loading surveys:', err);
      }
    });
  }

  /**
   * Load notifications for user
   */
  private loadNotifications() {
    this.notifService.getNotifications().subscribe({
      next: (notifications) => {
        this.notifications.set(notifications);
      },
      error: (err) => {
        console.error('Error loading notifications:', err);
      }
    });
  }

  toggleNotifications() {
    this.showNotifDropdown.update((v) => !v);
  }

  markAllRead() {
    this.notifService.markAllAsRead().subscribe({
      next: () => {
        const updated = this.notifications().map((n) => ({ ...n, isRead: true }));
        this.notifications.set(updated);
      },
      error: (err) => console.error('Error marking as read:', err)
    });
  }

  toggleProfile() {
    this.isProfileOpen.update((v) => !v);
  }

  updatePassword() {
    const data = this.passwordData();
    if (data.new !== data.confirm) {
      alert('New passwords do not match!');
      return;
    }
    if (data.new.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }

    this.authService.changePassword(data.current, data.new).subscribe({
      next: () => {
        alert('Password updated successfully!');
        this.passwordData.set({ current: '', new: '', confirm: '' });
        this.isProfileOpen.set(false);
      },
      error: (err) => {
        alert('Failed to update password: ' + (err.message || 'Unknown error'));
      }
    });
  }

  /**
   * Start a survey
   */
  startSurvey(id: number) {
    this.router.navigate(['/survey', id]);
  }

  /**
   * Logout
   */
  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: (err) => {
        console.error('Logout error:', err);
        this.router.navigate(['/']);
      }
    });
  }
}