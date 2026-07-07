// Shared data types for the OLX-style marketplace frontend.
// These types define the exact JSON shape the backend API is expected
// to send/receive. Share this file (or its shapes) with the backend team.
//
// NOTE ON IMAGES: every image/avatar field below is `string | null`. The
// backend returns a full absolute URL (e.g.
// "http://127.0.0.1:8000/media/products/1.jpg") when a real file was
// uploaded, and `null` when there isn't one yet. The frontend is
// responsible for falling back to a placeholder wherever it renders one of
// these fields - see src/app/lib/image.ts -> resolveImage().

export interface Category {
  name: string;
  slug: string; // e.g. "cars" — used in API calls / URLs
  icon: string; // icon key, mapped to a lucide-react icon on the frontend
  color: string;
  iconColor: string;
  image: string | null; // if set, the frontend shows this instead of `icon`
}

export interface Listing {
  id: number;
  title: string;
  price: string;
  location: string;
  date: string; // display string, e.g. "Today, 10:24"
  image: string | null;
  images?: (string | null)[]; // full gallery, used on the product detail page
  verified: boolean;
  category: string;
  views: number;
  isFavorite: boolean;
  description?: string;
  sellerName?: string;
  sellerAvatar?: string | null;
  sellerPhone?: string;
}

export interface Conversation {
  id: number;
  name: string;
  avatar: string | null;
  lastMessage: string;
  time: string;
  unread: number;
  product: string;
  productPrice: string;
  productImage: string | null;
  online: boolean;
}

export interface ChatMessage {
  id: number;
  from: "me" | "them";
  text: string;
  time: string;
}

export interface MyAd {
  id: number;
  title: string;
  price: string;
  status: "active" | "sold" | "paused" | "expired";
  views: number;
  date: string;
  image: string | null;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  avatar?: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface DashboardStats {
  activeAds: number;
  totalViews: number;
  totalFavorites: number;
  unreadMessages: number;
}

// Query params supported by GET /listings (see API_SPEC.md)
export interface ListingFilters {
  category?: string;
  q?: string;
  location?: string;
  priceMin?: number;
  priceMax?: number;
  condition?: "all" | "new" | "used";
  sortBy?: "newest" | "price_asc" | "price_desc" | "popular";
  page?: number;
  pageSize?: number;
}
