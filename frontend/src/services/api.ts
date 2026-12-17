// The website backend, set by VITE_API_URL in frontend/.env.
const baseURL: string = import.meta.env.VITE_API_URL

/** The full address of a backend path, for a link the browser opens itself, e.g. a file download. */
export const apiUrl = (path: string) => baseURL + path

/** A failed request: the HTTP status, and the backend's `code` when it sent one (e.g. "rate" for too many messages). */
export class ApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

/**
 * Reads JSON from the backend: `const { data } = await api.get<T>('/institute')`. Fails when the backend cannot be
 * reached or answers with an error status.
 *
 * The browser's own fetch, not a library, keeps the code every visitor downloads first small. A plain fetch also
 * matches the `<link rel="preload" as="fetch">` in index.html, so the request started there is reused, not repeated.
 */
export const api = {
  async get<T>(path: string): Promise<{ data: T }> {
    const response = await fetch(baseURL + path)
    if (!response.ok) throw new ApiError(`GET ${path} failed with status ${response.status}`, response.status)
    return { data: (await response.json()) as T }
  },

  /** Sends JSON to the backend: `await api.post('/enquiries', enquiry)`. Fails with an ApiError on an error status. */
  async post<T>(path: string, body: unknown): Promise<{ data: T }> {
    const response = await fetch(baseURL + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!response.ok) {
      const error = (await response.json().catch(() => null)) as { code?: string } | null
      throw new ApiError(`POST ${path} failed with status ${response.status}`, response.status, error?.code)
    }
    return { data: (await response.json()) as T }
  },

  /** Reads a file from the backend, e.g. `await api.file('/institute/logo')`. Fails on an error status. */
  async file(path: string): Promise<Blob> {
    const response = await fetch(baseURL + path)
    if (!response.ok) throw new ApiError(`GET ${path} failed with status ${response.status}`, response.status)
    return response.blob()
  },
}
