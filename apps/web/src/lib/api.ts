import { ofetch } from 'ofetch'

export const api = ofetch.create({
  baseURL: import.meta.env.API_URL,
  timeout: 10000,
  retry: 1,
})
