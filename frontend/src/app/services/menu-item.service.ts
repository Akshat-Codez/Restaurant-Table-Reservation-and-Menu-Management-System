import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MenuItem, MenuItemRequest, MenuItemResponse } from '../models/menu-item.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class MenuItemService {
  private readonly baseUrl = '/api/menu-items';

  constructor(private http: HttpClient) {}

  getAll(): Observable<MenuItem[]> {
    return this.http.get<MenuItem[]>(this.baseUrl);
  }

  create(request: MenuItemRequest): Observable<MenuItem> {
    return this.http.post<MenuItem>(this.baseUrl, request);
  }

  update(id: number, request: MenuItemRequest): Observable<MenuItem> {
    return this.http.put<MenuItem>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getAvailability(): Observable<{ availableCount: number; unavailableCount: number }> {
    return this.http.get<{ availableCount: number; unavailableCount: number }>(`${this.baseUrl}/availability`);
  }
}