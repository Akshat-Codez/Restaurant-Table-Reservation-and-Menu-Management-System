import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Reservation, ReservationRequest, AvailabilityCheck, AvailabilityResponse } from '../models/reservation.model';
import { DiningTable } from '../models/dining-table.model';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly baseUrl = '/api/reservations';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.baseUrl);
  }

  create(request: ReservationRequest): Observable<Reservation> {
    return this.http.post<Reservation>(this.baseUrl, request);
  }

  update(id: number, request: ReservationRequest): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getByDate(date: string): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.baseUrl}/by-date?date=${date}`);
  }

  getAvailability(): Observable<{ availableTables: DiningTable[] }> {
    return this.http.get<{ availableTables: DiningTable[] }>(`${this.baseUrl}/availability`);
  }
}