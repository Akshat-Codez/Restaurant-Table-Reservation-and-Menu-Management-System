import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReservationService } from '../../services/reservation.service';
import { DiningTableService } from '../../services/dining-table.service';
import { MenuItemService } from '../../services/menu-item.service';
import { CustomerService } from '../../services/customer.service';
import { Reservation } from '../../models/reservation.model';
import { DiningTable } from '../../models/dining-table.model';
import { MenuItem } from '../../models/menu-item.model';
import { Customer } from '../../models/customer.model';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Dashboard</h1>
          <p class="text-muted mb-0">Overview of today's reservations and system status</p>
        </div>
      </div>

      <div class="container">
        @if (errorMessage) {
          <div class="alert alert-danger alert-dismissible fade show" role="alert">
            {{ errorMessage }}
            <button type="button" class="btn-close" (click)="errorMessage = ''"></button>
          </div>
        }

        <!-- Stats Cards -->
        <div class="row g-4 mb-4">
          <div class="col-md-3">
            <div class="card">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                  <div>
                    <p class="text-muted mb-1 small">Today's Reservations</p>
                    <h2 class="mb-0">{{ todayReservations?.length || 0 }}</h2>
                  </div>
                  <div class="bg-primary bg-opacity-10 p-3 rounded">
                    <svg width="24" height="24" fill="var(--primary)" viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-md-3">
            <div class="card">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                  <div>
                    <p class="text-muted mb-1 small">Occupied Tables</p>
                    <h2 class="mb-0">{{ occupiedTables }}</h2>
                  </div>
                  <div class="bg-success bg-opacity-10 p-3 rounded">
                    <svg width="24" height="24" fill="var(--success)" viewBox="0 0 24 24"><path d="M4 18h16c.55 0 1-.45 1-1V5c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v12c0 .55.45 1 1 1zm0-14h16v12H4V4z"/></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-md-3">
            <div class="card">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                  <div>
                    <p class="text-muted mb-1 small">Total Customers</p>
                    <h2 class="mb-0">{{ totalCustomers }}</h2>
                  </div>
                  <div class="bg-info bg-opacity-10 p-3 rounded">
                    <svg width="24" height="24" fill="var(--info)" viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-md-3">
            <div class="card">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                  <div>
                    <p class="text-muted mb-1 small">Menu Items</p>
                    <h2 class="mb-0">{{ totalMenuItems }}</h2>
                  </div>
                  <div class="bg-warning bg-opacity-10 p-3 rounded">
                    <svg width="24" height="24" fill="var(--warning)" viewBox="0 0 24 24"><path d="M8.1 13.34l2.83-2.83L3.91 3.5c-1.56 1.56-1.56 4.09 0 5.66l4.19 4.18zm6.78-1.81c1.53.71 3.68.21 5.27-1.38 1.91-1.91 2.28-4.69.81-6.12-1.46-1.46-4.23-1.1-6.12.81-1.59 1.59-2.09 3.74-1.38 5.27L3.7 19.87l1.41 1.41L12 14.41l6.88 6.88 1.41-1.41L13.41 13l1.47-1.47z"/></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Today's Reservations & Table Status -->
        <div class="row g-4">
          <div class="col-lg-8">
            <div class="card">
              <div class="card-header d-flex justify-content-between align-items-center">
                <h5 class="mb-0">Today's Reservations</h5>
                <a routerLink="/reservations" class="btn btn-sm btn-outline-primary">View All</a>
              </div>
              <div class="card-body p-0">
                @if (loadingReservations) {
                  <div class="d-flex justify-content-center p-5">
                    <div class="spinner-border text-primary"></div>
                  </div>
                } @else if (todayReservations?.length === 0) {
                  <div class="text-center p-5 text-muted">
                    No reservations for today
                  </div>
                } @else {
                  <div class="table-responsive">
                    <table class="table table-striped table-hover mb-0">
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>Customer</th>
                          <th>Table</th>
                          <th>Guests</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        @for (res of todayReservations; track res.reservationId) {
                          <tr>
                            <td>{{ formatTime(res.startTime) }} - {{ formatTime(res.endTime) }}</td>
                            <td>{{ res.customerName || ('Customer #' + res.customerId) }}</td>
                            <td>{{ res.tableNumber || ('Table #' + res.tableId) }}</td>
                            <td>{{ res.guestCount }}</td>
                            <td><app-status-badge [status]="res.status" type="reservation" /></td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                }
              </div>
            </div>
          </div>

          <div class="col-lg-4">
            <div class="card h-100">
              <div class="card-header d-flex justify-content-between align-items-center">
                <h5 class="mb-0">Table Status</h5>
                <a routerLink="/dining-tables" class="btn btn-sm btn-outline-primary">Manage</a>
              </div>
              <div class="card-body p-0">
                @if (loadingTables) {
                  <div class="d-flex justify-content-center p-5">
                    <div class="spinner-border text-primary"></div>
                  </div>
                } @else {
                  <div class="table-responsive">
                    <table class="table table-striped table-hover mb-0">
                      <thead>
                        <tr>
                          <th>Table</th>
                          <th>Capacity</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        @for (table of tables; track table.tableId) {
                          <tr>
                            <td>{{ table.tableNumber }}</td>
                            <td>{{ table.seatingCapacity }}</td>
                            <td><app-status-badge [status]="table.tableStatus" type="table" /></td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private reservationService = inject(ReservationService);
  private diningTableService = inject(DiningTableService);
  private menuItemService = inject(MenuItemService);
  private customerService = inject(CustomerService);

  todayReservations: Reservation[] = [];
  tables: DiningTable[] = [];
  totalCustomers = 0;
  totalMenuItems = 0;
  occupiedTables = 0;
  loadingReservations = false;
  loadingTables = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    const today = new Date().toISOString().split('T')[0]!;

    this.loadingReservations = true;
    this.reservationService.getByDate(today).subscribe({
      next: (reservations) => {
        this.todayReservations = reservations;
        this.loadingReservations = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loadingReservations = false;
      }
    });

    this.loadingTables = true;
    this.diningTableService.getAll().subscribe({
      next: (tables) => {
        this.tables = tables;
        this.occupiedTables = tables.filter(t => t.tableStatus === 'OCCUPIED' || t.tableStatus === 'RESERVED').length;
        this.loadingTables = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loadingTables = false;
      }
    });

    this.customerService.getAll().subscribe({
      next: (customers) => this.totalCustomers = customers.length,
      error: () => {}
    });

    this.menuItemService.getAll().subscribe({
      next: (items) => this.totalMenuItems = items.length,
      error: () => {}
    });
  }

  formatTime(time: string): string {
    if (!time) return '';
    const parts = time.split(':');
    if (parts.length >= 2) {
      const hour = parseInt(parts[0]!, 10);
      const minute = parts[1];
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minute} ${ampm}`;
    }
    return time;
  }
}