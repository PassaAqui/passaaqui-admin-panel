export interface AuthUser {
  id: string;
  email: string;
  role: string;
  adminType: string;
  name: string;
}

export interface JwtPayload {
  sub: string;
  role: string;
  adminType?: string;
}

export interface BaseUser {
  id: number;
  email: string;
  name: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface Tourist extends BaseUser {
  documentId: string;
  deviceId?: string;
  currentXP?: number;
  level?: number;
}

export interface Shopkeeper extends BaseUser {
  documentId: string;
  companyName: string;
  description?: string;
  category?: Category;
}

export interface Admin extends BaseUser {
  adminType: string;
}

export interface City {
  id: number;
  name: string;
  description: string;
  state: string;
  ibgeCode: string;
  region: string;
  microRegion: string;
  mesoRegion: string;
  stateName: string;
  regionCode: number;
  minLatitude?: number;
  maxLatitude?: number;
  minLongitude?: number;
  maxLongitude?: number;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  xpCost: number;
  shopkeeper: Shopkeeper;
  category: Category;
  createdAt: string;
  updatedAt: string;
}

export interface Poi {
  id: number;
  name: string;
  description: string;
  xpReward: number;
  latitude: number;
  longitude: number;
  minLatitude: number;
  maxLatitude: number;
  minLongitude: number;
  maxLongitude: number;
  city: City;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

export type UserType = "TOURIST" | "SHOPKEEPER" | "ADMIN";

export type ModalMode = "CREATE" | "EDIT" | "VIEW";

export interface ModalConfig {
  show: boolean;
  type: UserType;
  mode: ModalMode;
  data: Tourist | Shopkeeper | Admin | null;
}

export interface ApiResponse<T> {
  data: T;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface ApiError {
  response: {
    data: { message?: string };
    status: number;
  };
}

export interface ChartData {
  d: string;
  v: number;
}

export interface FormData {
  name?: string;
  email?: string;
  documentId?: string;
  companyName?: string;
  adminType: string;
  password?: string;
  confirm_password?: string;
}
