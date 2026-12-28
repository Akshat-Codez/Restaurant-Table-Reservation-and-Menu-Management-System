import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PullCordLampComponent } from '../pull-cord-lamp/pull-cord-lamp.component';

const THEME_STORAGE_KEY = 'restaurant-theme';

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, PullCordLampComponent],
  template: `
    <nav class="navbar navbar-expand-lg" style="position: relative; z-index: 1030;">
      <div class="container">
        <a class="navbar-brand" routerLink="/dashboard" (click)="menuOpen = false">
          <svg class="me-2" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8.1 13.34l2.83-2.83L3.91 3.5c-1.56 1.56-1.56 4.09 0 5.66l4.19 4.18zm6.78-1.81c1.53.71 3.68.21 5.27-1.38 1.91-1.91 2.28-4.69.81-6.12-1.46-1.46-4.23-1.1-6.12.81-1.59 1.59-2.09 3.74-1.38 5.27L3.7 19.87l1.41 1.41L12 14.41l6.88 6.88 1.41-1.41L13.41 13l1.47-1.47z"/>
          </svg>
          Restaurant System
        </a>
        <div class="d-flex align-items-center gap-2 ms-auto order-lg-3">
          <div class="lamp-slot" [title]="isLight ? 'Pull cord for dark mode' : 'Pull cord for light mode'">
            <app-pull-cord-lamp
              [on]="isLight"
              shade="dome"
              bulb="clear"
              finish="auto"
              [cord]="0.75"
              [width]="56"
              [height]="104"
              [sound]="true"
              label="Pull cord to switch light or dark theme"
              (toggled)="onLampToggled($event)"
            />
          </div>
          <button class="navbar-toggler" type="button" (click)="menuOpen = !menuOpen" [attr.aria-expanded]="menuOpen" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>
        </div>
        <div class="collapse navbar-collapse order-lg-2" [class.show]="menuOpen" id="navbarNav">
          <ul class="navbar-nav ms-auto me-lg-3">
            <li class="nav-item">
              <a class="nav-link" routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" (click)="menuOpen = false">Dashboard</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/menu-categories" routerLinkActive="active" (click)="menuOpen = false">Menu Categories</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/menu-items" routerLinkActive="active" (click)="menuOpen = false">Menu Items</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/dining-tables" routerLinkActive="active" (click)="menuOpen = false">Dining Tables</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/customers" routerLinkActive="active" (click)="menuOpen = false">Customers</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/reservations" routerLinkActive="active" (click)="menuOpen = false">Reservations</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .lamp-slot {
      position: relative;
      width: 56px;
      height: 36px;
      overflow: visible;
    }
    .lamp-slot app-pull-cord-lamp {
      position: absolute;
      top: -12px;
      left: 0;
      z-index: 1050;
    }
  `]
})
export class NavBarComponent implements OnInit {
  menuOpen = false;
  isLight = false;

  ngOnInit(): void {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY);
    } catch { /* noop */ }
    this.isLight = saved === 'light';
    this.applyTheme();
  }

  onLampToggled(on: boolean): void {
    this.isLight = on;
    this.applyTheme();
    try {
      localStorage.setItem(THEME_STORAGE_KEY, this.isLight ? 'light' : 'dark');
    } catch { /* noop */ }
  }

  private applyTheme(): void {
    const root = document.documentElement;
    const theme = this.isLight ? 'light' : 'dark';
    root.setAttribute('data-theme', theme);
    root.classList.toggle('light', this.isLight);
    root.classList.toggle('dark', !this.isLight);
  }
}
