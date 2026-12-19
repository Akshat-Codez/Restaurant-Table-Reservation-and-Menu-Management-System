import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MenuCategory, MenuCategoryRequest } from '../models/menu-category.model';
import { handleApiError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class MenuCategoryService {
  private readonly baseUrl = '/api/menu-categories';

  constructor(private http: HttpClient) {}

  getAll(): Observable<MenuCategory[]> {
    return this.http.get<MenuCategory[]>(this.baseUrl).pipe(catchError(handleApiError));
  }

  getById(id: number): Observable<MenuCategory> {
    return this.http.get<MenuCategory>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }

  create(request: MenuCategoryRequest): Observable<MenuCategory> {
    return this.http.post<MenuCategory>(this.baseUrl, request).pipe(catchError(handleApiError));
  }

  update(id: number, request: MenuCategoryRequest): Observable<MenuCategory> {
    return this.http.put<MenuCategory>(`${this.baseUrl}/${id}`, request).pipe(catchError(handleApiError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleApiError));
  }
}
