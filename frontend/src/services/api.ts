import axios from 'axios'

// The website backend. Set VITE_API_URL in frontend/.env to change it.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
})
