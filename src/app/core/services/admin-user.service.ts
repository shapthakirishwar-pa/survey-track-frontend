import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, CreateUserRequest, UpdateUserRequest, Department, Role } from '../models/models';

const API_URL = 'http://localhost:8081/api';

@Injectable({ providedIn: 'root' })
export class AdminUserService {
  private http = inject(HttpClient);

  /**
   * Create a new user
   */
  createUser(user: CreateUserRequest): Observable<User> {
    return this.http.post<User>(`${API_URL}/admin/users`, user);
  }

  /**
   * Get all users
   */
  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${API_URL}/admin/users`);
  }

  /**
   * Get user by ID
   */
  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${API_URL}/admin/users/${id}`);
  }

  /**
   * Update user department
   */
  updateUserDepartment(id: number, department: Department): Observable<User> {
    return this.http.patch<User>(`${API_URL}/admin/users/${id}/department`, {
      department
    });
  }

  /**
   * Update user role
   */
  updateUserRole(id: number, role: Role): Observable<User> {
    return this.http.patch<User>(`${API_URL}/admin/users/${id}/role`, { role });
  }

  /**
   * Get users by department
   */
  getUsersByDepartment(department: Department): Observable<User[]> {
    return this.http.get<User[]>(
      `${API_URL}/admin/users/department/${department}`
    );
  }

  /**
   * Get users by role
   */
  getUsersByRole(role: Role): Observable<User[]> {
    return this.http.get<User[]>(`${API_URL}/admin/users/role/${role}`);
  }

  /**
   * Delete user
   */
  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${API_URL}/admin/users/${id}`);
  }

  /**
   * Update user
   */
  updateUser(id: number, updates: UpdateUserRequest): Observable<User> {
    return this.http.patch<User>(`${API_URL}/admin/users/${id}`, updates);
  }
}
