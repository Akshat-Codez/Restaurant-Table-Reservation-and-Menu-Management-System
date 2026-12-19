import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MenuCategoryService } from '../../services/menu-category.service';
import { MenuCategory, MenuCategoryRequest } from '../../models/menu-category.model';
import { DataTableComponent, ColumnDef } from '../../components/data-table/data-table.component';
import { ConfirmationDialogComponent } from '../../components/confirmation-dialog/confirmation-dialog.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';

@Component({
  selector: 'app-menu-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DataTableComponent, ConfirmationDialogComponent, StatusBadgeComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Menu Categories</h1>
          <p class="text-muted mb-0">Manage menu categories and active status</p>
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
              [title]="'Menu Categories'"
              [columns]="columns"
              [data]="pagedCategories()"
              [idKey]="'categoryId'"
              [loading]="loading"
              [searchable]="true"
              [paginationEnabled]="true"
              [pageSize]="pageSize"
              [page]="currentPage()"
              [totalItems]="filteredCategories().length"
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
                <h5 class="mb-0">{{ editingCategory ? 'Edit Category' : 'Add Category' }}</h5>
                @if (editingCategory) {
                  <button class="btn btn-sm btn-outline-secondary" (click)="resetForm()">Cancel</button>
                }
              </div>
              <div class="card-body">
                <form [formGroup]="categoryForm" (ngSubmit)="onSubmit()">
                  <div class="mb-3">
                    <label for="categoryName" class="form-label fw-medium">Category Name <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" id="categoryName" formControlName="categoryName" placeholder="e.g., Starters, Main Course">
                    @if (categoryForm.get('categoryName')?.touched && categoryForm.get('categoryName')?.errors) {
                      <div class="text-danger small mt-1">
                        @if (categoryForm.get('categoryName')?.errors?.['required']) {
                          Category name is required
                        } @else if (categoryForm.get('categoryName')?.errors?.['maxlength']) {
                          Category name cannot exceed 100 characters
                        }
                      </div>
                    }
                  </div>

                  <div class="mb-3">
                    <label for="description" class="form-label">Description</label>
                    <textarea class="form-control" id="description" formControlName="description" rows="3" placeholder="Optional description"></textarea>
                  </div>

                  <div class="mb-3 form-check form-switch">
                    <input class="form-check-input" type="checkbox" id="active" formControlName="active">
                    <label class="form-check-label" for="active">Active</label>
                  </div>

                  <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="categoryForm.invalid || submitting">
                      @if (submitting) {
                        <span class="spinner-border spinner-border-sm me-2"></span>
                      }
                      {{ editingCategory ? 'Update' : 'Create' }}
                    </button>
                    @if (editingCategory) {
                      <button type="button" class="btn btn-outline-secondary" (click)="resetForm()">Cancel</button>
                    }
                  </div>
                </form>
              </div>
            </div>

            @if (selectedCategory) {
              <div class="card mt-3">
                <div class="card-header d-flex justify-content-between align-items-center">
                  <h6 class="mb-0">Category Details</h6>
                  <button class="btn-close" (click)="selectedCategory = null"></button>
                </div>
                <div class="card-body small">
                  <p class="mb-1"><strong>ID:</strong> {{ selectedCategory.categoryId }}</p>
                  <p class="mb-1"><strong>Name:</strong> {{ selectedCategory.categoryName }}</p>
                  <p class="mb-1"><strong>Description:</strong> {{ selectedCategory.description || '—' }}</p>
                  <p class="mb-0"><strong>Status:</strong> <app-status-badge [status]="selectedCategory.active" /></p>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <app-confirmation-dialog
        [isOpen]="showDeleteDialog"
        title="Delete Category"
        [message]="'Are you sure you want to delete ' + (categoryToDelete?.categoryName || 'this category') + '?'"
        confirmText="Delete"
        cancelText="Cancel"
        (confirm)="onDeleteConfirmed()"
        (close)="showDeleteDialog = false"
      />
    </div>
  `
})
export class MenuCategoriesComponent implements OnInit {
  private service = inject(MenuCategoryService);
  private fb = inject(FormBuilder);

  categories = signal<MenuCategory[]>([]);
  searchTerm = signal('');
  currentPage = signal(1);
  readonly pageSize = 10;

  filteredCategories = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return this.categories();
    return this.categories().filter(c =>
      c.categoryName.toLowerCase().includes(term) ||
      (c.description || '').toLowerCase().includes(term)
    );
  });

  pagedCategories = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredCategories().slice(start, start + this.pageSize);
  });

  loading = false;
  submitting = false;
  errorMessage = '';
  successMessage = '';
  editingCategory: MenuCategory | null = null;
  selectedCategory: MenuCategory | null = null;
  categoryToDelete: MenuCategory | null = null;
  showDeleteDialog = false;

  columns: ColumnDef[] = [
    { key: 'categoryId', header: 'ID', type: 'number', width: '60px' },
    { key: 'categoryName', header: 'Name' },
    { key: 'description', header: 'Description' },
    { key: 'active', header: 'Status', type: 'status', width: '100px' },
    { key: 'actions', header: 'Actions', type: 'actions', width: '130px' }
  ];

  categoryForm: FormGroup = this.fb.group({
    categoryName: ['', [Validators.required, Validators.maxLength(100)]],
    description: [''],
    active: [true]
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (data) => {
        this.categories.set(data);
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';
    const request: MenuCategoryRequest = this.categoryForm.value;

    const operation = this.editingCategory
      ? this.service.update(this.editingCategory.categoryId, request)
      : this.service.create(request);

    operation.subscribe({
      next: () => {
        this.successMessage = this.editingCategory ? 'Category updated.' : 'Category created.';
        this.loadCategories();
        this.resetForm();
        this.submitting = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.submitting = false;
      }
    });
  }

  onDetails(category: MenuCategory): void {
    this.selectedCategory = category;
  }

  onEdit(category: MenuCategory): void {
    this.editingCategory = category;
    this.categoryForm.patchValue({
      categoryName: category.categoryName,
      description: category.description || '',
      active: category.active
    });
  }

  onDeleteConfirm(category: MenuCategory): void {
    this.categoryToDelete = category;
    this.showDeleteDialog = true;
  }

  onDeleteConfirmed(): void {
    if (!this.categoryToDelete) return;
    this.errorMessage = '';
    this.successMessage = '';

    this.service.delete(this.categoryToDelete.categoryId).subscribe({
      next: () => {
        this.successMessage = 'Category deleted.';
        this.loadCategories();
        this.showDeleteDialog = false;
        this.categoryToDelete = null;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.showDeleteDialog = false;
        this.categoryToDelete = null;
      }
    });
  }

  resetForm(): void {
    this.editingCategory = null;
    this.categoryForm.reset({ active: true });
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.currentPage.set(1);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }
}
