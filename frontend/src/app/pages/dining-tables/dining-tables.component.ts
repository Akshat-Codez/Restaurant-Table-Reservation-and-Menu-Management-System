import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DiningTableService } from '../../services/dining-table.service';
import { DiningTable, DiningTableRequest } from '../../models/dining-table.model';
import { DataTableComponent, ColumnDef } from '../../components/data-table/data-table.component';
import { ConfirmationDialogComponent } from '../../components/confirmation-dialog/confirmation-dialog.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';

@Component({
  selector: 'app-dining-tables',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DataTableComponent, ConfirmationDialogComponent, StatusBadgeComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Dining Tables</h1>
          <p class="text-muted mb-0">Configure table numbers, seating capacities, sections, and status</p>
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
              [title]="'Dining Tables'"
              [columns]="columns"
              [data]="pagedTables()"
              [idKey]="'tableId'"
              [statusType]="'table'"
              [loading]="loading"
              [searchable]="true"
              [paginationEnabled]="true"
              [pageSize]="pageSize"
              [page]="currentPage()"
              [totalItems]="filteredTables().length"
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
                <h5 class="mb-0">{{ editingTable ? 'Edit Table' : 'Add Dining Table' }}</h5>
                @if (editingTable) {
                  <button class="btn btn-sm btn-outline-secondary" (click)="resetForm()">Cancel</button>
                }
              </div>
              <div class="card-body">
                <form [formGroup]="tableForm" (ngSubmit)="onSubmit()">
                  <div class="mb-3">
                    <label for="tableNumber" class="form-label fw-medium">Table Number <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="tableNumber" formControlName="tableNumber" placeholder="e.g., T1, T7">
                    @if (tableForm.get('tableNumber')?.touched && tableForm.get('tableNumber')?.errors) {
                      <div class="text-danger small mt-1">
                        @if (tableForm.get('tableNumber')?.errors?.['required']) {
                          Table number is required
                        } @else if (tableForm.get('tableNumber')?.errors?.['maxlength']) {
                          Table number cannot exceed 20 characters
                        }
                      </div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="seatingCapacity" class="form-label fw-medium">Seating Capacity <span class="text-danger">*</span></label>
                    <input type="number" class="form-control" id="seatingCapacity" formControlName="seatingCapacity" min="1" max="50" placeholder="e.g., 4">
                    @if (tableForm.get('seatingCapacity')?.touched && tableForm.get('seatingCapacity')?.errors) {
                      <div class="text-danger small mt-1">Seating capacity must be at least 1</div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="sectionName" class="form-label fw-medium">Section <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="sectionName" formControlName="sectionName" placeholder="e.g., Window, Main Hall, Patio">
                    @if (tableForm.get('sectionName')?.touched && tableForm.get('sectionName')?.errors) {
                      <div class="text-danger small mt-1">
                        @if (tableForm.get('sectionName')?.errors?.['required']) {
                          Section name is required
                        } @else if (tableForm.get('sectionName')?.errors?.['maxlength']) {
                          Section name cannot exceed 50 characters
                        }
                      </div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="tableStatus" class="form-label fw-medium">Status <span class="text-danger">*</span></label>
                    <select class="form-select" id="tableStatus" formControlName="tableStatus">
                      <option value="AVAILABLE">Available</option>
                      <option value="OCCUPIED">Occupied</option>
                      <option value="RESERVED">Reserved</option>
                      <option value="MAINTENANCE">Maintenance</option>
                    </select>
                  </div>

                  <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="tableForm.invalid || submitting">
                      @if (submitting) {
                        <span class="spinner-border spinner-border-sm me-2"></span>
                      }
                      {{ editingTable ? 'Update' : 'Add' }}
                    </button>
                    @if (editingTable) {
                      <button type="button" class="btn btn-outline-secondary" (click)="resetForm()">Cancel</button>
                    }
                  </div>
                </form>
              </div>
            </div>

            @if (selectedTable) {
              <div class="card mt-3">
                <div class="card-header d-flex justify-content-between align-items-center">
                  <h6 class="mb-0">Table Details</h6>
                  <button class="btn-close" (click)="selectedTable = null"></button>
                </div>
                <div class="card-body small">
                  <p class="mb-1"><strong>ID:</strong> {{ selectedTable.tableId }}</p>
                  <p class="mb-1"><strong>Table Number:</strong> {{ selectedTable.tableNumber }}</p>
                  <p class="mb-1"><strong>Seating Capacity:</strong> {{ selectedTable.seatingCapacity }}</p>
                  <p class="mb-1"><strong>Section:</strong> {{ selectedTable.sectionName }}</p>
                  <p class="mb-0"><strong>Status:</strong> <app-status-badge [status]="selectedTable.tableStatus" type="table" /></p>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <app-confirmation-dialog
        [isOpen]="showDeleteDialog"
        title="Delete Dining Table"
        [message]="'Are you sure you want to delete Table ' + (tableToDelete?.tableNumber || '') + '?'"
        confirmText="Delete"
        cancelText="Cancel"
        (confirm)="onDeleteConfirmed()"
        (close)="showDeleteDialog = false"
      />
    </div>
  `
})
export class DiningTablesComponent implements OnInit {
  private service = inject(DiningTableService);
  private fb = inject(FormBuilder);

  tables = signal<DiningTable[]>([]);
  searchTerm = signal('');
  currentPage = signal(1);
  readonly pageSize = 10;

  filteredTables = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return this.tables();
    return this.tables().filter(t =>
      t.tableNumber.toLowerCase().includes(term) ||
      t.sectionName.toLowerCase().includes(term) ||
      t.tableStatus.toLowerCase().includes(term)
    );
  });

  pagedTables = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredTables().slice(start, start + this.pageSize);
  });

  loading = false;
  submitting = false;
  errorMessage = '';
  successMessage = '';
  editingTable: DiningTable | null = null;
  selectedTable: DiningTable | null = null;
  tableToDelete: DiningTable | null = null;
  showDeleteDialog = false;

  columns: ColumnDef[] = [
    { key: 'tableId', header: 'ID', type: 'number', width: '60px' },
    { key: 'tableNumber', header: 'Table #' },
    { key: 'seatingCapacity', header: 'Capacity', type: 'number' },
    { key: 'sectionName', header: 'Section' },
    { key: 'tableStatus', header: 'Status', type: 'status', width: '110px' },
    { key: 'actions', header: 'Actions', type: 'actions', width: '130px' }
  ];

  tableForm: FormGroup = this.fb.group({
    tableNumber: ['', [Validators.required, Validators.maxLength(20)]],
    seatingCapacity: [4, [Validators.required, Validators.min(1), Validators.max(50)]],
    sectionName: ['', [Validators.required, Validators.maxLength(50)]],
    tableStatus: ['AVAILABLE', Validators.required]
  });

  ngOnInit(): void {
    this.loadTables();
  }

  loadTables(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (data) => {
        this.tables.set(data);
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.tableForm.invalid) {
      this.tableForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';
    const request: DiningTableRequest = {
      ...this.tableForm.value,
      seatingCapacity: Number(this.tableForm.value.seatingCapacity)
    };

    const operation = this.editingTable
      ? this.service.update(this.editingTable.tableId!, request)
      : this.service.create(request);

    operation.subscribe({
      next: () => {
        this.successMessage = this.editingTable ? 'Dining table updated.' : 'Dining table added.';
        this.loadTables();
        this.resetForm();
        this.submitting = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.submitting = false;
      }
    });
  }

  onDetails(item: DiningTable): void {
    this.selectedTable = item;
  }

  onEdit(item: DiningTable): void {
    this.editingTable = item;
    this.tableForm.patchValue({
      tableNumber: item.tableNumber,
      seatingCapacity: item.seatingCapacity,
      sectionName: item.sectionName,
      tableStatus: item.tableStatus || 'AVAILABLE'
    });
  }

  onDeleteConfirm(item: DiningTable): void {
    this.tableToDelete = item;
    this.showDeleteDialog = true;
  }

  onDeleteConfirmed(): void {
    if (!this.tableToDelete) return;
    this.errorMessage = '';
    this.successMessage = '';

    this.service.delete(this.tableToDelete.tableId!).subscribe({
      next: () => {
        this.successMessage = 'Dining table deleted.';
        this.loadTables();
        this.showDeleteDialog = false;
        this.tableToDelete = null;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.showDeleteDialog = false;
        this.tableToDelete = null;
      }
    });
  }

  resetForm(): void {
    this.editingTable = null;
    this.tableForm.reset({
      seatingCapacity: 4,
      tableStatus: 'AVAILABLE'
    });
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.currentPage.set(1);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }
}
