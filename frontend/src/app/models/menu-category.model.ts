export interface MenuCategory {
  categoryId: number;
  categoryName: string;
  description?: string | null;
}

export interface MenuCategoryRequest {
  categoryName: string;
  description?: string | null;
}

export interface MenuCategoryResponse {
  success: boolean;
  data?: MenuCategory;
  message?: string;
}