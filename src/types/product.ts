/**
 * Product types
 */

export interface CreateProductInput {
  name: string;
  description?: string;
  price: number;
  image?: string;
  category?: string;
  stock?: number;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  price?: number;
  image?: string;
  category?: string;
  stock?: number;
}

export interface ListProductsQuery {
  category?: string;
  search?: string;
  page: number;
  limit: number;
}

export interface Product {
  id: string;
  merchantId: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  category?: string;
  stock?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListProductsResponse {
  success: boolean;
  data: {
    products: Product[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}