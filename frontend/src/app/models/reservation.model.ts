export interface Reservation {
  reservationId?: number;
  customerName: string;
  partySize: number;
  diningTableId?: number | null;
  tableNumber?: number | null;
  reservationDate?: string | null;
  reservationTime?: string | null;
  specialRequests?: string | null;
  status: string;
}

export interface ReservationRequest {
  customerName: string;
  partySize: number;
  diningTableId?: number | null;
  reservationDate?: string | null;
  reservationTime?: string | null;
  specialRequests?: string | null;
  status?: string;
}

export interface ReservationResponse {
  success: boolean;
  data?: Reservation;
  message?: string;
}

export interface AvailabilityCheck {
  date: string;
  time: string;
  partySize: number;
}

export interface AvailabilityResponse {
  available: boolean;
  message?: string;
  availableTables?: Array<{ diningTableId: number; tableNumber: number; capacity: number }>;
}