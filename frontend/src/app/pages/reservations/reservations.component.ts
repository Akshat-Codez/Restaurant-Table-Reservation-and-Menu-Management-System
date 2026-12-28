import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ReservationService } from '../../services/reservation.service';
import { CustomerService } from '../../services/customer.service';
import { DiningTableService } from '../../services/dining-table.service';
import { Reservation, ReservationRequest } from '../../models/reservation.model';
import { Customer } from '../../models/customer.model';
import { DiningTable } from '../../models/dining-table.model';
import { ConfirmationDialogComponent } from '../../components/confirmation-dialog/confirmation-dialog.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';

function timeRangeValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startTime')?.value;
  const end = group.get('endTime')?.value;
  if (start && end && end <= start) {
    return { invalidTimeRange: true };
  }
  return null;
}

function futureOrTodayDateValidator(control: AbstractControl): ValidationErrors | null {
  const val = control.value;
  if (!val) return null;
  const today = new Date().toISOString().split('T')[0]!;
  return val < today ? { pastDate: true } : null;
}

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ConfirmationDialogComponent, StatusBadgeComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Reservations</h1>
          <p class="text-muted mb-0">Check table availability, create bookings, and manage check-in/cancellation</p>
        </div>
      </div>

      <div class="container">
        @if (errorMessage) {
          <div class="alert alert-danger alert-dismissible fade show" role="alert">
            {{ errorMessage }}
            <button type="button" class="btn-close" (click)="errorMessage = ''"></button>
          </div>
        }
        @if (successMessage) {
          <div class="alert alert-success alert-dismissible fade show" role="alert">
            {{ successMessage }}
            <button type="button" class="btn-close" (click)="successMessage = ''"></button>
          </div>
        }

        <div class="row g-4">
          <div class="col-lg-8">
            <div class="card">
              <div class="card-header d-flex flex-wrap gap-2 justify-content-between align-items-center">
                <h5 class="mb-0">Reservation List</h5>
                <div class="d-flex flex-wrap gap-2 align-items-center">
                  <input type="date" class="form-control form-control-sm" style="width: auto;"
                         [ngModel]="dateFilter()" (ngModelChange)="onDateFilterChange($event)" title="Filter by date">
                  @if (dateFilter()) {
                    <button class="btn btn-sm btn-outline-secondary" (click)="onDateFilterChange('')">Clear Date</button>
                  }
                  <input type="text" class="form-control form-control-sm" style="width: 190px;"
                         [ngModel]="searchTerm()" (ngModelChange)="onSearch($event)" placeholder="Search code, guest, table...">
                </div>
              </div>

              <div class="card-body p-0">
                @if (loading) {
                  <div class="d-flex justify-content-center p-5">
                    <div class="spinner-border text-primary" role="status">
                      <span class="visually-hidden">Loading...</span>
                    </div>
                  </div>
                } @else if (pagedReservations().length === 0) {
                  <div class="text-center p-5 text-muted">No reservations found</div>
                } @else {
                  <div class="table-responsive">
                    <table class="table table-striped table-hover mb-0 align-middle">
                      <thead>
                        <tr>
                          <th>Code</th>
                          <th>Customer</th>
                          <th>Table</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Guests</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        @for (res of pagedReservations(); track res.reservationId) {
                          <tr>
                            <td><code>{{ res.reservationCode }}</code></td>
                            <td>{{ res.customerName || ('Customer #' + res.customerId) }}</td>
                            <td>{{ res.tableNumber || ('Table #' + res.tableId) }}</td>
                            <td>{{ res.reservationDate }}</td>
                            <td>{{ formatTime(res.startTime) }} – {{ formatTime(res.endTime) }}</td>
                            <td>{{ res.guestCount }}</td>
                            <td><app-status-badge [status]="res.status" type="reservation" /></td>
                            <td>
                              <div class="btn-group btn-group-sm">
                                <button class="btn btn-outline-secondary" (click)="onDetails(res)" title="Details">View</button>
                                @if (res.status === 'BOOKED' || res.status === 'CHECKED_IN') {
                                  <button class="btn btn-outline-primary" (click)="onEdit(res)" title="Edit">Edit</button>
                                }
                                @if (res.status === 'BOOKED') {
                                  <button class="btn btn-outline-success" (click)="onStatusChange(res, 'CHECKED_IN')" title="Check In">Check In</button>
                                }
                                @if (res.status === 'BOOKED' || res.status === 'CHECKED_IN') {
                                  <button class="btn btn-outline-info" (click)="onStatusChange(res, 'COMPLETED')" title="Complete">Complete</button>
                                }
                                @if (res.status === 'BOOKED') {
                                  <button class="btn btn-outline-danger" (click)="onCancelConfirm(res)" title="Cancel">Cancel</button>
                                }
                              </div>
                            </td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                }
              </div>

              @if (filteredReservations().length > pageSize) {
                <div class="card-footer d-flex justify-content-between align-items-center">
                  <span class="text-muted small">
                    Page {{ currentPage() }} of {{ totalPages() }} ({{ filteredReservations().length }} total)
                  </span>
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-secondary" [disabled]="currentPage() === 1" (click)="currentPage.set(currentPage() - 1)">Previous</button>
                    <button class="btn btn-outline-secondary" [disabled]="currentPage() === totalPages()" (click)="currentPage.set(currentPage() + 1)">Next</button>
                  </div>
                </div>
              }
            </div>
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
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <label for="customerId" class="form-label fw-medium mb-0">
                        {{ isTempCustomer ? 'Temp / Walk-in Customer' : 'Customer' }} <span class="text-danger">*</span>
                      </label>
                      @if (!editingReservation) {
                        <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" (click)="toggleTempCustomer()">
                          {{ isTempCustomer ? 'Select Existing' : '+ New / Temp Customer' }}
                        </button>
                      }
                    </div>

                    @if (!isTempCustomer) {
                      <select class="form-select" id="customerId" formControlName="customerId">
                        <option value="" disabled>Select customer</option>
                        @for (c of customers(); track c.customerId) {
                          <option [ngValue]="c.customerId">{{ c.customerName }} ({{ c.phone }})</option>
                        }
                      </select>
                      @if (reservationForm.get('customerId')?.touched && reservationForm.get('customerId')?.errors) {
                        <div class="text-danger small mt-1">Customer is required</div>
                      }
                    } @else {
                      <div class="border rounded p-2">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                          <span class="badge bg-secondary">Temp ID: {{ tempCode }}</span>
                          <span class="text-muted small">Phone optional</span>
                        </div>
                        <div class="mb-2">
                          <input type="text" class="form-control form-control-sm" id="tempCustomerName"
                                 formControlName="tempCustomerName" placeholder="Guest name * (e.g., Walk-in Guest)">
                          @if (reservationForm.get('tempCustomerName')?.touched && reservationForm.get('tempCustomerName')?.errors) {
                            <div class="text-danger small mt-1">Guest name is required</div>
                          }
                        </div>
                        <div>
                          <input type="text" class="form-control form-control-sm" id="tempCustomerPhone"
                                 formControlName="tempCustomerPhone" placeholder="Phone (optional, leave empty for temp)">
                        </div>
                      </div>
                    }
                  </div>

                  <div class="mb-3 row">
                    <div class="col-md-7">
                      <label for="tableId" class="form-label fw-medium">Dining Table <span class="text-danger">*</span></label>
                      <select class="form-select" id="tableId" formControlName="tableId">
                        <option value="" disabled>Select table</option>
                        @for (table of tables(); track table.tableId) {
                          <option [ngValue]="table.tableId" [disabled]="isTableUnavailable(table)">
                            {{ table.tableNumber }} ({{ table.seatingCapacity }} seats, {{ table.sectionName }} — {{ table.tableStatus }})
                          </option>
                        }
                      </select>
                      @if (reservationForm.get('tableId')?.touched && reservationForm.get('tableId')?.errors) {
                        <div class="text-danger small mt-1">Table is required</div>
                      }
                    </div>
                    <div class="col-md-5">
                      <label for="guestCount" class="form-label fw-medium">Guests <span class="text-danger">*</span></label>
                      <input type="number" class="form-control" id="guestCount" formControlName="guestCount" min="1">
                      @if (reservationForm.get('guestCount')?.touched && reservationForm.get('guestCount')?.errors) {
                        <div class="text-danger small mt-1">Must be at least 1</div>
                      }
                    </div>
                  </div>

                  <div class="mb-3">
                    <label for="reservationDate" class="form-label fw-medium">Date <span class="text-danger">*</span></label>
                    <input type="date" class="form-control" id="reservationDate" formControlName="reservationDate" [min]="today">
                    @if (reservationForm.get('reservationDate')?.touched && reservationForm.get('reservationDate')?.errors) {
                      <div class="text-danger small mt-1">
                        @if (reservationForm.get('reservationDate')?.errors?.['required']) {
                          Reservation date is required
                        } @else if (reservationForm.get('reservationDate')?.errors?.['pastDate']) {
                          Reservation date cannot be in the past
                        }
                      </div>
                    }
                  </div>

                  <div class="mb-3 row">
                    <div class="col-md-6">
                      <label for="startTime" class="form-label fw-medium">Start Time <span class="text-danger">*</span></label>
                      <input type="time" class="form-control" id="startTime" formControlName="startTime">
                    </div>
                    <div class="col-md-6">
                      <label for="endTime" class="form-label fw-medium">End Time <span class="text-danger">*</span></label>
                      <input type="time" class="form-control" id="endTime" formControlName="endTime">
                    </div>
                    @if (reservationForm.errors?.['invalidTimeRange'] && (reservationForm.get('endTime')?.touched || reservationForm.get('startTime')?.touched)) {
                      <div class="text-danger small mt-1">End time must be after start time</div>
                    }
                  </div>

                  <div class="mb-3">
                    <button type="button" class="btn btn-outline-primary btn-sm w-100"
                            [disabled]="!canCheckAvailability() || checkingAvailability"
                            (click)="onCheckAvailability()">
                      @if (checkingAvailability) {
                        <span class="spinner-border spinner-border-sm me-1"></span>
                      }
                      Check Table Availability
                    </button>
                    @if (availabilityMessage) {
                      <div class="alert mt-2 mb-0 py-2 small" [ngClass]="availabilityOk ? 'alert-success' : 'alert-warning'">
                        {{ availabilityMessage }}
                      </div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="specialRequest" class="form-label">Special Request</label>
                    <textarea class="form-control" id="specialRequest" rows="2" formControlName="specialRequest" placeholder="e.g., Birthday, High chair"></textarea>
                  </div>

                  <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="reservationForm.invalid || submitting">
                      @if (submitting) {
                        <span class="spinner-border spinner-border-sm me-2"></span>
                      }
                      {{ editingReservation ? 'Update' : 'Book Table' }}
                    </button>
                    @if (editingReservation) {
                      <button type="button" class="btn btn-outline-secondary" (click)="resetForm()">Cancel</button>
                    }
                  </div>
                </form>
              </div>
            </div>

            @if (selectedReservation) {
              <div class="card mt-3">
                <div class="card-header d-flex justify-content-between align-items-center">
                  <h6 class="mb-0">Reservation Details</h6>
                  <button class="btn-close" (click)="selectedReservation = null"></button>
                </div>
                <div class="card-body small">
                  <p class="mb-1"><strong>Code:</strong> {{ selectedReservation.reservationCode }}</p>
                  <p class="mb-1"><strong>Customer:</strong> {{ selectedReservation.customerName || ('#' + selectedReservation.customerId) }}</p>
                  <p class="mb-1"><strong>Table:</strong> {{ selectedReservation.tableNumber || ('#' + selectedReservation.tableId) }}</p>
                  <p class="mb-1"><strong>Date:</strong> {{ selectedReservation.reservationDate }}</p>
                  <p class="mb-1"><strong>Time:</strong> {{ formatTime(selectedReservation.startTime) }} – {{ formatTime(selectedReservation.endTime) }}</p>
                  <p class="mb-1"><strong>Guests:</strong> {{ selectedReservation.guestCount }}</p>
                  <p class="mb-1"><strong>Special Request:</strong> {{ selectedReservation.specialRequest || '—' }}</p>
                  <p class="mb-0"><strong>Status:</strong> <app-status-badge [status]="selectedReservation.status" type="reservation" /></p>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <app-confirmation-dialog
        [isOpen]="showCancelDialog"
        title="Cancel Reservation"
        [message]="'Are you sure you want to cancel reservation ' + (reservationToCancel?.reservationCode || '') + '?'"
        confirmText="Yes, Cancel"
        cancelText="Keep Booking"
        (confirm)="onCancelConfirmed()"
        (close)="showCancelDialog = false"
      />
    </div>
  `
})
export class ReservationsComponent implements OnInit {
  private service = inject(ReservationService);
  private customerService = inject(CustomerService);
  private tableService = inject(DiningTableService);
  private fb = inject(FormBuilder);

  reservations = signal<Reservation[]>([]);
  customers = signal<Customer[]>([]);
  tables = signal<DiningTable[]>([]);
  dateFilter = signal('');
  searchTerm = signal('');
  currentPage = signal(1);
  readonly pageSize = 10;
  readonly today = new Date().toISOString().split('T')[0]!;

  filteredReservations = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const list = this.reservations();
    if (!term) return list;
    return list.filter(r =>
      (r.reservationCode || '').toLowerCase().includes(term) ||
      (r.customerName || '').toLowerCase().includes(term) ||
      (r.tableNumber || '').toLowerCase().includes(term) ||
      r.status.toLowerCase().includes(term)
    );
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.filteredReservations().length / this.pageSize)));

  pagedReservations = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredReservations().slice(start, start + this.pageSize);
  });

  loading = false;
  submitting = false;
  checkingAvailability = false;
  availabilityMessage = '';
  availabilityOk = true;
  errorMessage = '';
  successMessage = '';
  editingReservation: Reservation | null = null;
  selectedReservation: Reservation | null = null;
  reservationToCancel: Reservation | null = null;
  showCancelDialog = false;
  isTempCustomer = false;
  tempCode = this.generateTempCode();

  reservationForm: FormGroup = this.fb.group({
    customerId: ['', Validators.required],
    tempCustomerName: [''],
    tempCustomerPhone: [''],
    tableId: ['', Validators.required],
    guestCount: [2, [Validators.required, Validators.min(1)]],
    reservationDate: [this.today, [Validators.required, futureOrTodayDateValidator]],
    startTime: ['18:00', Validators.required],
    endTime: ['20:00', Validators.required],
    specialRequest: ['']
  }, { validators: timeRangeValidator });

  ngOnInit(): void {
    this.loadReservations();
    this.customerService.getAll().subscribe({
      next: (data) => this.customers.set(data),
      error: (err: Error) => { this.errorMessage = err.message; }
    });
    this.tableService.getAll().subscribe({
      next: (data) => this.tables.set(data),
      error: (err: Error) => { this.errorMessage = err.message; }
    });
  }

  loadReservations(): void {
    this.loading = true;
    const date = this.dateFilter();
    const obs = date ? this.service.getByDate(date) : this.service.getAll();
    obs.subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  isTableUnavailable(table: DiningTable): boolean {
    if (table.tableStatus === 'MAINTENANCE') {
      return true;
    }
    const selectedDate = this.reservationForm.get('reservationDate')?.value;
    return table.tableStatus === 'OCCUPIED' && selectedDate === this.today;
  }

  canCheckAvailability(): boolean {
    const v = this.reservationForm.value;
    return Boolean(v.tableId && v.reservationDate && v.startTime && v.endTime && !this.reservationForm.errors?.['invalidTimeRange']);
  }

  onCheckAvailability(): void {
    if (!this.canCheckAvailability()) return;
    const v = this.reservationForm.value;
    const selectedTable = this.tables().find(t => t.tableId === Number(v.tableId));
    if (selectedTable && this.isTableUnavailable(selectedTable)) {
      this.availabilityOk = false;
      this.availabilityMessage = `Table ${selectedTable.tableNumber} is currently ${selectedTable.tableStatus} and cannot be booked for ${v.reservationDate}.`;
      return;
    }
    this.checkingAvailability = true;
    this.availabilityMessage = '';
    this.service.checkAvailability(Number(v.tableId), v.reservationDate, v.startTime, v.endTime).subscribe({
      next: (conflicts) => {
        const filtered = this.editingReservation
          ? conflicts.filter(c => c.reservationId !== this.editingReservation!.reservationId)
          : conflicts;
        if (filtered.length === 0) {
          this.availabilityOk = true;
          this.availabilityMessage = 'Table is available for the selected date and time window.';
        } else {
          this.availabilityOk = false;
          const codes = filtered.map(c => `${c.reservationCode} (${this.formatTime(c.startTime)}–${this.formatTime(c.endTime)})`).join(', ');
          this.availabilityMessage = `Conflict detected with: ${codes}`;
        }
        this.checkingAvailability = false;
      },
      error: (err: Error) => {
        this.availabilityOk = false;
        this.availabilityMessage = err.message;
        this.checkingAvailability = false;
      }
    });
  }

  private generateTempCode(): string {
    return 'T-' + Math.floor(1000 + Math.random() * 9000);
  }

  toggleTempCustomer(): void {
    this.isTempCustomer = !this.isTempCustomer;
    const customerCtrl = this.reservationForm.get('customerId')!;
    const tempNameCtrl = this.reservationForm.get('tempCustomerName')!;
    if (this.isTempCustomer) {
      this.tempCode = this.generateTempCode();
      customerCtrl.clearValidators();
      customerCtrl.setValue('');
      tempNameCtrl.setValidators([Validators.required, Validators.maxLength(120)]);
    } else {
      tempNameCtrl.clearValidators();
      tempNameCtrl.setValue('');
      this.reservationForm.get('tempCustomerPhone')!.setValue('');
      customerCtrl.setValidators(Validators.required);
    }
    customerCtrl.updateValueAndValidity();
    tempNameCtrl.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.reservationForm.invalid) {
      this.reservationForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';
    const v = this.reservationForm.value;

    const submitReservation = (customerId: number) => {
      const request: ReservationRequest = {
        customerId,
        tableId: Number(v.tableId),
        reservationDate: v.reservationDate,
        startTime: v.startTime,
        endTime: v.endTime,
        guestCount: Number(v.guestCount),
        specialRequest: v.specialRequest || null
      };

      const operation = this.editingReservation
        ? this.service.update(this.editingReservation.reservationId!, request)
        : this.service.create(request);

      operation.subscribe({
        next: () => {
          this.successMessage = this.editingReservation ? 'Reservation updated.' : 'Reservation booked.';
          this.loadReservations();
          this.resetForm();
          this.submitting = false;
        },
        error: (err: Error) => {
          this.errorMessage = err.message;
          this.submitting = false;
        }
      });
    };

    if (this.isTempCustomer && !this.editingReservation) {
      const guestName = String(v.tempCustomerName || '').trim();
      const phone = String(v.tempCustomerPhone || '').trim() || 'N/A';
      this.customerService.create({
        customerName: `${guestName} (${this.tempCode})`,
        phone,
        notes: `Temp customer ${this.tempCode}`
      }).subscribe({
        next: (createdCustomer) => {
          this.customers.update(list => [...list, createdCustomer]);
          submitReservation(createdCustomer.customerId!);
        },
        error: (err: Error) => {
          this.errorMessage = err.message;
          this.submitting = false;
        }
      });
      return;
    }

    submitReservation(Number(v.customerId));
  }

  onDetails(item: Reservation): void {
    this.selectedReservation = item;
  }

  onEdit(item: Reservation): void {
    this.editingReservation = item;
    this.availabilityMessage = '';
    this.reservationForm.patchValue({
      customerId: item.customerId,
      tableId: item.tableId,
      guestCount: item.guestCount,
      reservationDate: item.reservationDate,
      startTime: item.startTime?.slice(0, 5),
      endTime: item.endTime?.slice(0, 5),
      specialRequest: item.specialRequest || ''
    });
  }

  onStatusChange(item: Reservation, newStatus: string): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.service.changeStatus(item.reservationId!, newStatus).subscribe({
      next: () => {
        this.successMessage = `Reservation ${item.reservationCode} marked as ${newStatus}.`;
        this.loadReservations();
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }

  onCancelConfirm(item: Reservation): void {
    this.reservationToCancel = item;
    this.showCancelDialog = true;
  }

  onCancelConfirmed(): void {
    if (!this.reservationToCancel) return;
    this.onStatusChange(this.reservationToCancel, 'CANCELLED');
    this.showCancelDialog = false;
    this.reservationToCancel = null;
  }

  resetForm(): void {
    this.editingReservation = null;
    this.isTempCustomer = false;
    this.tempCode = this.generateTempCode();
    this.availabilityMessage = '';
    this.reservationForm.get('customerId')!.setValidators(Validators.required);
    this.reservationForm.get('tempCustomerName')!.clearValidators();
    this.reservationForm.reset({
      customerId: '',
      tempCustomerName: '',
      tempCustomerPhone: '',
      tableId: '',
      guestCount: 2,
      reservationDate: this.today,
      startTime: '18:00',
      endTime: '20:00',
      specialRequest: ''
    });
    this.reservationForm.get('customerId')!.updateValueAndValidity();
    this.reservationForm.get('tempCustomerName')!.updateValueAndValidity();
  }

  onDateFilterChange(date: string): void {
    this.dateFilter.set(date);
    this.currentPage.set(1);
    this.loadReservations();
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.currentPage.set(1);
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
