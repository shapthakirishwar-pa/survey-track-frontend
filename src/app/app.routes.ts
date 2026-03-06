import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { EmployeeDashboardComponent } from './components/employee-dashboard/employee-dashboard.component';
import { ManagerDashboardComponent } from './components/manager-dashboard/manager-dashboard.component';
import { CreateSurveyComponent } from './components/create-survey/create-survey.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { Role } from './core/models/models';

export const routes: Routes = [
  // Public routes
  { path: '', component: LoginComponent },

  // Protected routes - Employee
  {
    path: 'dashboard',
    component: EmployeeDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.EMPLOYEE, Role.MANAGER, Role.ADMIN] }
  },

  // Protected routes - Manager
  {
    path: 'manager-dashboard',
    component: ManagerDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.MANAGER, Role.ADMIN] }
  },
  {
    path: 'create-survey',
    component: CreateSurveyComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.MANAGER, Role.ADMIN] }
  },

  // Protected routes - Admin
  {
    path: 'admin-dashboard',
    component: AdminDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [Role.ADMIN] }
  },

  // Wildcard route
  { path: '**', redirectTo: '' }
];