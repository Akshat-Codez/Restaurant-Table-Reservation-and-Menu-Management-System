import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DiningTableService } from '../../services/dining-table.service';
import { DiningTable, DiningTableRequest } from '../../models/dining-table.model';
import { DataTableComponent, ColumnDef } from '../../components/data-table/data-table.component';
import { ConfirmationDialogComponent } from '../../components/confirmation-dialog/confirmation-dialog.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-dining-tables',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DataTableComponent, ConfirmationDialogComponent, StatusBadgeComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Dining Tables</h1>
          <p class="text-muted mb-0">Manage dining tables</p>
        </div>
      </div>

      <div class="container">
        <div class="row">
          <div class="col-lg-8">
            <app-data-table
              [title]="'Dining Tables'"
              [columns]="columns"
              [data]="tables()"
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
                <h5 class="mb-0">{{ editingTable ? 'Edit Table' : 'Add Dining Table' }}</h5>
                @if (editingTable) {
                  <button class="btn btn-sm btn-outline-secondary" (click)="resetForm()">Cancel</button>
                }
              </div>
              <div class="card-body">
                <form [formGroup]="tableForm" (ngSubmit)="onSubmit()">
                  <div class="mb-3">
                    <label for="tableNumber" class="form-label fw-medium">Table Number <span class="text-danger">*</span></label>
                    <input type="number" class="form-control" id="tableNumber" formControlName="tableNumber" placeholder="e.g., 1">
                    @if (tableForm.get('tableNumber')?.invalid && tableForm.get('tableNumber')?.touched) {
                      <div class="text-danger small mt-1">Table number is required</div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="capacity" class="form-label fw-medium">Capacity <span class="text-danger">*</span></label>
                    <input type="number" class="form-control" id="capacity" formControlName="capacity" min="1" placeholder="e.g., 4">
                    @if (tableForm.get('capacity')?.invalid && tableForm.get('capacity')?.touched) {
                      <div class="text-danger small mt-1">Capacity is required</div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="status" class="form-label fw-medium">Status <span class="text-danger">*</span></label>
                    <select class="form-select" id="status" formControlName="status" required>
                      <option value="" disabled>Select status</option>
                      <option value="AVAILABLE">Available</option>
                      <option value="OCCUPIED">Occupied</option>
                      <option value="MAINTENANCE">Maintenance</option>
                    </select>
                    @if (tableForm.get('status')?.invalid && tableForm.get('status')?.touched) {
                      <div class="text-danger small mt-1">Status is required</div>
                    }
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
          </div>
        </div>
      </div>

      <app-confirmation-dialog
        [isOpen]="showDeleteDialog"
        title="Delete Dining Table"
        [message]="'Are you sure you want to delete Table ' + (editingTable?.tableNumber || 'this') + '?'"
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
  loading = false;
  submitting = false;
  totalItems = 0;
  currentPage = 1;
  searchTerm = '';
  editingTable: DiningTable | null = null;
  showDeleteDialog = false;

  columns: ColumnDef[] = [
    { key: 'diningTableId', header: 'ID', type: 'number', width: '60px' },
    { key: 'tableNumber', header: 'Table #' },
    { key: 'capacity', header: 'Capacity' },
    { key: 'status', header: 'Status', type: 'status', width: '100px' },
  ];

  tableForm: FormGroup = this.fb.group({
    tableNumber: ['', Validators.required],
    capacity: [1, [Validators.required, Validators.min(1)]],
    status: ['AVAILABLE', Validators.required]
  });

  ngOnInit(): void {
    this.loadTables();
  }

  loadTables(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (data) => {
        this.tables.set(data);
        this.totalItems = data.length;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.tableForm.invalid) return;

    this.submitting = true;
    const request: DiningTableRequest = this.tableForm.value;

    const operation = this.editingTable
      ? this.service.update(this.editingTable.diningTableId!, request)
      : this.service.create(request);

    operation.subscribe({
      next: () => {
        this.loadTables();
        this.resetForm();
        this.submitting = false;
      },
      error: () => {
        this.submitting = false;
      }
    });
  }

  onEdit(item: DiningTable): void {
    this.editingTable = item;
    this.tableForm.patchValue({
      tableNumber: item.tableNumber || 1,
      capacity: item.capacity || 1,
      status: item.status || 'AVAILABLE'
    });
  }

  onDeleteConfirm(item: DiningTable): void {
    this.showDeleteDialog = true;
    // Store the item to delete in a way the dialog can access
    // We'll use the component's state
  }

  onDeleteConfirmed(): void {
    if (!this.editingTable) return;

    this.service.delete(this.editingTable.diningTableId!).subscribe({
      next: () => {
        this.loadTables();
        this.showDeleteDialog = false;
        this.editingTable = null;
      },
      error: () => {
        this.showDeleteDialog = false;
        this.editingTable = null;
      }
    });
  }

  resetForm(): void {
    this.editingTable = null;
    this.tableForm.reset({
      capacity: 1,
      status: 'AVAILABLE'
    });
  }

  onSearch(term: string): void {
    this.searchTerm = term;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }
}