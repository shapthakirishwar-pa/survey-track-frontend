import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  loginForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal('');

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');

      const credentials = this.loginForm.value;

      this.authService.login(credentials).subscribe({
        next: (response) => {
          // Load user data
          this.authService.loadCurrentUser().subscribe({
            next: () => {
              // Redirect based on role
              const redirectUrl = sessionStorage.getItem('redirectUrl');
              sessionStorage.removeItem('redirectUrl');

              if (redirectUrl) {
                this.router.navigateByUrl(redirectUrl);
              } else {
                // Default redirect based on role
                const role = this.authService.getUserRole();
                switch (role) {
                  case 'MANAGER':
                  case 'ADMIN':
                    this.router.navigate(['/manager-dashboard']);
                    break;
                  default:
                    this.router.navigate(['/dashboard']);
                }
              }
              this.isLoading.set(false);
            },
            error: (err) => {
              this.errorMessage.set('Failed to load user data');
              this.isLoading.set(false);
            }
          });
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(err.message || 'Invalid credentials');
          this.loginForm.reset();
        }
      });
    }
  }
}
