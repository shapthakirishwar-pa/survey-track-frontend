import { Injectable, inject } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'An unknown error occurred';

        if (error.error instanceof ErrorEvent) {
          // Client-side error
          errorMessage = `Error: ${error.error.message}`;
        } else {
          // Server-side error
          if (error.status === 0) {
            errorMessage = 'Unable to connect to the server';
          } else if (error.status === 401) {
            errorMessage = 'Unauthorized - Please log in again';
          } else if (error.status === 403) {
            errorMessage = 'Forbidden - You do not have permission to access this resource';
          } else if (error.status === 404) {
            errorMessage = 'Not Found - The requested resource does not exist';
          } else if (error.status === 500) {
            errorMessage = 'Server Error - Please try again later';
          } else if (error.error?.message) {
            errorMessage = error.error.message;
          } else {
            errorMessage = `Error: ${error.status} ${error.statusText}`;
          }
        }

        console.error('HTTP Error:', errorMessage, error);

        return throwError(() => ({
          status: error.status,
          message: errorMessage,
          error: error.error
        }));
      })
    );
  }
}
