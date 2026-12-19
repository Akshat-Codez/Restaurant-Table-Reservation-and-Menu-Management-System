import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import { Customer, CustomerRequest } from '../../models/customer.model';
import { DataTableComponent, ColumnDef } from '../../components/data-table/data-table.component';
import { ConfirmationDialogComponent } from '../../components/confirmation-dialog/confirmation-dialog.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DataTableComponent, ConfirmationDialogComponent, StatusBadgeComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Customers</h1>
          <p class="text-muted mb-0">Manage customers</p>
        </div>
      </div>

      <div class="container">
        <div class="row">
          <div class="col-lg-8">
            <app-data-table
              [title]="'Customers'"
              [columns]="columns"
              [data]="customers()"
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
                <h5 class="mb-0">{{ editingCustomer ? 'Edit Customer' : 'Add Customer' }}</h5>
                @if (editingCustomer) {
                  <button class="btn btn-sm btn-outline-secondary" (click)="resetForm()">Cancel</button>
                }
              </div>
              <div class="card-body">
                <form [formGroup]="customerForm" (ngSubmit)="onSubmit()">
                  <div class="mb-3">
                    <label for="firstName" class="form-label fw-medium">First Name <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="firstName" formControlName="firstName" placeholder="e.g., John">
                    @if (customerForm.get('firstName')?.invalid && customerForm.get('firstName')?.touched) {
                      <div class="text-danger small mt-1">First name is required</div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="lastName" class="form-label fw-medium">Last Name <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="lastName" formControlName="lastName" placeholder="e.g., Doe">
                    @if (customerForm.get('lastName')?.invalid && customerForm.get('lastName')?.touched) {
                      <div class="text-danger small mt-1">Last name is required</div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="email" class="form-label fw-medium">Email <span class="text-danger">*</span></label>
                    <input type="email" class="form-control" id="email" formControlName="email" placeholder="e.g., john.doe@example.com">
                    @if (customerForm.get('email')?.invalid && customerForm.get('email')?.touched) {
                      <div class="text-danger small mt-1">Email is required</div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="phone" class="form-label fw-medium">Phone</label>
                    <input type="text" class="form-control" id="phone" formControlName="phone" placeholder="e.g., +1-555-0123">
                  </div>

                  <div class="mb-3">
                    <label for="status" class="form-label fw-medium">Status <span class="text-danger">*</span></label>
                    <select class="form-select" id="status" formControlName="status" required>
                      <option value="" disabled>Select status</option>
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                    @if (customerForm.get('status')?.invalid && customerForm.get('status')?.touched) {
                      <div class="text-danger small mt-1">Status is required</div>
                    }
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
          </div>
        </div>
      </div>

      <app-confirmation-dialog
        [isOpen]="showDeleteDialog"
        title="Delete Customer"
        [message]="'Are you sure you want to delete customer ' + (editingCustomer?.firstName || 'this') + ' ' + (editingCustomer?.lastName || '') + '?'"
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
  loading = false;
  submitting = false;
  totalItems = 0;
  currentPage = 1;
  searchTerm = '';
  editingCustomer: Customer | null = null;
  showDeleteDialog = false;

  columns: ColumnDef[] = [
    { key: 'customerId', header: 'ID', type: 'number', width: '60px' },
    { key: 'firstName', header: 'First Name' },
    { key: 'lastName', header: 'Last Name' },
    { key: 'email', header: 'Email' },
    { key: 'phone', header: 'Phone' },
    { key: 'status', header: 'Status', width: '100px' },
  ];

  customerForm: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    status: ['ACTIVE', Validators.required]
  });

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (data) => {
        this.customers.set(data);
        this.totalItems = data.length;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.customerForm.invalid) return;

    this.submitting = true;
    const request: CustomerRequest = this.customerForm.value;

    const operation = this.editingCustomer
      ? this.service.update(this.editingCustomer.customerId!, request)
      : this.service.create(request);

    operation.subscribe({
      next: () => {
        this.loadCustomers();
        this.resetForm();
        this.submitting = false;
      },
      error: () => {
        this.submitting = false;
      }
    });
  }

  onEdit(item: Customer): void {
    this.editingCustomer = item;
    this.customerForm.patchValue({
      firstName: item.firstName || '',
      lastName: item.lastName || '',
      email: item.email || '',
      phone: item.phone || '',
      status: item.status || 'ACTIVE'
    });
  }

  onDeleteConfirm(item: Customer): void {
    this.editingCustomer = item;
    this.showDeleteDialog = true;
  }

  onDeleteConfirmed(): void {
    if (!this.editingCustomer) return;

    this.service.delete(this.editingCustomer.customerId!).subscribe({
      next: () => {
        this.loadCustomers();
        this.showDeleteDialog = false;
        this.editingCustomer = null;
      },
      error: () => {
        this.showDeleteDialog = false;
        this.editingCustomer = null;
      }
    });
  }

  resetForm(): void {
    this.editingCustomer = null;
    this.customerForm.reset({
      status: 'ACTIVE'
    });
  }

  onSearch(term: string): void {
    this.searchTerm = term;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }
}