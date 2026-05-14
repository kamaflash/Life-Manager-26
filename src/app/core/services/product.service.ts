import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../enviroments/environment';

const API_URL = `${environment.baseUrlSpring}products`;
const API_URL_INVENTORY = `${environment.baseUrlSpring}inventory`;

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  constructor(private http: HttpClient) {}

  /**
   * Busca productos disponibles para un personaje
   */
  searchProducts(characterId: number, filters: any): Observable<any> {
    return this.http.post(`${API_URL}/shopping/${characterId}/search`, filters);
  }
  searchProductsForCategory(category:string, filters: any): Observable<any> {
    return this.http.post(`${API_URL}/category/${category}/search`, filters);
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
  buyProduct(characterId: number, productId: number, quantity: number): Observable<any> {
    return this.http.post(`${API_URL_INVENTORY}/buy`, { characterId, productId, quantity });
  }

   // 🔥 NUEVO MÉTODO: Comprar múltiples productos
  buyMultipleProducts(characterId: number, purchases: any[]): Observable<any> {
    const body = {
      characterId: characterId,
      items: purchases.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    };
    return this.http.post(`${API_URL}/${characterId}/buy-multiple`, body);
  }
}
