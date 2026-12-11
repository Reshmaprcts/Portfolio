const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('portfolio-token')
  const headers = new Headers(options.headers)
  if (options.body) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  if (response.status === 204) return undefined as T

  const result = await response.json().catch(() => null) as { message?: string } | null
  if (!response.ok) {
    throw new Error(result?.message ?? (response.status === 401 ? 'Please sign in again.' : 'Something went wrong.'))
  }
  return result as T
}
