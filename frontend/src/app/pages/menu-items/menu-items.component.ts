import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MenuItemService } from '../../services/menu-item.service';
import { MenuItem, MenuItemRequest } from '../../models/menu-item.model';
import { MenuCategoryService } from '../../services/menu-category.service';
import { MenuCategory } from '../../models/menu-category.model';
import { DataTableComponent, ColumnDef } from '../../components/data-table/data-table.component';
import { ConfirmationDialogComponent } from '../../components/confirmation-dialog/confirmation-dialog.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-menu-items',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DataTableComponent, ConfirmationDialogComponent, StatusBadgeComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Menu Items</h1>
          <p class="text-muted mb-0">Manage menu items</p>
        </div>
      </div>

      <div class="container">
        <div class="row">
          <div class="col-lg-8">
            <app-data-table
              [title]="'Menu Items'"
              [columns]="columns"
              [data]="items()"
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
                <h5 class="mb-0">{{ editingItem ? 'Edit Item' : 'Add Menu Item' }}</h5>
                @if (editingItem) {
                  <button class="btn btn-sm btn-outline-secondary" (click)="resetForm()">Cancel</button>
                }
              </div>
              <div class="card-body">
                <form [formGroup]="itemForm" (ngSubmit)="onSubmit()">
                  <div class="mb-3">
                    <label for="itemName" class="form-label fw-medium">Item Name <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="itemName" formControlName="itemName" placeholder="e.g., Caesar Salad">
                    @if (itemForm.get('itemName')?.invalid && itemForm.get('itemName')?.touched) {
                      <div class="text-danger small mt-1">Item name is required</div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="itemCode" class="form-label">Item Code <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="itemCode" formControlName="itemCode" placeholder="e.g., STR-001">
                    @if (itemForm.get('itemCode')?.invalid && itemForm.get('itemCode')?.touched) {
                      <div class="text-danger small mt-1">Item code is required</div>
                    }
                  </div>

                  <div class="mb-3 row">
                    <div class="col-md-6">
                      <label for="price" class="form-label fw-medium">Price <span class="text-danger">*</span></label>
                      <input type="number" class="form-control" id="price" formControlName="price" step="0.01" placeholder="0.00">
                    </div>
                    <div class="col-md-4">
                      <label for="categoryId" class="form-label fw-medium">Category <span class="text-danger">*</span></label>
                      <select class="form-select" id="categoryId" formControlName="categoryId" required>
                        <option value="" disabled>Select category</option>
                        @for (cat of availableCategories(); track cat.categoryId) {
                          <option [value]="cat.categoryId">{{ cat.categoryName }}</option>
                        }
                      </select>
                    </div>
                    <div class="col-md-2">
                      <label class="form-label">Status</label>
                      <select class="form-select" formControlName="availabilityStatus">
                        <option value="AVAILABLE">Available</option>
                        <option value="UNAVAILABLE">Unavailable</option>
                      </select>
                    </div>
                  </div>

                  <div class="mb-3 row">
                    <div class="col-md-6">
                      <label for="dietaryLabel" class="form-label">Dietary Label</label>
                      <input type="text" class="form-control" id="dietaryLabel" formControlName="dietaryLabel" placeholder="e.g., Vegetarian, Gluten-Free">
                    </div>
                    <div class="col-md-6">
                      <label for="availabilityStatus" class="form-label">Availability Status</label>
                      <select class="form-select" formControlName="availabilityStatus">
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
  private fb = inject(FormBuilder);
  private categoryService = inject(MenuCategoryService);

  items = signal<MenuItem[]>([]);
  availableCategories = signal<MenuCategory[]>([]);
  loading = false;
  submitting = false;
  totalItems = 0;
  currentPage = 1;
  searchTerm = '';
  editingItem: MenuItem | null = null;
  itemToDelete: MenuItem | null = null;
  showDeleteDialog = false;

  columns: ColumnDef[] = [
    { key: 'menuItemId', header: 'ID', type: 'number', width: '60px' },
    { key: 'itemName', header: 'Name' },
    { key: 'itemCode', header: 'Code' },
    { key: 'categoryName', header: 'Category' },
    { key: 'price', header: 'Price', type: 'currency' },
    { key: 'availabilityStatus', header: 'Status', type: 'status', width: '100px' },
  ];

  itemForm: FormGroup = this.fb.group({
    itemName: ['', Validators.required],
    itemCode: ['', Validators.required],
    categoryId: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    dietaryLabel: [''],
    availabilityStatus: ['AVAILABLE']
  });

  ngOnInit(): void {
    this.loadItemsAndCategories();
  }

  loadItemsAndCategories(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (data) => {
        this.items.set(data);
        this.totalItems = data.length;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });

    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.availableCategories.set(data);
      },
      error: () => {}
    });
  }

  onSubmit(): void {
    if (this.itemForm.invalid) return;

    this.submitting = true;
    const request: MenuItemRequest = this.itemForm.value;

    const operation = this.editingItem
      ? this.service.update(this.editingItem.menuItemId!, request)
      : this.service.create(request);

    operation.subscribe({
      next: () => {
        this.loadItemsAndCategories();
        this.resetForm();
        this.submitting = false;
      },
      error: () => {
        this.submitting = false;
      }
    });
  }

  onEdit(item: MenuItem): void {
    this.editingItem = item;
    this.itemForm.patchValue({
      itemName: item.itemName,
      itemCode: item.itemCode,
      categoryId: item.categoryId || '',
      price: item.price || 0,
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

    this.service.delete(this.itemToDelete.menuItemId!).subscribe({
      next: () => {
        this.loadItemsAndCategories();
        this.showDeleteDialog = false;
        this.itemToDelete = null;
      },
      error: () => {
        this.showDeleteDialog = false;
        this.itemToDelete = null;
      }
    });
  }

  resetForm(): void {
    this.editingItem = null;
    this.itemForm.reset({
      price: 0,
      availabilityStatus: 'AVAILABLE'
    });
  }

  onSearch(term: string): void {
    this.searchTerm = term;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }
}