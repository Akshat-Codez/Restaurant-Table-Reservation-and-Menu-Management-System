import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import { Customer, CustomerRequest } from '../../models/customer.model';
import { DataTableComponent, ColumnDef } from '../../components/data-table/data-table.component';
import { ConfirmationDialogComponent } from '../../components/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DataTableComponent, ConfirmationDialogComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Customers</h1>
          <p class="text-muted mb-0">Register and maintain guest profiles</p>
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
            <app-data-table
              [title]="'Customers'"
              [columns]="columns"
              [data]="pagedCustomers()"
              [idKey]="'customerId'"
              [loading]="loading"
              [searchable]="true"
              [paginationEnabled]="true"
              [pageSize]="pageSize"
              [page]="currentPage()"
              [totalItems]="filteredCustomers().length"
              [showDetails]="true"
              [showEdit]="true"
              [showDelete]="true"
              (details)="onDetails($event)"
              (edit)="onEdit($event)"
              (delete)="onDeleteConfirm($event)"
              (searchChange)="onSearch($event)"
              (pageChange)="onPageChange($event)"
            />
          </div>

          <div class="col-lg-4">
            <div class="card">
              <div class="card-header d-flex justify-content-between align-items-center">
                <h5 class="mb-0">{{ editingCustomer ? 'Edit Customer' : 'Add Customer' }}</h5>
                @if (editingCustomer) {
                  <button class="btn btn-sm btn-outline-secondary" (click)="resetForm()">Cancel</button>
                }
              </div>
              <div class="card-body">
                <form [formGroup]="customerForm" (ngSubmit)="onSubmit()">
                  <div class="mb-3">
                    <label for="customerName" class="form-label fw-medium">Customer Name <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="customerName" formControlName="customerName" placeholder="e.g., Ayesha Sharma">
                    @if (customerForm.get('customerName')?.touched && customerForm.get('customerName')?.errors) {
                      <div class="text-danger small mt-1">
                        @if (customerForm.get('customerName')?.errors?.['required']) {
                          Customer name is required
                        } @else if (customerForm.get('customerName')?.errors?.['maxlength']) {
                          Name cannot exceed 150 characters
                        }
                      </div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="phone" class="form-label fw-medium">Phone <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="phone" formControlName="phone" placeholder="e.g., +91-9876543210">
                    @if (customerForm.get('phone')?.touched && customerForm.get('phone')?.errors) {
                      <div class="text-danger small mt-1">
                        @if (customerForm.get('phone')?.errors?.['required']) {
                          Phone number is required
                        } @else if (customerForm.get('phone')?.errors?.['pattern']) {
                          Enter a valid Indian phone number (e.g., +91-9876543210)
                        }
                      </div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="email" class="form-label fw-medium">Email</label>
                    <input type="email" class="form-control" id="email" formControlName="email" placeholder="e.g., ayesha@example.in">
                    @if (customerForm.get('email')?.touched && customerForm.get('email')?.errors) {
                      <div class="text-danger small mt-1">Please enter a valid email address</div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="notes" class="form-label">Notes</label>
                    <textarea class="form-control" id="notes" formControlName="notes" rows="3" placeholder="e.g., Allergies, seating preferences"></textarea>
                  </div>

                  <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="customerForm.invalid || submitting">
                      @if (submitting) {
                        <span class="spinner-border spinner-border-sm me-2"></span>
                      }
                      {{ editingCustomer ? 'Update' : 'Add' }}
                    </button>
                    @if (editingCustomer) {
                      <button type="button" class="btn btn-outline-secondary" (click)="resetForm()">Cancel</button>
                    }
                  </div>
                </form>
              </div>
            </div>

            @if (selectedCustomer) {
              <div class="card mt-3">
                <div class="card-header d-flex justify-content-between align-items-center">
                  <h6 class="mb-0">Customer Details</h6>
                  <button class="btn-close" (click)="selectedCustomer = null"></button>
                </div>
                <div class="card-body small">
                  <p class="mb-1"><strong>ID:</strong> {{ selectedCustomer.customerId }}</p>
                  <p class="mb-1"><strong>Name:</strong> {{ selectedCustomer.customerName }}</p>
                  <p class="mb-1"><strong>Phone:</strong> {{ selectedCustomer.phone }}</p>
                  <p class="mb-1"><strong>Email:</strong> {{ selectedCustomer.email || '—' }}</p>
                  <p class="mb-0"><strong>Notes:</strong> {{ selectedCustomer.notes || '—' }}</p>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <app-confirmation-dialog
        [isOpen]="showDeleteDialog"
        title="Delete Customer"
        [message]="'Are you sure you want to delete customer ' + (customerToDelete?.customerName || '') + '?'"
        confirmText="Delete"
        cancelText="Cancel"
        (confirm)="onDeleteConfirmed()"
        (close)="showDeleteDialog = false"
      />
    </div>
  `
})
export class CustomersComponent implements OnInit {
  private service = inject(CustomerService);
  private fb = inject(FormBuilder);

  customers = signal<Customer[]>([]);
  searchTerm = signal('');
  currentPage = signal(1);
  readonly pageSize = 10;

  filteredCustomers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return this.customers();
    return this.customers().filter(c =>
      c.customerName.toLowerCase().includes(term) ||
      c.phone.toLowerCase().includes(term) ||
      (c.email || '').toLowerCase().includes(term)
    );
  });

  pagedCustomers = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredCustomers().slice(start, start + this.pageSize);
  });

  loading = false;
  submitting = false;
  errorMessage = '';
  successMessage = '';
  editingCustomer: Customer | null = null;
  selectedCustomer: Customer | null = null;
  customerToDelete: Customer | null = null;
  showDeleteDialog = false;

  columns: ColumnDef[] = [
    { key: 'customerId', header: 'ID', type: 'number', width: '60px' },
    { key: 'customerName', header: 'Name' },
    { key: 'phone', header: 'Phone' },
    { key: 'email', header: 'Email' },
    { key: 'notes', header: 'Notes' },
    { key: 'actions', header: 'Actions', type: 'actions', width: '130px' }
  ];

  customerForm: FormGroup = this.fb.group({
    customerName: ['', [Validators.required, Validators.maxLength(150)]],
    phone: ['', [Validators.required, Validators.pattern(/^(\+91[\-\s]?)?[6-9]\d{9}$/)]],
    email: ['', [Validators.email, Validators.maxLength(150)]],
    notes: ['']
  });

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (data) => {
        this.customers.set(data);
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';
    const request: CustomerRequest = this.customerForm.value;

    const operation = this.editingCustomer
      ? this.service.update(this.editingCustomer.customerId!, request)
      : this.service.create(request);

    operation.subscribe({
      next: () => {
        this.successMessage = this.editingCustomer ? 'Customer updated.' : 'Customer added.';
        this.loadCustomers();
        this.resetForm();
        this.submitting = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.submitting = false;
      }
    });
  }

  onDetails(item: Customer): void {
    this.selectedCustomer = item;
  }

  onEdit(item: Customer): void {
    this.editingCustomer = item;
    this.customerForm.patchValue({
      customerName: item.customerName,
      phone: item.phone,
      email: item.email || '',
      notes: item.notes || ''
    });
  }

  onDeleteConfirm(item: Customer): void {
    this.customerToDelete = item;
    this.showDeleteDialog = true;
  }

  onDeleteConfirmed(): void {
    if (!this.customerToDelete) return;
    this.errorMessage = '';
    this.successMessage = '';

    this.service.delete(this.customerToDelete.customerId!).subscribe({
      next: () => {
        this.successMessage = 'Customer deleted.';
        this.loadCustomers();
        this.showDeleteDialog = false;
        this.customerToDelete = null;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.showDeleteDialog = false;
        this.customerToDelete = null;
      }
    });
  }

  resetForm(): void {
    this.editingCustomer = null;
    this.customerForm.reset();
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.currentPage.set(1);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }
}
