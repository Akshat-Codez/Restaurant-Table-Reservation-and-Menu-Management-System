import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DiningTable, DiningTableRequest } from '../models/dining-table.model';
import { handleApiError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class DiningTableService {
  private readonly baseUrl = '/api/dining-tables';

  constructor(private http: HttpClient) {}

  getAll(tableStatus?: string): Observable<DiningTable[]> {
    let params = new HttpParams();
    if (tableStatus) {
      params = params.set('tableStatus', tableStatus);
    }
    return this.http.get<DiningTable[]>(this.baseUrl, { params }).pipe(catchError(handleApiError));
  }

  getById(id: number): Observable<DiningTable> {
    return this.http.get<DiningTable>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }

  create(request: DiningTableRequest): Observable<DiningTable> {
    return this.http.post<DiningTable>(this.baseUrl, request).pipe(catchError(handleApiError));
  }

  update(id: number, request: DiningTableRequest): Observable<DiningTable> {
    return this.http.put<DiningTable>(`${this.baseUrl}/${id}`, request).pipe(catchError(handleApiError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }
}
