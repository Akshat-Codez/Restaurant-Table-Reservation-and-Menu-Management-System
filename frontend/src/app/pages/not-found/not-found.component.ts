import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-6">
          <div class="card text-center p-4">
            <div class="card-body">
              <h1 class="display-4 fw-bold text-primary mb-2">404</h1>
              <h4 class="mb-3">Page Not Found</h4>
              <p class="text-muted mb-3">
                The page <code>{{ currentUrl }}</code> does not exist in <strong>The Cozy Corner</strong>.
              </p>
              <a routerLink="/dashboard" class="btn btn-primary">Back to Dashboard</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NotFoundComponent {
  private router = inject(Router);
  currentUrl = this.router.url;
}
