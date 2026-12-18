export interface MenuItem {
  menuItemId?: number;
  itemName: string;
  itemCode: string;
  categoryId: number | null;
  price: number;
  dietaryLabel?: string | null;
  availabilityStatus: string;
  categoryName?: string;
}

export interface MenuItemRequest {
  itemName: string;
  itemCode: string;
  categoryId: number;
  price: number;
  dietaryLabel?: string | null;
  availabilityStatus?: string;
}

export interface MenuItemResponse {
  success: boolean;
  data?: MenuItem;
  message?: string;
}