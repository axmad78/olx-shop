// ---------------------------------------------------------------------------
// API SERVICE LAYER
// ---------------------------------------------------------------------------
// This is the single place the frontend talks to the backend from.
// The full contract (routes, methods, request/response JSON) is documented
// in /API_SPEC.md at the project root — send that file to the backend dev.
//
// Until VITE_API_URL is set (or a real request fails), every function below
// falls back to local mock data, so the UI keeps working during frontend-only
// development. Once the backend is live, just set VITE_API_URL in `.env`
// (copy `.env.example`) and everything switches to real data automatically.
//
// IMAGES: every image/avatar field the backend returns is either a full
// absolute URL (e.g. "http://127.0.0.1:8000/media/products/1.jpg") or null.
// Uploads are sent as multipart/form-data (see createListing/updateListing/
// updateProfile below) — never as JSON — because they carry real files.
// ---------------------------------------------------------------------------

import type {
  Category,
  Listing,
  ListingFilters,
  Conversation,
  ChatMessage,
  MyAd,
  User,
  AuthResponse,
  DashboardStats,
} from "./types";
import {
  mockCategories,
  mockListings,
  mockConversations,
  mockMessagesByConversation,
  mockMyAds,
} from "./mockData";
import { PLACEHOLDER_AVATAR } from "./image";

const BASE_URL = import.meta.env.VITE_API_URL as string | undefined;
const USE_MOCKS = !BASE_URL;

function authHeaders(): HeadersInit {
  const token = localStorage.getItem("olx_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const isFormData = options.body instanceof FormData;

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      // Don't set Content-Type for FormData - the browser sets the
      // multipart boundary itself, and overriding it breaks the upload.
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`API ${res.status} ${path}: ${body}`);
  }
  if (res.status === 204) {
    return undefined as unknown as T;
  }
  return res.json() as Promise<T>;
}

// Wraps a real API call with a mock fallback, so the frontend degrades
// gracefully to demo data if the backend is missing or unreachable.
async function withFallback<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (USE_MOCKS) return fallback;
  try {
    return await fn();
  } catch (err) {
    console.warn("[api] falling back to mock data:", err);
    return fallback;
  }
}

// ---- Categories -----------------------------------------------------------

export function getCategories(): Promise<Category[]> {
  return withFallback(() => request<Category[]>("/categories"), mockCategories);
}

// ---- Listings ---------------------------------------------------------------

export function getListings(filters: ListingFilters = {}): Promise<Listing[]> {
  const qs = new URLSearchParams(
    Object.entries(filters).reduce((acc, [k, v]) => {
      if (v !== undefined && v !== "") acc[k] = String(v);
      return acc;
    }, {} as Record<string, string>)
  ).toString();

  return withFallback(
    () => request<Listing[]>(`/listings${qs ? `?${qs}` : ""}`),
    filterMockListings(filters)
  );
}

export function getListing(id: number): Promise<Listing | undefined> {
  return withFallback(
    () => request<Listing>(`/listings/${id}`),
    mockListings.find((l) => l.id === id)
  );
}

/**
 * Fields for creating/editing a listing. `images` holds real File objects
 * (from an <input type="file multiple">) - they're sent as
 * multipart/form-data so the backend can save them as real ImageField
 * files (see app/views.py -> ListingListCreateView.post on the backend).
 */
export interface ListingPayload {
  title?: string;
  category?: string;
  price?: string;
  location?: string;
  description?: string;
  condition?: "new" | "used";
  images?: File[];
}

function listingPayloadToFormData(data: ListingPayload): FormData {
  const form = new FormData();
  if (data.title !== undefined) form.append("title", data.title);
  if (data.category !== undefined) form.append("category", data.category);
  if (data.price !== undefined) form.append("price", data.price);
  if (data.location !== undefined) form.append("location", data.location);
  if (data.description !== undefined) form.append("description", data.description);
  if (data.condition !== undefined) form.append("condition", data.condition);
  (data.images ?? []).forEach((file) => form.append("images", file));
  return form;
}

export function createListing(data: ListingPayload): Promise<Listing> {
  return request<Listing>("/listings", {
    method: "POST",
    body: listingPayloadToFormData(data),
  });
}

export function updateListing(id: number, data: ListingPayload): Promise<Listing> {
  return request<Listing>(`/listings/${id}`, {
    method: "PATCH",
    body: listingPayloadToFormData(data),
  });
}

