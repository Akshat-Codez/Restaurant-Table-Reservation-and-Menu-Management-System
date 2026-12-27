import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MenuItemService } from '../../services/menu-item.service';
import { MenuItem, MenuItemRequest } from '../../models/menu-item.model';
import { MenuCategoryService } from '../../services/menu-category.service';
import { MenuCategory } from '../../models/menu-category.model';
import { DataTableComponent, ColumnDef } from '../../components/data-table/data-table.component';
import { ConfirmationDialogComponent } from '../../components/confirmation-dialog/confirmation-dialog.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';

@Component({
  selector: 'app-menu-items',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DataTableComponent, ConfirmationDialogComponent, StatusBadgeComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Menu Items</h1>
          <p class="text-muted mb-0">Manage dishes, prices, dietary labels, and availability</p>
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
              [title]="'Menu Items'"
              [columns]="columns"
              [data]="pagedItems()"
              [idKey]="'menuItemId'"
              [statusType]="'item'"
              [loading]="loading"
              [searchable]="true"
              [paginationEnabled]="true"
              [pageSize]="pageSize"
              [page]="currentPage()"
              [totalItems]="filteredItems().length"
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
                <h5 class="mb-0">{{ editingItem ? 'Edit Item' : 'Add Menu Item' }}</h5>
                @if (editingItem) {
                  <button class="btn btn-sm btn-outline-secondary" (click)="resetForm()">Cancel</button>
                }
              </div>
              <div class="card-body">
                <form [formGroup]="itemForm" (ngSubmit)="onSubmit()">
                  <div class="mb-3">
                    <label for="itemCode" class="form-label fw-medium">Item Code <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="itemCode" formControlName="itemCode" placeholder="e.g., STR-001">
                    @if (itemForm.get('itemCode')?.touched && itemForm.get('itemCode')?.errors) {
                      <div class="text-danger small mt-1">
                        @if (itemForm.get('itemCode')?.errors?.['required']) {
                          Item code is required
                        } @else if (itemForm.get('itemCode')?.errors?.['maxlength']) {
                          Item code cannot exceed 50 characters
                        }
                      </div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="itemName" class="form-label fw-medium">Item Name <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="itemName" formControlName="itemName" placeholder="e.g., Caesar Salad">
                    @if (itemForm.get('itemName')?.touched && itemForm.get('itemName')?.errors) {
                      <div class="text-danger small mt-1">
                        @if (itemForm.get('itemName')?.errors?.['required']) {
                          Item name is required
                        } @else if (itemForm.get('itemName')?.errors?.['maxlength']) {
                          Item name cannot exceed 150 characters
                        }
                      </div>
                    }
                  </div>

                  <div class="mb-3 row">
                    <div class="col-12">
                      <label for="description" class="form-label">Description</label>
                      <textarea id="description" class="form-control" formControlName="description" rows="3"></textarea>
                    </div>
                  </div>

                  <div class="mb-3 row">
                    <div class="col-md-6">
                      <label for="price" class="form-label fw-medium">Price <span class="text-danger">*</span></label>
                      <input type="number" class="form-control" id="price" formControlName="price" step="0.01" min="0.01" placeholder="0.00">
                      @if (itemForm.get('price')?.touched && itemForm.get('price')?.errors) {
                        <div class="text-danger small mt-1">Price must be greater than 0</div>
                      }
                    </div>
                    <div class="col-md-6">
                      <label for="categoryId" class="form-label fw-medium">Category <span class="text-danger">*</span></label>
                      <select class="form-select" id="categoryId" formControlName="categoryId">
                        <option value="" disabled>Select category</option>
                        @for (cat of availableCategories(); track cat.categoryId) {
                          <option [ngValue]="cat.categoryId">{{ cat.categoryName }}</option>
                        }
                      </select>
                      @if (itemForm.get('categoryId')?.touched && itemForm.get('categoryId')?.errors) {
                        <div class="text-danger small mt-1">Category is required</div>
                      }
                    </div>
                  </div>

                  <div class="mb-3 row">
                    <div class="col-md-6">
                      <label for="dietaryLabel" class="form-label">Dietary Label</label>
                      <input type="text" class="form-control" id="dietaryLabel" formControlName="dietaryLabel" placeholder="e.g., Vegetarian">
                    </div>
                    <div class="col-md-6">
                      <label for="availabilityStatus" class="form-label fw-medium">Availability <span class="text-danger">*</span></label>
                      <select class="form-select" id="availabilityStatus" formControlName="availabilityStatus">
                        <option value="AVAILABLE">Available</option>
                        <option value="UNAVAILABLE">Unavailable</option>
                      </select>
                    </div>
                  </div>

                  <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="itemForm.invalid || submitting">
                      @if (submitting) {
                        <span class="spinner-border spinner-border-sm me-2"></span>
                      }
                      {{ editingItem ? 'Update' : 'Create' }}
                    </button>
                    @if (editingItem) {
                      <button type="button" class="btn btn-outline-secondary" (click)="resetForm()">Cancel</button>
                    }
                  </div>
                </form>
              </div>
            </div>

            @if (selectedItem) {
              <div class="card mt-3">
                <div class="card-header d-flex justify-content-between align-items-center">
                  <h6 class="mb-0">Menu Item Details</h6>
                  <button class="btn-close" (click)="selectedItem = null"></button>
                </div>
                <div class="card-body small">
                  <p class="mb-1"><strong>ID:</strong> {{ selectedItem.menuItemId }}</p>
                  <p class="mb-1"><strong>Code:</strong> {{ selectedItem.itemCode }}</p>
                  <p class="mb-1"><strong>Name:</strong> {{ selectedItem.itemName }}</p>
                  <p class="mb-1"><strong>Category:</strong> {{ selectedItem.categoryName || ('#' + selectedItem.categoryId) }}</p>
                  <p class="mb-1"><strong>Description:</strong> {{ selectedItem.description || '—' }}</p>
                  <p class="mb-1"><strong>Price:</strong> {{ selectedItem.price === null ? 'Set price' : (selectedItem.price | currency:'INR':'symbol':'1.2-2') }}</p>
                  <p class="mb-1"><strong>Dietary Label:</strong> {{ selectedItem.dietaryLabel || '—' }}</p>
                  <p class="mb-0"><strong>Status:</strong> <app-status-badge [status]="selectedItem.availabilityStatus" type="item" /></p>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <app-confirmation-dialog
        [isOpen]="showDeleteDialog"
        title="Delete Menu Item"
        [message]="'Are you sure you want to delete ' + (itemToDelete?.itemName || 'this item') + '?'"
        confirmText="Delete"
        cancelText="Cancel"
        (confirm)="onDeleteConfirmed()"
        (close)="showDeleteDialog = false"
      />
    </div>
  `
})
export class MenuItemsComponent implements OnInit {
  private service = inject(MenuItemService);
  private categoryService = inject(MenuCategoryService);
  private fb = inject(FormBuilder);

  items = signal<MenuItem[]>([]);
  availableCategories = signal<MenuCategory[]>([]);
  searchTerm = signal('');
  currentPage = signal(1);
  readonly pageSize = 10;

  filteredItems = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return this.items();
    return this.items().filter(i =>
      i.itemName.toLowerCase().includes(term) ||
      i.itemCode.toLowerCase().includes(term) ||
      (i.categoryName || '').toLowerCase().includes(term) ||
      (i.dietaryLabel || '').toLowerCase().includes(term)
    );
  });

  pagedItems = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredItems().slice(start, start + this.pageSize);
  });

  loading = false;
  submitting = false;
  errorMessage = '';
  successMessage = '';
  editingItem: MenuItem | null = null;
  selectedItem: MenuItem | null = null;
  itemToDelete: MenuItem | null = null;
  showDeleteDialog = false;

  columns: ColumnDef[] = [
    { key: 'menuItemId', header: 'ID', type: 'number', width: '60px' },
    { key: 'itemCode', header: 'Code' },
    { key: 'itemName', header: 'Name' },
    { key: 'categoryName', header: 'Category' },
    { key: 'price', header: 'Price', format: value => value == null ? 'Set price' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value) },
    { key: 'availabilityStatus', header: 'Status', type: 'status', width: '110px' },
    { key: 'actions', header: 'Actions', type: 'actions', width: '130px' }
  ];

  itemForm: FormGroup = this.fb.group({
    itemCode: ['', [Validators.required, Validators.maxLength(50)]],
    itemName: ['', [Validators.required, Validators.maxLength(150)]],
    description: [''],
    categoryId: ['', Validators.required],
    price: [null, [Validators.required, Validators.min(0.01)]],
    dietaryLabel: ['', Validators.maxLength(50)],
    availabilityStatus: ['AVAILABLE', Validators.required]
  });

  ngOnInit(): void {
    this.loadItemsAndCategories();
  }

  loadItemsAndCategories(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (data) => {
        this.items.set(data);
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });

    this.categoryService.getAll().subscribe({
      next: (data) => this.availableCategories.set(data),
      error: (err: Error) => { this.errorMessage = err.message; }
    });
  }

  onSubmit(): void {
    if (this.itemForm.invalid) {
      this.itemForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';
    const request: MenuItemRequest = {
      ...this.itemForm.value,
      categoryId: Number(this.itemForm.value.categoryId),
      price: Number(this.itemForm.value.price)
    };

    const operation = this.editingItem
      ? this.service.update(this.editingItem.menuItemId!, request)
      : this.service.create(request);

    operation.subscribe({
      next: () => {
        this.successMessage = this.editingItem ? 'Menu item updated.' : 'Menu item created.';
        this.loadItemsAndCategories();
        this.resetForm();
        this.submitting = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.submitting = false;
      }
    });
  }

  onDetails(item: MenuItem): void {
    this.selectedItem = item;
  }

  onEdit(item: MenuItem): void {
    this.editingItem = item;
    this.itemForm.patchValue({
      itemCode: item.itemCode,
      itemName: item.itemName,
      description: item.description || '',
      categoryId: item.categoryId,
      price: item.price,
      dietaryLabel: item.dietaryLabel || '',
      availabilityStatus: item.availabilityStatus || 'AVAILABLE'
    });
  }

  onDeleteConfirm(item: MenuItem): void {
    this.itemToDelete = item;
    this.showDeleteDialog = true;
  }

  onDeleteConfirmed(): void {
    if (!this.itemToDelete) return;
    this.errorMessage = '';
    this.successMessage = '';

    this.service.delete(this.itemToDelete.menuItemId!).subscribe({
      next: () => {
        this.successMessage = 'Menu item deleted.';
        this.loadItemsAndCategories();
        this.showDeleteDialog = false;
        this.itemToDelete = null;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.showDeleteDialog = false;
        this.itemToDelete = null;
      }
    });
  }

  resetForm(): void {
    this.editingItem = null;
    this.itemForm.reset({ availabilityStatus: 'AVAILABLE', categoryId: '' });
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.currentPage.set(1);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }
}
