const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api'

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API error (${response.status}): ${response.statusText}`)
  }

  return (await response.json()) as T
}

export interface HealthResponse {
  status: string
  service: string
}

export function checkBackendHealth() {
  return apiFetch<HealthResponse>('/health')
}
