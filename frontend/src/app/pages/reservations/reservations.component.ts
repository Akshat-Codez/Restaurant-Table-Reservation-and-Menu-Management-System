import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ReservationService } from '../../services/reservation.service';
import { Reservation, ReservationRequest, AvailabilityCheck, AvailabilityResponse } from '../../models/reservation.model';
import { DiningTable } from '../../models/dining-table.model';
import { DataTableComponent, ColumnDef } from '../../components/data-table/data-table.component';
import { ConfirmationDialogComponent } from '../../components/confirmation-dialog/confirmation-dialog.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DataTableComponent, ConfirmationDialogComponent, StatusBadgeComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Reservations</h1>
          <p class="text-muted mb-0">Manage reservations</p>
        </div>
      </div>

      <div class="container">
        <div class="row">
          <div class="col-lg-8">
            <app-data-table
              [title]="'Reservations'"
              [columns]="columns"
              [data]="reservations()"
              [loading]="loading"
              [searchable]="true"
              [paginationEnabled]="true"
              [pageSize]="10"
              [totalItems]="totalItems"
              [showEdit]="true"
              [showDelete]="true"
              (edit)="onEdit($event)"
              (delete)="onDeleteConfirm($event)"
              (searchChange)="onSearch($event)"
              (pageChange)="onPageChange($event)"
            />
          </div>

          <div class="col-lg-4">
            <div class="card">
              <div class="card-header d-flex justify-content-between align-items-center">
                <h5 class="mb-0">{{ editingReservation ? 'Edit Reservation' : 'New Reservation' }}</h5>
                @if (editingReservation) {
                  <button class="btn btn-sm btn-outline-secondary" (click)="resetForm()">Cancel</button>
                }
              </div>
              <div class="card-body">
                <form [formGroup]="reservationForm" (ngSubmit)="onSubmit()">
                  <div class="mb-3">
                    <label for="customerName" class="form-label fw-medium">Customer Name <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="customerName" formControlName="customerName" placeholder="e.g., John Doe">
                    @if (reservationForm.get('customerName')?.invalid && reservationForm.get('customerName')?.touched) {
                      <div class="text-danger small mt-1">Customer name is required</div>
                    }
                  </div>

                  <div class="mb-3 row">
                    <div class="col-md-6">
                      <label for="partySize" class="form-label fw-medium">Party Size <span class="text-danger">*</span></label>
                      <input type="number" class="form-control" id="partySize" formControlName="partySize" min="1" placeholder="e.g., 2">
                    </div>
                    <div class="col-md-6">
                      <label for="diningTableId" class="form-label fw-medium">Table <span class="text-danger">*</span></label>
                      <select class="form-select" id="diningTableId" formControlName="diningTableId" required>
                        <option value="" disabled>Select table</option>
                        @for (table of availableTables(); track table.diningTableId) {
                          <option [value]="table.diningTableId">{{ 'Table ' + table.tableNumber }}</option>
                        }
                      </select>
                      @if (reservationForm.get('diningTableId')?.invalid && reservationForm.get('diningTableId')?.touched) {
                        <div class="text-danger small mt-1">Table is required</div>
                      }
                    </div>
                  </div>

                  <div class="mb-3 row">
                    <div class="col-md-6">
                      <label for="reservationDate" class="form-label fw-medium">Date <span class="text-danger">*</span></label>
                      <input type="date" class="form-control" id="reservationDate" formControlName="reservationDate">
                      @if (reservationForm.get('reservationDate')?.invalid && reservationForm.get('reservationDate')?.touched) {
                        <div class="text-danger small mt-1">Date is required</div>
                      }
                    </div>
                    <div class="col-md-6">
                      <label for="reservationTime" class="form-label fw-medium">Time <span class="text-danger">*</span></label>
                      <input type="time" class="form-control" id="reservationTime" formControlName="reservationTime">
                      @if (reservationForm.get('reservationTime')?.invalid && reservationForm.get('reservationTime')?.touched) {
                        <div class="text-danger small mt-1">Time is required</div>
                      }
                    </div>
                  </div>

                  <div class="mb-3">
                    <label for="specialRequests" class="form-label">Special Requests</label>
                    <textarea class="form-control" id="specialRequests" rows="3" formControlName="specialRequests" placeholder="e.g., Birthday celebration, High chair"></textarea>
                  </div>

                  <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="reservationForm.invalid || submitting">
                      @if (submitting) {
                        <span class="spinner-border spinner-border-sm me-2"></span>
                      }
                      {{ editingReservation ? 'Update' : 'Create' }}
                    </button>
                    @if (editingReservation) {
                      <button type="button" class="btn btn-outline-secondary" (click)="resetForm()">Cancel</button>
                    }
                  </div>
                </form>
              </div>
            </div>

            @if (availableTables().length > 0) {
              <div class="mt-3">
                <h6 class="fw-medium mb-2">Available Tables</h6>
                <div class="list-group">
                  @for (table of availableTables(); track table.diningTableId) {
                    <div class="list-group-item d-flex justify-content-between align-items-center">
                      <span>Table {{ table.tableNumber }} (Capacity: {{ table.capacity }})</span>
                      <span class="badge bg-success rounded-pill">{{ table.status }}</span>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <app-confirmation-dialog
        [isOpen]="showDeleteDialog"
        title="Delete Reservation"
        [message]="'Are you sure you want to delete reservation for ' + (editingReservation?.customerName || 'this') + '?'"
        confirmText="Delete"
        cancelText="Cancel"
        (confirm)="onDeleteConfirmed()"
        (close)="showDeleteDialog = false"
      />
    </div>
  `
})
export class ReservationsComponent implements OnInit {
  private service = inject(ReservationService);
  private fb = inject(FormBuilder);

  reservations = signal<Reservation[]>([]);
  availableTables = signal<DiningTable[]>([]);
  loading = false;
  submitting = false;
  totalItems = 0;
  currentPage = 1;
  searchTerm = '';
  editingReservation: Reservation | null = null;
  showDeleteDialog = false;

  columns: ColumnDef[] = [
    { key: 'reservationId', header: 'ID', type: 'number', width: '60px' },
    { key: 'customerName', header: 'Customer' },
    { key: 'partySize', header: 'Party Size' },
    { key: 'diningTable', header: 'Table' },
    { key: 'reservationDate', header: 'Date' },
    { key: 'reservationTime', header: 'Time' },
    { key: 'status', header: 'Status', width: '100px' },
  ];

  reservationForm: FormGroup = this.fb.group({
    customerName: ['', Validators.required],
    partySize: [1, [Validators.required, Validators.min(1)]],
    diningTableId: ['', Validators.required],
    reservationDate: [''],
    reservationTime: ['12:00'],
    specialRequests: ['']
  });

  ngOnInit(): void {
    this.loadReservationsAndTables();
  }

  loadReservationsAndTables(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.totalItems = data.length;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });

    this.service.getAvailability().subscribe({
      next: (data) => {
        this.availableTables.set(data.availableTables);
      },
      error: () => {}
    });
  }

  onSubmit(): void {
    if (this.reservationForm.invalid) return;

    this.submitting = true;
    const request: ReservationRequest = this.reservationForm.value;

    const operation = this.editingReservation
      ? this.service.update(this.editingReservation.reservationId!, request)
      : this.service.create(request);

    operation.subscribe({
      next: () => {
        this.loadReservationsAndTables();
        this.resetForm();
        this.submitting = false;
      },
      error: () => {
        this.submitting = false;
      }
    });
  }

  onEdit(item: Reservation): void {
    this.editingReservation = item;
    this.reservationForm.patchValue({
      customerName: item.customerName || '',
      partySize: item.partySize || 1,
      diningTableId: item.diningTableId || '',
      reservationDate: item.reservationDate || '',
      reservationTime: item.reservationTime || '12:00',
      specialRequests: item.specialRequests || ''
    });
  }

  onDeleteConfirm(item: Reservation): void {
    this.editingReservation = item;
    this.showDeleteDialog = true;
  }

  onDeleteConfirmed(): void {
    if (!this.editingReservation) return;

    this.service.delete(this.editingReservation.reservationId!).subscribe({
      next: () => {
        this.loadReservationsAndTables();
        this.showDeleteDialog = false;
        this.editingReservation = null;
      },
      error: () => {
        this.showDeleteDialog = false;
        this.editingReservation = null;
      }
    });
  }

  resetForm(): void {
    this.editingReservation = null;
    this.reservationForm.reset({
      partySize: 1,
      reservationTime: '12:00'
    });
  }

  onSearch(term: string): void {
    this.searchTerm = term;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }
}