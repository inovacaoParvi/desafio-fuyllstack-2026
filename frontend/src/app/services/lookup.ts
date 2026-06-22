import { Injectable } from '@angular/core'; // Apenas o import padrão, sem duplicar
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Brand, Store } from '../models/car.model';

@Injectable({
  providedIn: 'root',
})
export class LookupService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getBrands(): Observable<Brand[]> {
    return this.http.get<Brand[]>(`${this.baseUrl}/brands`);
  }

  getStoresByBrand(brandId: number): Observable<Store[]> {
    return this.http.get<Store[]>(`${this.baseUrl}/stores?brandId=${brandId}`);
  }
}
