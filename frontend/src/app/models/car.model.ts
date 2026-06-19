export interface Brand {
  id: number;
  name: string;
}

export interface Store {
  id: number;
  name: string;
  brandId: number;
}

export interface Car {
  id?: number;
  model: string;
  version: string;
  year: string;
  mileage: string;
  price: number;
  description?: string;
  images?: string;
  brandId: number;
  storeId: number;
  brand?: Brand;
  store?: Store;
}