export function deleteListing(id: number): Promise<void> {
  return request<void>(`/listings/${id}`, { method: "DELETE" });
}

function filterMockListings(filters: ListingFilters): Listing[] {
  let result = [...mockListings];
  if (filters.category && filters.category !== "All Categories") {
    result = result.filter((l) => l.category === filters.category);
  }
  if (filters.q) {
    const q = filters.q.toLowerCase();
    result = result.filter((l) => l.title.toLowerCase().includes(q));
  }
  return result;
}

// ---- Favorites --------------------------------------------------------------

export function getFavorites(): Promise<Listing[]> {
  return withFallback(
    () => request<Listing[]>("/favorites"),
    mockListings.filter((l) => l.isFavorite)
  );
}

export function toggleFavorite(listingId: number): Promise<{ isFavorite: boolean }> {
  return withFallback(
    () => request<{ isFavorite: boolean }>(`/favorites/${listingId}`, { method: "POST" }),
    { isFavorite: true }
  );
}

// ---- Auth ---------------------------------------------------------------
// NOTE: while VITE_API_URL isn't set (frontend-only / demo mode), these
// fall back to a fake session so Login/Register/Dashboard are fully
// clickable without a backend. Once the real endpoints exist, the fallback
// is only used if the request itself fails (see withFallback above).

function mockUserFor(name: string, email: string): User {
  return {
    id: Date.now(),
    name,
    email,
    avatar: PLACEHOLDER_AVATAR,
  };
}

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] || "User";
  return local
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return withFallback(
    () =>
      request<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    { token: `mock-token-${Date.now()}`, user: mockUserFor(nameFromEmail(email), email) }
  );
}

export function register(name: string, email: string, password: string): Promise<AuthResponse> {
  return withFallback(
    () =>
      request<AuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      }),
    { token: `mock-token-${Date.now()}`, user: mockUserFor(name, email) }
  );
}

export function getCurrentUser(): Promise<User> {
  let cached: User | null = null;
  try {
    const raw = localStorage.getItem("olx_user");
    cached = raw ? (JSON.parse(raw) as User) : null;
  } catch {
    cached = null;
  }
  return withFallback(
    () => request<User>("/auth/me"),
    cached ?? mockUserFor("Demo User", "demo@olx.uz")
  );
}

/** Updates the logged-in user's profile. Pass `avatar` (a File from an
 * <input type="file">) to upload/replace the profile picture. */
export function updateProfile(data: { name?: string; phone?: string; avatar?: File }): Promise<User> {
  const form = new FormData();
  if (data.name !== undefined) form.append("name", data.name);
  if (data.phone !== undefined) form.append("phone", data.phone);
  if (data.avatar) form.append("avatar", data.avatar);

  return request<User>("/auth/me", { method: "PATCH", body: form });
}

// ---- Chat -----------------------------------------------------------------

export function getConversations(): Promise<Conversation[]> {
  return withFallback(() => request<Conversation[]>("/conversations"), mockConversations);
}

export function getMessages(conversationId: number): Promise<ChatMessage[]> {
  return withFallback(
    () => request<ChatMessage[]>(`/conversations/${conversationId}/messages`),
    mockMessagesByConversation[conversationId] ?? []
  );
}

export function sendMessage(conversationId: number, text: string): Promise<ChatMessage> {
  return withFallback(
    () =>
      request<ChatMessage>(`/conversations/${conversationId}/messages`, {
        method: "POST",
        body: JSON.stringify({ text }),
      }),
    { id: Date.now(), from: "me", text, time: "now" }
  );
}

// ---- Dashboard --------------------------------------------------------------

export function getMyAds(): Promise<MyAd[]> {
  return withFallback(() => request<MyAd[]>("/dashboard/ads"), mockMyAds);
}

export function getDashboardStats(): Promise<DashboardStats> {
  return withFallback(() => request<DashboardStats>("/dashboard/stats"), {
    activeAds: mockMyAds.filter((a) => a.status === "active").length,
    totalViews: mockMyAds.reduce((sum, a) => sum + a.views, 0),
    totalFavorites: mockListings.filter((l) => l.isFavorite).length,
    unreadMessages: mockConversations.reduce((sum, c) => sum + c.unread, 0),
  });
}
