import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Reservation, ReservationRequest } from '../models/reservation.model';
import { handleApiError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly baseUrl = '/api/reservations';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.baseUrl).pipe(catchError(handleApiError));
  }

  getById(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }

  getByDate(date: string): Observable<Reservation[]> {
    const params = new HttpParams().set('date', date);
    return this.http.get<Reservation[]>(`${this.baseUrl}/by-date`, { params }).pipe(catchError(handleApiError));
  }

  checkAvailability(tableId: number, date: string, startTime: string, endTime: string): Observable<Reservation[]> {
    const params = new HttpParams()
      .set('tableId', tableId)
      .set('date', date)
      .set('startTime', startTime)
      .set('endTime', endTime);
    return this.http.get<Reservation[]>(`${this.baseUrl}/availability`, { params }).pipe(catchError(handleApiError));
  }

  create(request: ReservationRequest): Observable<Reservation> {
    return this.http.post<Reservation>(this.baseUrl, request).pipe(catchError(handleApiError));
  }

  update(id: number, request: ReservationRequest): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.baseUrl}/${id}`, request).pipe(catchError(handleApiError));
  }

  changeStatus(id: number, status: string): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.baseUrl}/${id}/status`, { status }).pipe(catchError(handleApiError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }
}
