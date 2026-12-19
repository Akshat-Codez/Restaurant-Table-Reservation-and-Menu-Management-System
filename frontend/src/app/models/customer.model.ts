export interface Customer {
  customerId?: number;
  customerName: string;
  phone: string;
  email?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerRequest {
  customerName: string;
  phone: string;
  email?: string | null;
  notes?: string | null;
}
