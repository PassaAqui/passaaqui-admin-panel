const BASE_URL = "http://localhost:8080/api";

async function customFetch(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;

  const config = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    credentials: "include",
  };

  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    let errorData = {};
    try {
      errorData = await response.json();
    } catch (e) {
      errorData = { message: "Erro desconhecido no servidor" };
    }
    throw { response: { data: errorData, status: response.status } };
  }

  if (response.status === 204) {
    return { data: null };
  }

  const data = await response.json();
  return { data };
}

export const api = {
  get: (endpoint) => customFetch(endpoint, { method: "GET" }),
  post: (endpoint, body) => customFetch(endpoint, { method: "POST", body }),
  put: (endpoint, body) => customFetch(endpoint, { method: "PUT", body }),
  delete: (endpoint) => customFetch(endpoint, { method: "DELETE" }),
};
