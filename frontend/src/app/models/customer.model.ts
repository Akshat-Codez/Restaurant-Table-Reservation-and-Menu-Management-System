export interface Customer {
  customerId?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  status: string;
}

export interface CustomerRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  status?: string;
}

export interface CustomerResponse {
  success: boolean;
  data?: Customer;
  message?: string;
}