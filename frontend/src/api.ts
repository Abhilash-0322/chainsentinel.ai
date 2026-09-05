const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

export class ApiError extends Error {
  status: number

  constructor(message: string, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  if (!response.ok) {
    let detail = `Request failed (${response.status})`
    try {
      const body = await response.json() as { detail?: string }
      detail = body.detail || detail
    } catch {
      // Keep the useful status-based error when the API doesn't return JSON.
    }
    throw new ApiError(detail, response.status)
  }

  return response.json() as Promise<T>
}

export async function uploadContract(file: File, language: string): Promise<unknown> {
  const body = new FormData()
  body.append('file', file)
  body.append('language', language)
  const response = await fetch(`${API_BASE}/api/contracts/upload-and-analyze`, {
    method: 'POST',
    body,
  })
  if (!response.ok) throw new ApiError(`Upload failed (${response.status})`, response.status)
  return response.json()
}

export function websocketUrl(): string {
  return `${API_BASE.replace(/^http/, 'ws')}/ws`
}

export { API_BASE }
