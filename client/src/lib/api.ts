export type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
};

export type ApiFailure = {
  success: false;
  message: string;
  errors?: Array<{ field: string; message: string }>;
};

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type User = {
  id: string;
  username: string;
  email: string;
  role: "user" | "admin";
  isVerified: boolean;
};

export type Session = {
  _id: string;
  ip: string;
  userAgent: string;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:3000/api/auth";

let accessToken: string | null = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export class ApiError extends Error {
  status: number;
  errors?: ApiFailure["errors"];

  constructor(message: string, status: number, errors?: ApiFailure["errors"]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  retry?: boolean;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token = accessToken, retry = true } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (
    response.status === 401 &&
    retry &&
    path !== "/login" &&
    path !== "/refresh" &&
    path !== "/register"
  ) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return request<T>(path, { ...options, token: accessToken, retry: false });
    }
  }

  if (!response.ok || !payload || payload.success === false) {
    throw new ApiError(
      payload && "message" in payload ? payload.message : "Request failed",
      response.status,
      payload && "errors" in payload ? payload.errors : undefined
    );
  }

  return payload.data;
}

export async function refreshSession() {
  try {
    const data = await request<{ user: User; accessToken: string }>("/refresh", {
      method: "POST",
      retry: false,
      token: null,
    });
    accessToken = data.accessToken;
    return data;
  } catch {
    accessToken = null;
    return null;
  }
}

export const authApi = {
  register(input: { username: string; email: string; password: string }) {
    return request<{
      user: User;
      otp: { expiresInMinutes: number; emailSent?: boolean; debugOtp?: string };
    }>("/register", { method: "POST", body: input, token: null, retry: false });
  },

  verifyOtp(input: { email: string; otp: string }) {
    return request<{ user: User }>("/verify-otp", {
      method: "POST",
      body: input,
      token: null,
      retry: false,
    });
  },

  resendOtp(email: string) {
    return request<{ otp: { expiresInMinutes: number; emailSent?: boolean; debugOtp?: string } }>(
      "/resend-otp",
      {
        method: "POST",
        body: { email },
        token: null,
        retry: false,
      }
    );
  },

  login(input: { email: string; password: string }) {
    return request<{ user: User; accessToken: string }>("/login", {
      method: "POST",
      body: input,
      token: null,
      retry: false,
    }).then((data) => {
      accessToken = data.accessToken;
      return data;
    });
  },

  me() {
    return request<{ user: User }>("/me");
  },

  logout() {
    return request<null>("/logout", { method: "POST", token: null, retry: false }).finally(
      () => {
        accessToken = null;
      }
    );
  },

  logoutAll() {
    return request<null>("/logout-all", { method: "POST" }).finally(() => {
      accessToken = null;
    });
  },

  sessions() {
    return request<{ sessions: Session[]; currentSessionId: string }>("/sessions");
  },

  revokeSession(sessionId: string) {
    return request<null>(`/sessions/${sessionId}`, { method: "DELETE" });
  },

  forgotPassword(email: string) {
    return request<{ otp: { expiresInMinutes: number; emailSent?: boolean; debugOtp?: string } }>(
      "/forgot-password",
      {
        method: "POST",
        body: { email },
        token: null,
        retry: false,
      }
    );
  },

  resetPassword(input: { email: string; otp: string; password: string }) {
    return request<{ user: User }>("/reset-password", {
      method: "POST",
      body: input,
      token: null,
      retry: false,
    });
  },
};
