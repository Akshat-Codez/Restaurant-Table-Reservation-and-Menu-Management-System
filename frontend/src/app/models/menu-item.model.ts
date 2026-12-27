export interface MenuItem {
  menuItemId?: number;
  itemCode: string;
  itemName: string;
  description?: string | null;
  categoryId: number;
  categoryName?: string;
  price: number | null;
  dietaryLabel?: string | null;
  availabilityStatus: 'AVAILABLE' | 'UNAVAILABLE' | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MenuItemRequest {
  itemCode: string;
  itemName: string;
  description?: string | null;
  categoryId: number;
  price: number;
  dietaryLabel?: string | null;
  availabilityStatus?: string;
}
