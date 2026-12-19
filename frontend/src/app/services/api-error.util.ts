import { HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';

export function handleApiError(err: unknown): Observable<never> {
  let message = 'An unexpected error occurred. Please try again.';
  if (err instanceof HttpErrorResponse) {
    if (err.error && typeof err.error === 'object' && typeof err.error.message === 'string') {
      message = err.error.message;
    } else if (typeof err.error === 'string' && err.error.trim().length > 0) {
      message = err.error;
    } else if (err.status === 0) {
      message = 'Cannot connect to the backend server. Ensure Spring Boot is running on port 8080.';
    } else {
      message = err.message || `HTTP ${err.status}`;
    }
  } else if (err instanceof Error) {
    message = err.message;
  }
  return throwError(() => new Error(message));
}
