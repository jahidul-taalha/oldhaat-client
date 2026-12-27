const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:5000/api" : "");

export const getToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("oldhaat_token");
};

export const setToken = (token) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("oldhaat_token", token);
};

export const clearToken = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("oldhaat_token");
};

export const apiRequest = async (path, options = {}) => {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message || "Something went wrong";
    const error = new Error(message);
    error.status = response.status;
    error.errors = data?.errors || [];
    throw error;
  }

  return data;
};
