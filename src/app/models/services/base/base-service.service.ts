import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BaseService {
  constructor(private http: HttpClient) {}

  // Obtener el token desde sessionStorage
  get token(): string {
    return sessionStorage?.getItem('token')! || '';
  }

  // Crear los encabezados con el token
  createHeaders(token: string): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
  }

  postItem<T = any>(
    url: string,
    data: any,
    headers = this.createHeaders(this.token),
  ): Observable<T> {
    return this.http.post<T>(url, data, { headers });
  }

  postItemSinToken<T = any>(
    url: string,
    data: any,
    options: { headers?: HttpHeaders } = {},
  ): Observable<T> {
    return this.http.post<T>(url, data, options);
  }

  putItem<T = any>(
    url: string,
    data: any,
    headers = this.createHeaders(this.token),
  ): Observable<T> {
    return this.http.put<T>(url, data, { headers });
  }

  delItem<T = any>(
    url: string,
    headers = this.createHeaders(this.token),
  ): Observable<T> {
    return this.http.delete<T>(url, { headers });
  }

  getItems<T = any>(
    url: string,
    headers = this.createHeaders(this.token),
  ): Observable<T> {
    return this.http.get<T>(url, { headers });
  }

  getItemsWithParams<T = any>(
    url: string,
    loginUser?: { email?: string; password?: string },
  ): Observable<T> {
    const params = new HttpParams()
      .set('username', loginUser?.email || '')
      .set('password', loginUser?.password || '');

    return this.http.get<T>(url, { params });
  }

  postItemImage<T = any>(
    url: string,
    formData: any,
    headers: HttpHeaders = new HttpHeaders({ 'x-token': this.token }),
  ): Observable<T> {
    return this.http.post<T>(url, formData, { headers });
  }
}
