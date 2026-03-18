import api from "./axios";

// --- Types ---
export interface Address {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  label?: string;
  type: "SHIPPING" | "BILLING" | "BOTH";
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAddressData {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  label?: string;
  type?: "SHIPPING" | "BILLING" | "BOTH";
  isDefault?: boolean;
}

// --- API Functions ---

/** Get all user addresses (default first) */
export const getAddresses = async () => {
  const res = await api.get<Address[]>("/addresses");
  return res.data;
};

/** Get single address */
export const getAddressById = async (addressId: string) => {
  const res = await api.get<Address>(`/addresses/${addressId}`);
  return res.data;
};

/** Create new address */
export const createAddress = async (data: CreateAddressData) => {
  const res = await api.post<Address>("/addresses", data);
  return res.data;
};

/** Update address */
export const updateAddress = async (addressId: string, data: Partial<CreateAddressData>) => {
  const res = await api.patch<Address>(`/addresses/${addressId}`, data);
  return res.data;
};

/** Delete address */
export const deleteAddress = async (addressId: string) => {
  await api.delete(`/addresses/${addressId}`);
};

/** Set address as default */
export const setDefaultAddress = async (addressId: string) => {
  const res = await api.patch<Address>(`/addresses/${addressId}/default`);
  return res.data;
};
