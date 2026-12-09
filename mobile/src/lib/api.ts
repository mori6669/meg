import { supabase } from "./supabase";

const API_BASE = (process.env.EXPO_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "");

export type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: string;
  location: string | null;
  image_urls: string[];
  status: "active" | "sold" | "hidden";
  created_at: string;
  seller_id: string;
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_BASE) throw new Error("آدرس API اپلیکیشن تنظیم نشده است.");
  const { data } = await supabase.auth.getSession();
  const headers = new Headers(init.headers);
  if (data.session?.access_token) headers.set("Authorization", `Bearer ${data.session.access_token}`);
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? "ارتباط با سرور برقرار نشد.");
  return result as T;
}

export const api = {
  products: (category?: string) => request<{ products: Product[] }>(`/api/products${category ? `?category=${encodeURIComponent(category)}` : ""}`),
  product: (id: string) => request<{ product: Product }>(`/api/products/${encodeURIComponent(id)}`),
  profile: () => request<{ profile: { id: string; email: string | null; display_name: string | null; email_verified: boolean } }>("/api/profile"),
  createProduct: (payload: Pick<Product, "title" | "description" | "price" | "category" | "condition" | "location">) =>
    request<{ product: Product }>("/api/products", { method: "POST", body: JSON.stringify(payload) }),
};