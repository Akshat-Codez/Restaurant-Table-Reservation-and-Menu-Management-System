export interface Reservation {
  reservationId?: number;
  reservationCode?: string;
  customerId: number;
  customerName?: string;
  tableId: number;
  tableNumber?: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  guestCount: number;
  status: 'BOOKED' | 'CHECKED_IN' | 'COMPLETED' | 'CANCELLED' | string;
  specialRequest?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReservationRequest {
  customerId: number;
  tableId: number;
  reservationDate: string;
  startTime: string;
  endTime: string;
  guestCount: number;
  status?: string;
  specialRequest?: string | null;
}
