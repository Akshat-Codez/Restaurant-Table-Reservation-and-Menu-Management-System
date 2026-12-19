export interface DiningTable {
  tableId?: number;
  tableNumber: string;
  seatingCapacity: number;
  sectionName: string;
  tableStatus: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE' | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DiningTableRequest {
  tableNumber: string;
  seatingCapacity: number;
  sectionName: string;
  tableStatus: string;
}
