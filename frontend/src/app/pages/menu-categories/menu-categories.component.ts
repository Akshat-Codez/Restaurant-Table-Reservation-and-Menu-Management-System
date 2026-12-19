import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MenuCategoryService } from '../../services/menu-category.service';
import { MenuCategory, MenuCategoryRequest } from '../../models/menu-category.model';
import { DataTableComponent, ColumnDef } from '../../components/data-table/data-table.component';
import { ConfirmationDialogComponent } from '../../components/confirmation-dialog/confirmation-dialog.component';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';

@Component({
  selector: 'app-menu-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DataTableComponent, ConfirmationDialogComponent, StatusBadgeComponent],
  template: `
    <div class="container-fluid py-4">
      <div class="page-header">
        <div class="container">
          <h1 class="page-title">Menu Categories</h1>
          <p class="text-muted mb-0">Manage menu categories</p>
        </div>
      </div>

      <div class="container">
        <div class="row">
          <div class="col-lg-8">
            <app-data-table
              [title]="'Menu Categories'"
              [columns]="columns"
              [data]="categories()"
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
                    @if (categoryForm.get('categoryName')?.invalid && categoryForm.get('categoryName')?.touched) {
                      <div class="text-danger small mt-1">Category name is required</div>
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
  loading = false;
  submitting = false;
  totalItems = 0;
  currentPage = 1;
  searchTerm = '';
  editingCategory: MenuCategory | null = null;
  showDeleteDialog = false;
  categoryToDelete: MenuCategory | null = null;

  columns: ColumnDef[] = [
    { key: 'categoryId', header: 'ID', type: 'number', width: '60px' },
    { key: 'categoryName', header: 'Name' },
    { key: 'description', header: 'Description' },
    { key: 'active', header: 'Status', type: 'status', width: '100px' },
  ];

  categoryForm: FormGroup = this.fb.group({
    categoryName: ['', Validators.required],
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
        this.totalItems = data.length;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) return;

    this.submitting = true;
    const request: MenuCategoryRequest = this.categoryForm.value;

    const operation = this.editingCategory
      ? this.service.update(this.editingCategory.categoryId, request)
      : this.service.create(request);

    operation.subscribe({
      next: () => {
        this.loadCategories();
        this.resetForm();
        this.submitting = false;
      },
      error: () => {
        this.submitting = false;
      }
    });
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

    this.service.delete(this.categoryToDelete.categoryId).subscribe({
      next: () => {
        this.loadCategories();
        this.showDeleteDialog = false;
        this.categoryToDelete = null;
      },
      error: () => {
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
    this.searchTerm = term;
    // For simplicity, filtering is done client-side in this example
    // In a real app, you'd make an API call with the search term
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }
}