import api from "./axios";

// --- Types ---
export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
}

export interface ProductCreator {
  id: string;
  email: string;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number | null;
  sku: string;
  isActive: boolean;
  category: ProductCategory | null;
  createdBy: ProductCreator;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsResponse {
  data: Product[];
  meta: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}

export interface ProductQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortType?: "asc" | "desc";
  categoryId?: string;
  isActive?: string;
}

// --- API Functions ---

/** Get paginated products list with optional filters */
export const getProducts = async (query?: ProductQuery) => {
  const res = await api.get<ProductsResponse>("/products", { params: query });
  return res.data;
};

/** Get single product by ID */
export const getProductById = async (productId: string) => {
  const res = await api.get<Product>(`/products/${productId}`);
  return res.data;
};

/** Create a new product (seller) */
export const createProduct = async (data: {
  name: string;
  description?: string;
  price: number;
  stock?: number;
  sku: string;
  categoryId?: string;
}) => {
  const res = await api.post<Product>("/products", data);
  return res.data;
};

/** Update a product (admin) */
export const updateProduct = async (
  productId: string,
  data: {
    name?: string;
    description?: string;
    price?: number;
    stock?: number;
    categoryId?: string | null;
    isActive?: boolean;
  }
) => {
  const res = await api.patch<Product>(`/products/${productId}`, data);
  return res.data;
};

/** Delete a product (admin) */
export const deleteProduct = async (productId: string) => {
  await api.delete(`/products/${productId}`);
};
