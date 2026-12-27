import { Component, input, output, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

export interface ColumnDef {
  key: string;
  header: string;
  type?: 'text' | 'number' | 'date' | 'time' | 'currency' | 'status' | 'actions';
  format?: (value: any) => string;
  width?: string;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, FormsModule, StatusBadgeComponent],
  template: `
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h5 class="mb-0">{{ title() }}</h5>
        <div class="d-flex gap-2">
          @if (searchable()) {
            <input type="text" class="form-control search-box" [(ngModel)]="searchTerm" placeholder="Search..." (ngModelChange)="onSearchChange($event)">
          }
        </div>
      </div>
      <div class="card-body p-0">
        @if (loading()) {
          <div class="d-flex justify-content-center p-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>
        } @else if (data().length === 0) {
          <div class="text-center p-5 text-muted">
            No records found
          </div>
        } @else {
          <div class="table-responsive">
            <table class="table table-striped table-hover mb-0">
              <thead>
                <tr>
                  @for (col of columns(); track col.key) {
                    <th [style.width]="col.width">{{ col.header }}</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of data(); track row.id ?? row[idKey()]) {
                  <tr>
                    @for (col of columns(); track col.key) {
                      <td>
                        @switch (col.type) {
                          @case ('currency') {
                            {{ formatCurrency(row[col.key]) }}
                          }
                          @case ('date') {
                            {{ formatDate(row[col.key]) }}
                          }
                          @case ('time') {
                            {{ formatTime(row[col.key]) }}
                          }
                          @case ('status') {
                            <app-status-badge [status]="row[col.key]" [type]="statusType()" />
                          }
                          @case ('actions') {
                            <div class="btn-group btn-group-sm">
                              @if (showDetails()) {
                                <button class="btn btn-outline-secondary" (click)="onDetails(row)" title="Details">
                                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
                                </button>
                              }
                              @if (showEdit()) {
                                <button class="btn btn-outline-primary" (click)="onEdit(row)" title="Edit">
                                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                                </button>
                              }
                              @if (showDelete()) {
                                <button class="btn btn-outline-danger" (click)="onDelete(row)" title="Delete">
                                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                                </button>
                              }
                            </div>
                          }
                          @default {
                            {{ col.format ? col.format(row[col.key]) : row[col.key] }}
                          }
                        }
                      </td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
          @if (paginationEnabled()) {
            <div class="card-footer d-flex justify-content-between align-items-center">
              <div class="text-muted small">
                Showing {{ (page() - 1) * pageSize() + 1 }} to {{ Math.min(page() * pageSize(), totalItems()) }} of {{ totalItems() }} entries
              </div>
              <nav>
                <ul class="pagination pagination-sm mb-0">
                  <li class="page-item" [class.disabled]="page() === 1">
                    <button class="page-link" (click)="onPageChange(page() - 1)">Previous</button>
                  </li>
                  @for (p of pages(); track p) {
                    <li class="page-item" [class.active]="p === page()">
                      <button class="page-link" (click)="onPageChange(p)">{{ p }}</button>
                    </li>
                  }
                  <li class="page-item" [class.disabled]="page() === totalPages()">
                    <button class="page-link" (click)="onPageChange(page() + 1)">Next</button>
                  </li>
                </ul>
              </nav>
            </div>
          }
        }
      </div>
    </div>
  `
})
export class DataTableComponent {
  title = input('Data Table');
  columns = input.required<ColumnDef[]>();
  data = input.required<any[]>();
  loading = input(false);
  searchable = input(false);
  paginationEnabled = input(false);
  pageSize = input(10);
  showDetails = input(false);
  showEdit = input(false);
  showDelete = input(false);
  idKey = input('id');
  statusType = input<'reservation' | 'table' | 'item'>('reservation');

  searchTerm = model('');
  page = model(1);
  totalItems = input(0);

  details = output<any>();
  edit = output<any>();
  delete = output<any>();
  searchChange = output<string>();
  pageChange = output<number>();

  Math = Math;

  onDetails(row: any): void {
    this.details.emit(row);
  }

  onEdit(row: any): void {
    this.edit.emit(row);
  }

  onDelete(row: any): void {
    this.delete.emit(row);
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
    this.page.set(1);
    this.searchChange.emit(term);
  }

  onPageChange(p: number): void {
    if (p >= 1 && p <= this.totalPages()) {
      this.page.set(p);
      this.pageChange.emit(p);
    }
  }

  totalPages(): number {
    return Math.ceil(this.totalItems() / this.pageSize());
  }

  pages(): number[] {
    const total = this.totalPages();
    const current = this.page();
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, current - Math.floor(maxVisible / 2));
    let end = Math.min(total, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  formatCurrency(value: number | null | undefined): string {
    if (value === null || value === undefined) return 'Set price';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
  }

  formatDate(value: string): string {
    if (!value) return '';
    return new Date(value).toLocaleDateString();
  }

  formatTime(value: string): string {
    if (!value) return '';
    // Handle time strings like "14:30:00"
    const parts = value.split(':');
    if (parts.length >= 2) {
      const hour = parseInt(parts[0]!, 10);
      const minute = parts[1];
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minute} ${ampm}`;
    }
    return value;
  }
}