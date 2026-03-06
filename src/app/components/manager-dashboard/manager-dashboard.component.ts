import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SurveyService } from '../../core/services/survey.service';
import { NotificationService } from '../../core/services/notification.service';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { Survey, CurrentUser } from '../../core/models/models';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manager-dashboard.component.html'
})
export class ManagerDashboardComponent implements OnInit {
  private surveyService = inject(SurveyService);
  private router = inject(Router);
  private notifService = inject(NotificationService);
  private authService = inject(AuthService);

  // User data
  currentUser = signal<CurrentUser | null>(null);

  // UI State
  isProfileOpen = signal(false);
  isLoading = signal(true);
  surveys = signal<Survey[]>([]);
  stats = signal<any[]>([
    { label: 'Total Surveys', value: '0', subtext: '0 active', icon: '📋' },
    { label: 'Total Responses', value: '0', subtext: 'across all surveys', icon: '👥' },
    { label: 'Avg Response Rate', value: '0%', subtext: 'participation rate', icon: '📈' },
    { label: 'Active Surveys', value: '0', subtext: 'collecting responses', icon: '📊' }
  ]);

  // Password Form State
  passwordData = signal({
    current: '',
    new: '',
    confirm: ''
  });

  ngOnInit() {
    // Get current user from auth service
    this.authService.currentUser$.subscribe(user => {
      this.currentUser.set(user);
    });
    this.loadSurveys();
  }

  /**
   * Load surveys created by this manager
   */
  private loadSurveys() {
    this.isLoading.set(true);
    this.surveyService.getActiveSurveys().subscribe({
      next: (surveys) => {
        this.surveys.set(surveys);
        this.updateStats(surveys);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading surveys:', err);
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Update stats based on surveys
   */
  private updateStats(surveys: Survey[]) {
    const activeSurveys = surveys.filter((s) => s.status === 'ACTIVE').length;
    const totalResponses = surveys.reduce(
      (sum, s) => sum + (s.questionsCount || 0),
      0
    );
    const avgRate = surveys.length > 0 ? Math.round((totalResponses / (surveys.length * 10)) * 100) : 0;

    this.stats.set([
      {
        label: 'Total Surveys',
        value: surveys.length.toString(),
        subtext: `${activeSurveys} active`,
        icon: '📋'
      },
      {
        label: 'Total Responses',
        value: totalResponses.toString(),
        subtext: 'across all surveys',
        icon: '👥'
      },
      {
        label: 'Avg Response Rate',
        value: `${avgRate}%`,
        subtext: 'participation rate',
        icon: '📈'
      },
      {
        label: 'Active Surveys',
        value: activeSurveys.toString(),
        subtext: 'collecting responses',
        icon: '📊'
      }
    ]);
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

  goToCreate() {
    this.router.navigate(['/create-survey']);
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