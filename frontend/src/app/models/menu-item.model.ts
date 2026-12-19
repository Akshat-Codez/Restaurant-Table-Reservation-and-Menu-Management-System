export interface MenuItem {
  menuItemId?: number;
  itemCode: string;
  itemName: string;
  categoryId: number;
  categoryName?: string;
  price: number;
  dietaryLabel?: string | null;
  availabilityStatus: 'AVAILABLE' | 'UNAVAILABLE' | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MenuItemRequest {
  itemCode: string;
  itemName: string;
  categoryId: number;
  price: number;
  dietaryLabel?: string | null;
  availabilityStatus?: string;
}
