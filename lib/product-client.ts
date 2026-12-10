export type Product = {
  id: string
  title: string
  description: string
  price: number
  currency_code: string
  category: string
  condition: string
  location: string | null
  image_urls: string[]
  status: "active" | "sold" | "hidden"
  created_at: string
  seller_id: string
}

/** Session tokens are HttpOnly cookies and are never exposed to browser JavaScript. */
export async function productRequest(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json")
  const options: RequestInit = { ...init, headers, credentials: "same-origin", cache: "no-store" }
  const response = await fetch(path, options)
  if (response.status !== 401 || path.startsWith("/api/auth/")) return response
  const refreshed = await fetch("/api/auth/refresh", { method: "POST", credentials: "same-origin", cache: "no-store" })
  if (!refreshed.ok) return response
  return fetch(path, options)
}
