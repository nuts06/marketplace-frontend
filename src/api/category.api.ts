import api from "./axios";

// --- Types ---
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
  parentId: string | null;
  parent?: { id: string; name: string; slug: string } | null;
  children?: Category[];
  products?: { id: string; name: string; price: number; sku: string }[];
  _count?: { children: number; products: number };
  createdAt: string;
  updatedAt: string;
}

export interface CategoriesResponse {
  data: Category[];
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
}

// --- API Functions ---

/** Get all categories (flat paginated list) */
export const getCategories = async (query?: {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortType?: "asc" | "desc";
  isActive?: string;
}) => {
  const res = await api.get<CategoriesResponse>("/categories", { params: query });
  return res.data;
};

/** Get category tree (hierarchical) */
export const getCategoryTree = async () => {
  const res = await api.get<Category[]>("/categories/tree");
  return res.data;
};

/** Get category by ID */
export const getCategoryById = async (categoryId: string) => {
  const res = await api.get<Category>(`/categories/${categoryId}`);
  return res.data;
};

/** Get category by slug */
export const getCategoryBySlug = async (slug: string) => {
  const res = await api.get<Category>(`/categories/slug/${slug}`);
  return res.data;
};

/** Create category (admin only) */
export const createCategory = async (data: {
  name: string;
  description?: string;
  parentId?: string | null;
}) => {
  const res = await api.post<Category>("/categories", data);
  return res.data;
};

/** Update category (admin only) */
export const updateCategory = async (
  categoryId: string,
  data: { name?: string; description?: string; isActive?: boolean; parentId?: string | null }
) => {
  const res = await api.patch<Category>(`/categories/${categoryId}`, data);
  return res.data;
};

/** Delete category (admin only) */
export const deleteCategory = async (categoryId: string) => {
  await api.delete(`/categories/${categoryId}`);
};
