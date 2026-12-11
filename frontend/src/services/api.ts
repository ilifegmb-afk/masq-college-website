import axios from 'axios'

// The website backend, set by VITE_API_URL in frontend/.env.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})
