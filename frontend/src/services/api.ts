// The website backend, set by VITE_API_URL in frontend/.env.
const baseURL: string = import.meta.env.VITE_API_URL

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
    if (!response.ok) throw new Error(`GET ${path} failed with status ${response.status}`)
    return { data: (await response.json()) as T }
  },
}
