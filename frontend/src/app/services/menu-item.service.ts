import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MenuItem, MenuItemRequest } from '../models/menu-item.model';
import { handleApiError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class MenuItemService {
  private readonly baseUrl = '/api/menu-items';

  constructor(private http: HttpClient) {}

  getAll(categoryId?: number, availabilityStatus?: string): Observable<MenuItem[]> {
    let params = new HttpParams();
    if (categoryId != null) {
      params = params.set('categoryId', categoryId);
    }
    if (availabilityStatus) {
      params = params.set('availabilityStatus', availabilityStatus);
    }
    return this.http.get<MenuItem[]>(this.baseUrl, { params }).pipe(catchError(handleApiError));
  }

  getById(id: number): Observable<MenuItem> {
    return this.http.get<MenuItem>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }

  create(request: MenuItemRequest): Observable<MenuItem> {
    return this.http.post<MenuItem>(this.baseUrl, request).pipe(catchError(handleApiError));
  }

  update(id: number, request: MenuItemRequest): Observable<MenuItem> {
    return this.http.put<MenuItem>(`${this.baseUrl}/${id}`, request).pipe(catchError(handleApiError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }
}
