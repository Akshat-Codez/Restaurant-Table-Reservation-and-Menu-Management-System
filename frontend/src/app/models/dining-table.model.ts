export interface DiningTable {
  diningTableId?: number;
  tableNumber: number;
  capacity: number;
  status: string;
}

export interface DiningTableRequest {
  tableNumber: number;
  capacity: number;
  status: string;
}

export interface DiningTableResponse {
  success: boolean;
  data?: DiningTable;
  message?: string;
}