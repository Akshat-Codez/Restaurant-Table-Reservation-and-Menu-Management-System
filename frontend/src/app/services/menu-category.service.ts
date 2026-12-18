import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MenuCategory, MenuCategoryRequest, MenuCategoryResponse } from '../models/menu-category.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MenuCategoryService {
  private readonly baseUrl = '/api/menu-categories';

  constructor(private http: HttpClient) {}

  getAll(): Observable<MenuCategory[]> {
    return this.http.get<MenuCategory[]>(this.baseUrl);
  }

  create(request: MenuCategoryRequest): Observable<MenuCategory> {
    return this.http.post<MenuCategory>(this.baseUrl, request);
  }

  update(id: number, request: MenuCategoryRequest): Observable<MenuCategory> {
    return this.http.put<MenuCategory>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}