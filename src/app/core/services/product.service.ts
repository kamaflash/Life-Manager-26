import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../enviroments/environment';

const API_URL = `${environment.baseUrlSpring}products`;

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  constructor(private http: HttpClient) {}

  /**
   * Busca productos disponibles para un personaje
   */
  searchProducts(characterId: number, filters: any): Observable<any> {
    return this.http.post(`${API_URL}/available/${characterId}/search`, filters);
  }

  /**
   * Obtiene un producto con sus efectos
   */
  getProductWithEffects(productId: number): Observable<any> {
    return this.http.get(`${API_URL}/${productId}/full`);
  }

  /**
   * Compra un producto
   */
  buyProduct(characterId: number, productId: number): Observable<any> {
    return this.http.post(`${API_URL}/buy`, { characterId, productId });
  }
}
