export const API = 'http://localhost:8080';
export const AUTH_TOKEN_KEY = 'jwtToken';

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface AuthResponse {
  token?: string;
  tokenType?: string;
  username?: string;
  email?: string;
  message?: string;
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getAuthToken(): string | null {
  const storage = getStorage();
  return storage ? storage.getItem(AUTH_TOKEN_KEY) : null;
}

export function saveAuthToken(token: string): void {
  const storage = getStorage();
  if (storage) {
    storage.setItem(AUTH_TOKEN_KEY, token);
  }
}

export function clearAuthToken(): void {
  const storage = getStorage();
  if (storage) {
    storage.removeItem(AUTH_TOKEN_KEY);
  }
}

export function isAuthenticated(): boolean {
  return Boolean(getAuthToken());
}

async function handleJsonResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof payload === 'string' ? payload : payload?.message || `Request failed: ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export async function register(user: RegisterRequest): Promise<AuthResponse> {
  const res = await fetch(`${API}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  });

  return handleJsonResponse<AuthResponse>(res);
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const res = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  return handleJsonResponse<AuthResponse>(res);
}
