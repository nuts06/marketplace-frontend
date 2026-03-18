import api from "./axios";

// --- Types ---
export interface StoreOwner {
  id: string;
  email: string;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  status: "PENDING" | "ACTIVE" | "REJECTED" | "SUSPENDED";
  rejectionReason?: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  ownerId: string;
  owner?: StoreOwner;
  _count?: { products: number };
  products?: { id: string; name: string; price: number; stock: number; isActive: boolean }[];
  createdAt: string;
  updatedAt: string;
}

export interface StoresResponse {
  data: Store[];
  meta: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}

export interface ApplyStoreData {
  name: string;
  description?: string;
  logo?: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
}

// --- API Functions ---

/** Apply to become a seller (create store with PENDING status) */
export const applyStore = async (data: ApplyStoreData) => {
  const res = await api.post<Store>("/stores/apply", data);
  return res.data;
};

/** Get all stores (paginated) */
export const getStores = async (query?: {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortType?: "asc" | "desc";
  status?: string;
}) => {
  const res = await api.get<StoresResponse>("/stores", { params: query });
  return res.data;
};

/** Get my store (seller) */
export const getMyStore = async () => {
  const res = await api.get<Store>("/stores/my-store");
  return res.data;
};

/** Get store by ID */
export const getStoreById = async (storeId: string) => {
  const res = await api.get<Store>(`/stores/${storeId}`);
  return res.data;
};

/** Update own store (seller — only name, description, logo) */
export const updateStore = async (
  storeId: string,
  data: { name?: string; description?: string; logo?: string | null }
) => {
  const res = await api.patch<Store>(`/stores/${storeId}`, data);
  return res.data;
};

/** Update store status (admin only) */
export const updateStoreStatus = async (
  storeId: string,
  data: { status: "ACTIVE" | "REJECTED" | "SUSPENDED"; rejectionReason?: string }
) => {
  const res = await api.patch<Store>(`/stores/${storeId}/status`, data);
  return res.data;
};

/** Delete rejected store (so seller can re-apply) */
export const deleteMyStore = async () => {
  await api.delete("/stores/my-store");
};
