const apiBaseUrl =
  (import.meta as { env?: Record<string, string> }).env?.VITE_API_URL ??
  "http://localhost:4001";

const tokenStorageKey = "ems_token";
const tokenRefreshedEventName = "ems_token_refreshed";

const getStoredToken = () => {
  return localStorage.getItem(tokenStorageKey);
};

const setStoredToken = (token: string) => {
  localStorage.setItem(tokenStorageKey, token);
  window.dispatchEvent(new Event(tokenRefreshedEventName));
};

const clearStoredToken = () => {
  localStorage.removeItem(tokenStorageKey);
  window.dispatchEvent(new Event(tokenRefreshedEventName));
};

const refreshAccessToken = async () => {
  const res = await fetch(`${apiBaseUrl}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({}),
  });

  if (!res.ok) {
    clearStoredToken();
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Refresh failed: ${res.status}`);
  }

  const body = (await res.json()) as { token: string };
  if (!body?.token) {
    clearStoredToken();
    throw new Error("Refresh failed: missing token");
  }

  setStoredToken(body.token);
  return body.token;
};

const request = async <T>(
  path: string,
  init: RequestInit,
  token?: string,
  hasRetried?: boolean,
): Promise<T> => {
  const effectiveToken = token ?? getStoredToken() ?? undefined;

  const res = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.headers ?? {}),
      ...(effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : {}),
    },
  });

  if (res.status === 401 && !hasRetried) {
    const nextToken = await refreshAccessToken();
    return request<T>(path, init, nextToken, true);
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
};

export const apiClient = {
  get: async <T>(path: string, token?: string): Promise<T> => {
    return request<T>(path, {}, token);
  },

  post: async <T>(path: string, data: unknown, token?: string): Promise<T> => {
    return request<T>(
      path,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      },
      token,
    );
  },

  put: async <T>(path: string, data: unknown, token?: string): Promise<T> => {
    return request<T>(
      path,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      },
      token,
    );
  },

  del: async (path: string, token?: string): Promise<void> => {
    await request<void>(
      path,
      {
        method: "DELETE",
      },
      token,
    );
  },
};
