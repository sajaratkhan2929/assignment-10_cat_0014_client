export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  // Ask Better Auth for a JWT using the login cookie
  const authUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:5000";
  const tokenRes = await fetch(`${authUrl}/api/auth/token`, { credentials: 'include' });
  const token = tokenRes.ok ? (await tokenRes.json()).token : null;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}
