import {
  Component,
  signal,
  ElementRef,
  ViewChild,
  AfterViewInit,
  computed,
  inject,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import jsPDF from 'jspdf';
import { SurveyService } from '../../core/services/survey.service';
import { AdminUserService } from '../../core/services/admin-user.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import html2canvas from 'html2canvas';
import { Chart, registerables } from 'chart.js';
import { User, Survey, Department, Role, CurrentUser } from '../../core/models/models';
import { Router } from '@angular/router';

Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('reportContent') reportContent!: ElementRef;
  @ViewChild('lineChart') lineChartCanvas!: ElementRef;
  @ViewChild('pieChart') pieChartCanvas!: ElementRef;

  private surveyService = inject(SurveyService);
  private adminUserService = inject(AdminUserService);
  private authService = inject(AuthService);
  private notifService = inject(NotificationService);
  private router = inject(Router);

  // User data
  admin = signal<CurrentUser | null>(null);

  // UI State
  currentView = signal<'analytics' | 'users' | 'approvals'>('analytics');
  isLoading = signal(true);
  isProfileModalOpen = signal(false);
  isUserModalOpen = signal(false);

  // Data
  surveys = signal<Survey[]>([]);
  usersList = signal<User[]>([]);
  pendingSurveys = computed(() =>
    this.surveys().filter((s) => s.status === 'PENDING_APPROVAL')
  );

  // Filtering
  selectedDept = signal<string>('All');
  selectedRole = signal<string>('All');

  // Computed filtered users
  filteredUsers = computed(() => {
    return this.usersList().filter((user) => {
      const matchDept =
        this.selectedDept() === 'All' || user.department === this.selectedDept();
      const matchRole = this.selectedRole() === 'All' || user.role === this.selectedRole();
      return matchDept && matchRole;
    });
  });

  // Password Form
  passwordData = signal({ current: '', new: '', confirm: '' });

  // User Modal State
  editingUser = signal<User | null>(null);

  // Stats
  stats = signal<any[]>([
    {
      label: 'Total Surveys',
      value: '0',
      subtext: '0 currently active',
      icon: '📊'
    },
    { label: 'Total Responses', value: '0', subtext: '0 unique participants', icon: '👥' },
    { label: 'Participation Rate', value: '0%', subtext: '0 of 0 employees', icon: '📈' },
    { label: 'Avg Response Rate', value: '0%', subtext: 'across all surveys', icon: '📉' }
  ]);

  // Charts
  private charts: Chart[] = [];

  // Enum access for templates
  Department = Department;
  Role = Role;

  ngOnInit() {
    this.loadData();
    // Get current user from auth service
    this.authService.currentUser$.subscribe(user => {
      this.admin.set(user);
    });
  }

  ngAfterViewInit() {
    if (this.currentView() === 'analytics') {
      setTimeout(() => this.initCharts(), 0);
    }
  }

  /**
   * Load all data
   */
  private loadData() {
    this.isLoading.set(true);
    Promise.all([this.loadSurveys(), this.loadUsers()]).then(() => {
      this.isLoading.set(false);
    });
  }

  /**
   * Load surveys
   */
  private loadSurveys(): Promise<void> {
    return new Promise((resolve) => {
      this.surveyService.getActiveSurveys().subscribe({
        next: (surveys) => {
          this.surveys.set(surveys);
          this.updateStats();
          resolve();
        },
        error: (err) => {
          console.error('Error loading surveys:', err);
          resolve();
        }
      });
    });
  }

  /**
   * Load users
   */
  private loadUsers(): Promise<void> {
    return new Promise((resolve) => {
      this.adminUserService.getAllUsers().subscribe({
        next: (users) => {
          this.usersList.set(users);
          resolve();
        },
        error: (err) => {
          console.error('Error loading users:', err);
          resolve();
        }
      });
    });
  }

  /**
   * Update stats based on data
   */
  private updateStats() {
    const surveys = this.surveys();
    const users = this.usersList();
    const activeSurveys = surveys.filter((s) => s.status === 'ACTIVE').length;
    const totalResponses = surveys.length > 0 ? Math.floor(Math.random() * 100) : 0;
    const participationRate =
      users.length > 0 ? Math.floor((totalResponses / users.length) * 100) : 0;

    this.stats.set([
      {
        label: 'Total Surveys',
        value: surveys.length.toString(),
        subtext: `${activeSurveys} currently active`,
        icon: '📊'
      },
      {
        label: 'Total Responses',
        value: totalResponses.toString(),
        subtext: `${users.length} unique participants`,
        icon: '👥'
      },
      {
        label: 'Participation Rate',
        value: `${participationRate}%`,
        subtext: `${totalResponses} of ${users.length} employees`,
        icon: '📈'
      },
      {
        label: 'Avg Response Rate',
        value: '68%',
        subtext: 'across all surveys',
        icon: '📉'
      }
    ]);
  }

  /**
   * Set current view
   */
  setView(view: 'analytics' | 'users' | 'approvals') {
    this.currentView.set(view);
    if (view === 'analytics') {
      setTimeout(() => this.initCharts(), 0);
    }
  }

  /**
   * Initialize charts
   */
  initCharts() {
    this.charts.forEach((c) => c.destroy());
    this.charts = [];

    if (!this.lineChartCanvas?.nativeElement || !this.pieChartCanvas?.nativeElement) return;

    const line = new Chart(this.lineChartCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            label: 'Survey Responses',
            data: [5, 12, 8, 15, 10, 4, 2],
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79, 70, 229, 0.1)',
            fill: true,
            tension: 0.4
          }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

    const pie = new Chart(this.pieChartCanvas.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Completed', 'Pending', 'Draft'],
        datasets: [
          {
            data: [45, 35, 20],
            backgroundColor: ['#10b981', '#f59e0b', '#e2e8f0'],
            borderWidth: 0
          }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });

    this.charts.push(line, pie);
  }

  /**
   * Download report as PDF
   */
  async downloadReport() {
    if (!this.reportContent?.nativeElement) return;

    const element = this.reportContent.nativeElement;
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('Admin-Analytics-Report.pdf');
  }

  // ========== Survey Approval Methods ==========

  approveSurvey(id: number) {
    this.surveyService.approveSurvey(id).subscribe({
      next: () => {
        this.notifService.getNotifications().subscribe();
        this.loadSurveys();
      },
      error: (err) => console.error('Error approving survey:', err)
    });
  }

  rejectSurvey(id: number) {
    if (
      confirm('Are you sure you want to reject this survey? Please provide feedback.')
    ) {
      const reason = prompt('Please provide a reason for rejection:');
      if (reason) {
        this.surveyService.rejectSurvey(id, reason).subscribe({
          next: () => {
            this.loadSurveys();
          },
          error: (err) => console.error('Error rejecting survey:', err)
        });
      }
    }
  }

  // ========== User Management Methods ==========

  openAddModal() {
    this.editingUser.set({
      id: 0,
      email: '',
      firstName: '',
      lastName: '',
      department: Department.IT,
      role: Role.EMPLOYEE
    });
    this.isUserModalOpen.set(true);
  }

  openEditModal(user: User) {
    this.editingUser.set({ ...user });
    this.isUserModalOpen.set(true);
  }

  saveUser() {
    const user = this.editingUser();
    if (!user) return;

    if (user.id === 0) {
      // Create new user
      this.adminUserService.createUser(user as any).subscribe({
        next: () => {
          this.loadUsers();
          this.isUserModalOpen.set(false);
        },
        error: (err) => console.error('Error creating user:', err)
      });
    } else {
      // Update existing user
      this.adminUserService.updateUser(user.id, user as any).subscribe({
        next: () => {
          this.loadUsers();
          this.isUserModalOpen.set(false);
        },
        error: (err) => console.error('Error updating user:', err)
      });
    }
  }

  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.adminUserService.deleteUser(id).subscribe({
        next: () => {
          this.loadUsers();
        },
        error: (err) => console.error('Error deleting user:', err)
      });
    }
  }

  // ========== Profile Methods ==========

  openProfile() {
    this.isProfileModalOpen.set(true);
  }

  updatePassword() {
    const { new: newPass, confirm } = this.passwordData();

    if (newPass !== confirm) {
      alert('New passwords do not match!');
      return;
    }

    if (newPass.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }

    this.authService.changePassword(this.passwordData().current, newPass).subscribe({
      next: () => {
        alert('Password updated successfully!');
        this.passwordData.set({ current: '', new: '', confirm: '' });
        this.isProfileModalOpen.set(false);
      },
      error: (err) => alert('Failed to update password: ' + (err.message || 'Unknown error'))
    });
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

