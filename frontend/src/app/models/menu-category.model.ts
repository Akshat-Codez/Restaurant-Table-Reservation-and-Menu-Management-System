export interface MenuCategory {
  categoryId: number;
  categoryName: string;
  description?: string | null;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MenuCategoryRequest {
  categoryName: string;
  description?: string | null;
  active?: boolean;
}
