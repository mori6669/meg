export type Product = {
  id: string
  title: string
  description: string
  price: number
  category: string
  condition: string
  location: string | null
  image_urls: string[]
  status: "active" | "sold" | "hidden"
  created_at: string
  seller_id: string
}

export function getProductAccessToken() {
  if (typeof window === "undefined") return null
  return window.localStorage.getItem("meg-access-token")
}

export async function productRequest(path: string, init: RequestInit = {}) {
  const token = getProductAccessToken()
  const headers = new Headers(init.headers)
  if (token) headers.set("Authorization", `Bearer ${token}`)
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json")
  return fetch(path, { ...init, headers })
}
