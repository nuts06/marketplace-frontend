import api from "./axios";

// --- Types ---
export interface User {
  id: string;
  email: string;
  roles: string[];
  createdAt: string;
}

export interface UsersResponse {
  data: User[];
  meta: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}

// --- API Functions ---

/** Get all users (admin only, paginated) */
export const getUsers = async (query?: {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortType?: "asc" | "desc";
}) => {
  const res = await api.get<UsersResponse>("/users", { params: query });
  return res.data;
};

/** Get user by ID (admin only) */
export const getUserById = async (userId: string) => {
  const res = await api.get<User>(`/users/${userId}`);
  return res.data;
};

/** Update user roles (admin only) */
export const updateUserRoles = async (userId: string, roles: string[]) => {
  const res = await api.patch<User>(`/users/${userId}/roles`, { roles });
  return res.data;
};
