import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Car } from '../models/car.model';

@Injectable({
  providedIn: 'root',
})
export class CarService {
  private apiUrl = 'http://localhost:3000/cars';

  constructor(private http: HttpClient) {}

  findAll(): Observable<Car[]> {
    return this.http.get<Car[]>(this.apiUrl);
  }

  create(carData: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, carData);
  }

  update(id: number, carData: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, carData);
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
