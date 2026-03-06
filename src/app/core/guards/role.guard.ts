import { Injectable, inject } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  UrlTree
} from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Role } from '../models/models';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  private authService = inject(AuthService);
  private router = inject(Router);

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    // Get required roles from route data
    const requiredRoles: Role[] = route.data['roles'] || [];

    if (requiredRoles.length === 0) {
      // No specific role required, just check authentication
      return this.authService.isAuthenticated();
    }

    // Check if user has one of the required roles
    if (this.authService.hasAnyRole(requiredRoles)) {
      return true;
    }

    // User doesn't have required role
    console.warn('Access denied - Insufficient permissions');
    this.router.navigate(['/unauthorized']);
    return false;
  }
}
