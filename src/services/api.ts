import type { ApiResponse, ApiError } from "../types";

const BASE_URL = "http://localhost:8080/api";

async function customFetch<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const url = `${BASE_URL}${endpoint}`;

  const config: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    },
    credentials: "include",
  };

  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    let errorData: { message?: string } = {};
    try {
      errorData = await response.json();
    } catch {
      errorData = { message: "Erro desconhecido no servidor" };
    }
    throw { response: { data: errorData, status: response.status } } as ApiError;
  }

  if (response.status === 204) {
    return { data: null as T };
  }

  const data = await response.json();
  return { data };
}

async function multipartFetch<T>(endpoint: string, method: string, body: FormData): Promise<ApiResponse<T>> {
  const url = `${BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    method,
    body,
    credentials: "include",
  });

  if (!response.ok) {
    let errorData: { message?: string } = {};
    try {
      errorData = await response.json();
    } catch {
      errorData = { message: "Erro desconhecido no servidor" };
    }
    throw { response: { data: errorData, status: response.status } } as ApiError;
  }

  if (response.status === 204) {
    return { data: null as T };
  }

  const data = await response.json();
  return { data };
}

export const api = {
  get: <T>(endpoint: string) => customFetch<T>(endpoint, { method: "GET" }),
  post: <T>(endpoint: string, body?: unknown) => customFetch<T>(endpoint, { method: "POST", body }),
  put: <T>(endpoint: string, body?: unknown) => customFetch<T>(endpoint, { method: "PUT", body }),
  delete: <T>(endpoint: string) => customFetch<T>(endpoint, { method: "DELETE" }),
  postMultipart: <T>(endpoint: string, body: FormData) => multipartFetch<T>(endpoint, "POST", body),
  putMultipart: <T>(endpoint: string, body: FormData) => multipartFetch<T>(endpoint, "PUT", body),
};
