import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DiningTable, DiningTableRequest } from '../models/dining-table.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DiningTableService {
  private readonly baseUrl = '/api/dining-tables';

  constructor(private http: HttpClient) {}

  getAll(): Observable<DiningTable[]> {
    return this.http.get<DiningTable[]>(this.baseUrl);
  }

  create(request: DiningTableRequest): Observable<DiningTable> {
    return this.http.post<DiningTable>(this.baseUrl, request);
  }

  update(id: number, request: DiningTableRequest): Observable<DiningTable> {
    return this.http.put<DiningTable>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}