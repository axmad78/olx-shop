import { useState, useRef } from "react";
import {
  Search, MapPin, ChevronDown, Heart, Bell, MessageSquare, User,
  Plus, Star, BadgeCheck, Phone, Share2, Bookmark, Eye, ArrowLeft,
  Filter, SlidersHorizontal, Grid3X3, List, Send, Paperclip,
  Smile, Image as ImageIcon, MoreVertical, Edit3, Trash2,
  TrendingUp, Package, BarChart2, Settings, LogOut, Home,
  Car, Building2, Smartphone, Briefcase, Shirt, Sofa, Wrench,
  ChevronRight, Facebook, Instagram, Twitter, Youtube, Download,
  Clock, Tag, Shield, RefreshCw, X, Check, AlertCircle,
  ChevronLeft, ZoomIn, ExternalLink, Mail
} from "lucide-react";
import type { Listing } from "./lib/types";
import {
  useCategories,
  useListings,
  useConversations,
  useMessages,
  useMyAds,
} from "./lib/hooks";
import * as api from "./lib/api";
import { AuthProvider, useAuth } from "./lib/auth";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PostAdPage from "./pages/PostAdPage";
import {
  resolveImage,
  PLACEHOLDER_AVATAR,
  PLACEHOLDER_LISTING_IMAGE,
} from "./lib/image";
import { ImageWithFallback } from "./components/figma/ImageWithFallback";

type Page = "home" | "product" | "dashboard" | "chat" | "login" | "register" | "post-ad";

const BLUE = "#2563EB";

// Maps the icon *name* the backend sends (Category.icon) to an actual
// lucide-react component. Keep this in sync with API_SPEC.md.
const CATEGORY_ICONS: Record<string, any> = {
  Car, Building2, Smartphone, Phone, Briefcase, Shirt, Sofa, Wrench,
};

// Static demo gallery used only while a listing has no `images` from the API.
const fallbackGalleryImages = [
  "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=520&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1616788494707-ec28f08d05a1?w=800&h=520&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&h=520&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?w=800&h=520&fit=crop&auto=format",
];

function CategoryTile({ cat }: { cat: import("./lib/types").Category }) {
  const [imgFailed, setImgFailed] = useState(false);
  const Icon = CATEGORY_ICONS[cat.icon] ?? Tag;

  if (cat.image && !imgFailed) {
    return (
      <div className="w-12 h-12 rounded-xl overflow-hidden transition-transform group-hover:scale-110 bg-muted">
        <img
          src={cat.image}
          alt={cat.name}
          className="w-full h-full object-cover"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
      style={{ background: cat.color }}
    >
      <Icon className="w-6 h-6" style={{ color: cat.iconColor }} />
    </div>
  );
}

function Navbar({ page, setPage }: { page: Page; setPage: (p: Page) => void }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [location, setLocation] = useState("Tashkent");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const categories = useCategories();
  const { user, isAuthenticated, logout } = useAuth();

  function handlePostAd() {
    setPage(isAuthenticated ? "post-ad" : "login");
  }

  function handleAccountClick() {
    if (!isAuthenticated) {
      setPage("login");
      return;
    }
    setAccountMenuOpen((o) => !o);
  }

  function handleLogout() {
    logout();
    setAccountMenuOpen(false);
    setPage("home");
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="max-w-[1440px] mx-auto px-6">
        <div className="flex items-center gap-4 h-16">
          {/* Logo */}
          <button
            onClick={() => setPage("home")}
            className="flex items-center gap-2 shrink-0"
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: BLUE }}>
              <Tag className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-foreground tracking-tight">
              OLX
            </span>
          </button>

          {/* Search bar */}
          <div className="flex flex-1 items-center max-w-2xl rounded-xl border border-border bg-muted overflow-hidden focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/20 transition-all">
            {/* Category dropdown */}
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="appearance-none h-10 pl-3 pr-7 text-sm font-medium text-foreground bg-transparent border-r border-border cursor-pointer outline-none"
              >
                <option>All Categories</option>
                {categories.map((c) => <option key={c.name}>{c.name}</option>)}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for anything..."
              className="flex-1 h-10 px-3 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <button
              className="h-10 px-4 flex items-center gap-2 text-white text-sm font-medium transition-opacity hover:opacity-90"
              style={{ background: BLUE }}
            >
              <Search className="w-4 h-4" />
              Search
            </button>
          </div>

          {/* Location */}
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors shrink-0">
            <MapPin className="w-4 h-4" style={{ color: BLUE }} />
            <span className="font-medium">{location}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <button
              onClick={() => setPage("chat")}
              className="relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <MessageSquare className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">2</span>
            </button>
            <button className="relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <div className="relative">
              <button
                onClick={handleAccountClick}
                className="flex items-center gap-2 h-9 px-3 rounded-xl hover:bg-muted text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <div className="w-6 h-6 rounded-full overflow-hidden bg-muted shrink-0">
                  <ImageWithFallback
                    src={resolveImage(user?.avatar, PLACEHOLDER_AVATAR)}
                    fallbackSrc={PLACEHOLDER_AVATAR}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span>{isAuthenticated ? user?.name?.split(" ")[0] : "Kirish"}</span>
              </button>
              {accountMenuOpen && isAuthenticated && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setAccountMenuOpen(false)} />
                  <div className="absolute right-0 top-11 z-50 w-56 rounded-xl border border-border bg-card shadow-lg overflow-hidden">
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-sm font-semibold text-foreground truncate">{user?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                    <button
                      onClick={() => { setAccountMenuOpen(false); setPage("dashboard"); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
                    >
                      <User className="w-4 h-4 text-muted-foreground" /> Mening kabinetim
                    </button>
                    <button
                      onClick={() => { setAccountMenuOpen(false); setPage("chat"); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 text-muted-foreground" /> Xabarlar
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-border"
                    >
                      <LogOut className="w-4 h-4" /> Chiqish
                    </button>
                  </div>
                </>
              )}
            </div>
            <button
              onClick={handlePostAd}
              className="flex items-center gap-2 h-9 px-4 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 hover:shadow-md"
              style={{ background: BLUE }}
            >
              <Plus className="w-4 h-4" />
              Post Ad
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function ProductCard({
  listing,
  onClick,
}: {
  listing: Listing;
  onClick: () => void;
}) {
  const [fav, setFav] = useState(listing.isFavorite);

  return (
    <div
      onClick={onClick}
      className="group bg-card rounded-2xl border border-border overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative overflow-hidden bg-muted aspect-[16/11]">
        <ImageWithFallback
          src={resolveImage(listing.image)}
          fallbackSrc={PLACEHOLDER_LISTING_IMAGE}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <button
          onClick={(e) => { e.stopPropagation(); setFav(!fav); api.toggleFavorite(listing.id); }}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm transition-transform hover:scale-110"
        >
          <Heart className={`w-4 h-4 ${fav ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
        </button>
        <div className="absolute top-2.5 left-2.5">
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-foreground">
            {listing.category}
          </span>
        </div>
      </div>
      <div className="p-3.5">
        <p className="font-semibold text-sm text-foreground line-clamp-2 leading-snug mb-1.5">{listing.title}</p>
        <p className="text-base font-bold mb-2" style={{ color: BLUE }}>{listing.price}</p>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{listing.location.split(",")[0]}</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{listing.date}</span>
        </div>
        {listing.verified && (
          <div className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-600">
            <BadgeCheck className="w-3.5 h-3.5" />
            Verified Seller
          </div>
        )}
        <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
          <Eye className="w-3 h-3" />
          <span>{listing.views.toLocaleString()} views</span>
        </div>
      </div>
    </div>
  );
}

function FilterSidebar() {
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [condition, setCondition] = useState("all");
  const [region, setRegion] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const categories = useCategories();

  return (
    <aside className="w-64 shrink-0">
      <div className="bg-card rounded-2xl border border-border p-5 sticky top-20">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-sm text-foreground flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4" style={{ color: BLUE }} />
            Filters
          </h3>
          <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
            <RefreshCw className="w-3 h-3" /> Reset
          </button>
        </div>

        <div className="space-y-5">
          {/* Category */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Category</label>
            <div className="space-y-1">
              {categories.map((c) => (
                <label key={c.name} className="flex items-center gap-2.5 cursor-pointer group">
                  <input type="checkbox" className="w-3.5 h-3.5 rounded accent-[#2563EB]" />
                  <span className="text-sm text-foreground group-hover:text-[#2563EB] transition-colors">{c.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Price Range</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                className="w-full h-8 px-2 text-sm rounded-lg border border-border bg-muted outline-none focus:border-[#2563EB] transition-colors"
              />
              <input
                type="number"
                placeholder="Max"
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                className="w-full h-8 px-2 text-sm rounded-lg border border-border bg-muted outline-none focus:border-[#2563EB] transition-colors"
              />
            </div>
          </div>

          {/* Condition */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Condition</label>
            {["all", "new", "used", "refurbished"].map((c) => (
              <label key={c} className="flex items-center gap-2.5 cursor-pointer mb-1">
                <input
                  type="radio"
                  name="condition"
                  value={c}
                  checked={condition === c}
                  onChange={() => setCondition(c)}
                  className="accent-[#2563EB]"
                />
                <span className="text-sm text-foreground capitalize">{c === "all" ? "All" : c}</span>
              </label>
            ))}
          </div>

          {/* Region */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Region</label>
            <div className="relative">
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full h-8 px-2 pr-7 text-sm rounded-lg border border-border bg-muted outline-none appearance-none focus:border-[#2563EB] transition-colors"
              >
                <option value="">All Regions</option>
                <option>Tashkent</option>
                <option>Samarkand</option>
                <option>Bukhara</option>
                <option>Fergana</option>
                <option>Namangan</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Sort */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Sort By</label>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full h-8 px-2 pr-7 text-sm rounded-lg border border-border bg-muted outline-none appearance-none focus:border-[#2563EB] transition-colors"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          <button
            className="w-full h-9 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90"
            style={{ background: BLUE }}
          >
            Apply Filters
          </button>
        </div>
      </div>
    </aside>
  );
}

function HomePage({ setPage }: { setPage: (p: Page) => void }) {
  const categories = useCategories();
  const { listings } = useListings();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #3b82f6 100%)" }}
      >
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)",
          backgroundSize: "60px 60px"
        }} />
        <div className="max-w-[1440px] mx-auto px-6 py-16 relative">
          <div className="max-w-2xl">
            <p className="text-blue-200 text-sm font-semibold uppercase tracking-widest mb-3">OLX — Uzbekistan's Marketplace</p>
            <h1 className="text-4xl font-extrabold text-white mb-3 leading-tight tracking-tight">
              Buy & Sell Anything,<br />Anywhere in Uzbekistan
            </h1>
            <p className="text-blue-100 text-base mb-8">Join 2.4 million active buyers and sellers. Find the best deals near you.</p>

            <div className="flex gap-3">
              <div className="flex-1 flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl px-4 h-12">
                <Search className="w-5 h-5 text-white/60" />
                <input
                  type="text"
                  placeholder="What are you looking for?"
                  className="flex-1 bg-transparent text-white placeholder:text-white/60 text-sm outline-none"
                />
              </div>
              <button className="px-6 h-12 rounded-xl bg-white text-sm font-bold transition-all hover:shadow-lg hover:-translate-y-0.5" style={{ color: BLUE }}>
                Search
              </button>
              <button
                className="px-6 h-12 rounded-xl bg-white/10 border border-white/30 text-white text-sm font-semibold hover:bg-white/20 transition-all flex items-center gap-2"
                onClick={() => {}}
              >
                <Plus className="w-4 h-4" />
                Post Ad Free
              </button>
            </div>

            <div className="flex gap-6 mt-6">
              {[["2.4M+", "Active Users"], ["840K+", "Active Listings"], ["98%", "Satisfaction"]].map(([val, label]) => (
                <div key={label}>
                  <p className="text-white font-bold text-xl">{val}</p>
                  <p className="text-blue-200 text-xs">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 py-10">
        {/* Categories */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-foreground">Browse Categories</h2>
            <button className="text-sm font-medium flex items-center gap-1 transition-colors hover:opacity-80" style={{ color: BLUE }}>
              See all <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-8 gap-3">
            {categories.map((cat) => (
              <button
                key={cat.name}
                className="group flex flex-col items-center gap-2.5 p-4 rounded-2xl border border-border bg-card hover:border-transparent hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
              >
                <CategoryTile cat={cat} />
                <span className="text-xs font-semibold text-foreground text-center leading-tight">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main content: Filter + Listings */}
        <div className="flex gap-6">
          <FilterSidebar />

          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold text-foreground">Featured Listings</h2>
                <p className="text-sm text-muted-foreground mt-0.5">1,248 results found</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="w-9 h-9 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors">
                  <Grid3X3 className="w-4 h-4 text-muted-foreground" />
                </button>
                <button className="w-9 h-9 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors">
                  <List className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              {listings.map((l) => (
                <ProductCard key={l.id} listing={l} onClick={() => setPage("product")} />
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <button
                className="h-10 px-8 rounded-xl border-2 text-sm font-semibold transition-all hover:shadow-md hover:-translate-y-0.5"
                style={{ borderColor: BLUE, color: BLUE }}
              >
                Load More Listings
              </button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

function ProductPage({ setPage }: { setPage: (p: Page) => void }) {
  const [activeImg, setActiveImg] = useState(0);
  const [favd, setFavd] = useState(false);
  const { listings } = useListings();
  const rawImages = listings[0]?.images;
  const galleryImages =
    rawImages && rawImages.length > 0
      ? rawImages.map((img) => resolveImage(img))
      : fallbackGalleryImages;

  const specs = [
    ["Year", "2022"],
    ["Make", "BMW"],
    ["Model", "5 Series"],
    ["Trim", "530i xDrive"],
    ["Mileage", "28,400 km"],
    ["Fuel Type", "Petrol"],
    ["Transmission", "Automatic"],
    ["Body Type", "Sedan"],
    ["Colour", "Alpine White"],
    ["Condition", "Used — Excellent"],
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1440px] mx-auto px-6 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-5">
          <button onClick={() => setPage("home")} className="flex items-center gap-1 hover:text-foreground transition-colors">
            <Home className="w-3.5 h-3.5" /> Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>Cars</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-foreground font-medium">BMW 5 Series</span>
        </div>

        <div className="grid grid-cols-[1fr_340px] gap-8">
          {/* Left */}
          <div>
            {/* Gallery */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden mb-4">
              <div className="relative bg-muted aspect-[16/9] overflow-hidden">
                <ImageWithFallback
                  src={galleryImages[activeImg]}
                  fallbackSrc={PLACEHOLDER_LISTING_IMAGE}
                  alt="Product"
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setActiveImg((a) => (a - 1 + galleryImages.length) % galleryImages.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-white transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-foreground" />
                </button>
                <button
                  onClick={() => setActiveImg((a) => (a + 1) % galleryImages.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-white transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-foreground" />
                </button>
                <div className="absolute bottom-3 right-3 flex gap-2">
                  <button className="flex items-center gap-1.5 px-3 h-7 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium hover:bg-black/60 transition-colors">
                    <ZoomIn className="w-3 h-3" /> Zoom
                  </button>
                  <span className="flex items-center px-3 h-7 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium">
                    {activeImg + 1} / {galleryImages.length}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 p-3">
                {galleryImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${i === activeImg ? "border-[#2563EB]" : "border-transparent hover:border-border"}`}
                  >
                    <ImageWithFallback src={img} fallbackSrc={PLACEHOLDER_LISTING_IMAGE} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Title + Price */}
            <div className="bg-card rounded-2xl border border-border p-6 mb-4">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <h1 className="text-2xl font-bold text-foreground leading-tight mb-1">2022 BMW 5 Series 530i xDrive</h1>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />Tashkent, Yunusabad</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />Posted today at 10:24</span>
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />847 views</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFavd(!favd)}
                    className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <Heart className={`w-5 h-5 ${favd ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
                  </button>
                  <button className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors">
                    <Share2 className="w-5 h-5 text-muted-foreground" />
                  </button>
                  <button className="w-10 h-10 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors">
                    <ExternalLink className="w-5 h-5 text-muted-foreground" />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-extrabold" style={{ color: BLUE }}>$42,500</p>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 flex items-center gap-1">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified Seller
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">Used — Excellent</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-card rounded-2xl border border-border p-6 mb-4">
              <h2 className="text-base font-bold text-foreground mb-3">Description</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Selling my 2022 BMW 5 Series 530i xDrive in Alpine White. This vehicle is in excellent condition with only 28,400 km on the odometer. It has been meticulously maintained with full service history from an authorized BMW dealership.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                Features include: panoramic sunroof, heated front and rear seats, parking assistance package, Harman Kardon surround sound, BMW Live Cockpit Professional, and M Sport Package. No accidents, no damage — completely clean history. Price is slightly negotiable for serious buyers.
              </p>
            </div>

            {/* Specifications */}
            <div className="bg-card rounded-2xl border border-border p-6 mb-4">
              <h2 className="text-base font-bold text-foreground mb-4">Specifications</h2>
              <div className="grid grid-cols-2 gap-y-0 divide-y divide-border">
                {specs.map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between py-2.5">
                    <span className="text-sm text-muted-foreground">{key}</span>
                    <span className="text-sm font-medium text-foreground">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Similar */}
            <div className="bg-card rounded-2xl border border-border p-6">
              <h2 className="text-base font-bold text-foreground mb-4">Similar Listings</h2>
              <div className="grid grid-cols-3 gap-3">
                {listings.slice(0, 3).map((l) => (
                  <div key={l.id} className="group rounded-xl border border-border overflow-hidden hover:shadow-md transition-all cursor-pointer hover:-translate-y-0.5">
                    <div className="bg-muted aspect-[4/3] overflow-hidden">
                      <ImageWithFallback src={resolveImage(l.image)} fallbackSrc={PLACEHOLDER_LISTING_IMAGE} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-medium text-foreground line-clamp-1">{l.title}</p>
                      <p className="text-sm font-bold mt-0.5" style={{ color: BLUE }}>{l.price}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Seller card + Actions */}
          <div>
            {/* Seller */}
            <div className="bg-card rounded-2xl border border-border p-5 mb-4 sticky top-20">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-muted shrink-0">
                  <ImageWithFallback
                    src={resolveImage(listings[0]?.sellerAvatar, PLACEHOLDER_AVATAR)}
                    fallbackSrc={PLACEHOLDER_AVATAR}
                    alt="Seller"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground">{listings[0]?.sellerName ?? "Bobur Tashmatov"}</p>
                  <p className="text-xs text-muted-foreground">Member since 2021</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < 4 ? "fill-amber-400 text-amber-400" : "text-muted"}`} />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1">4.8 (32 reviews)</span>
                  </div>
                </div>
                <div className="ml-auto">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 mb-4 text-center">
                <div className="bg-muted rounded-xl p-2.5">
                  <p className="text-sm font-bold text-foreground">47</p>
                  <p className="text-xs text-muted-foreground">Total Ads</p>
                </div>
                <div className="bg-muted rounded-xl p-2.5">
                  <p className="text-sm font-bold text-foreground">3 yrs</p>
                  <p className="text-xs text-muted-foreground">Active</p>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  className="w-full h-11 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90 hover:shadow-md"
                  style={{ background: BLUE }}
                >
                  <Phone className="w-4 h-4" />
                  Show Phone Number
                </button>
                <button
                  className="w-full h-11 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-2 transition-all hover:bg-muted"
                  style={{ borderColor: BLUE, color: BLUE }}
                >
                  <MessageSquare className="w-4 h-4" />
                  Send Message
                </button>
                <button className="w-full h-11 rounded-xl border border-border text-sm font-medium flex items-center justify-center gap-2 text-muted-foreground hover:bg-muted transition-colors">
                  <Mail className="w-4 h-4" />
                  Send Email
                </button>
              </div>

              <div className="mt-4 pt-4 border-t border-border flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-500" />
                <p className="text-xs text-muted-foreground">Your safety is our priority. <span className="text-foreground font-medium cursor-pointer hover:underline">Read tips</span></p>
              </div>
            </div>

            {/* Safety tips */}
            <div className="bg-amber-50 rounded-2xl border border-amber-100 p-4">
              <div className="flex gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-amber-800 mb-1">Buyer Safety Tips</p>
                  <ul className="text-xs text-amber-700 space-y-0.5 list-disc list-inside">
                    <li>Meet in a public place</li>
                    <li>Inspect before paying</li>
                    <li>Never send payment in advance</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardPage({ setPage }: { setPage: (p: Page) => void }) {
  const [activeTab, setActiveTab] = useState("ads");
  const myAds = useMyAds();
  const { user, logout } = useAuth();

  function handleSignOut() {
    logout();
    setPage("home");
  }

  const navItems = [
    { id: "ads", icon: Package, label: "My Ads" },
    { id: "favorites", icon: Heart, label: "Favorites" },
    { id: "messages", icon: MessageSquare, label: "Messages", badge: 2 },
    { id: "profile", icon: User, label: "Profile" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

  const stats = [
    { label: "Active Listings", value: "12", change: "+2", up: true, icon: Package },
    { label: "Total Views", value: "4,821", change: "+18%", up: true, icon: Eye },
    { label: "Messages", value: "34", change: "+5", up: true, icon: MessageSquare },
    { label: "Favorites", value: "128", change: "+11%", up: true, icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <div className="grid grid-cols-[240px_1fr] gap-6">
          {/* Sidebar */}
          <aside className="sticky top-20 self-start">
            {/* Profile card */}
            <div className="bg-card rounded-2xl border border-border p-5 mb-4 text-center">
              <div className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-3 ring-4 ring-[#2563EB]/20">
                <ImageWithFallback
                  src={resolveImage(user?.avatar, PLACEHOLDER_AVATAR)}
                  fallbackSrc={PLACEHOLDER_AVATAR}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-bold text-foreground">{user?.name || "Foydalanuvchi"}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
              <div className="flex items-center justify-center gap-1 mt-1.5">
                <BadgeCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-xs font-medium text-emerald-600">Verified Account</span>
              </div>
            </div>

            {/* Nav */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden">
              {navItems.map((item, i) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${i < navItems.length - 1 ? "border-b border-border" : ""} ${activeTab === item.id ? "bg-[#EFF6FF] text-[#2563EB]" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge && (
                      <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                    {activeTab === item.id && <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </aside>

          {/* Main */}
          <div>
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground">My Dashboard</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Welcome back, {user?.name?.split(" ")[0] || "there"}! Here's what's happening.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              {stats.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.label} className="bg-card rounded-2xl border border-border p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#EFF6FF" }}>
                        <Icon className="w-5 h-5" style={{ color: BLUE }} />
                      </div>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${s.up ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                        {s.change}
                      </span>
                    </div>
                    <p className="text-2xl font-extrabold text-foreground">{s.value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
                  </div>
                );
              })}
            </div>

            {/* My Ads */}
            {activeTab === "ads" && (
              <div className="bg-card rounded-2xl border border-border overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                  <h2 className="font-bold text-foreground">My Listings</h2>
                  <button
                    onClick={() => setPage("post-ad")}
                    className="flex items-center gap-2 h-8 px-4 rounded-xl text-white text-xs font-semibold transition-all hover:opacity-90"
                    style={{ background: BLUE }}
                  >
                    <Plus className="w-3.5 h-3.5" /> Post New Ad
                  </button>
                </div>
                <div className="divide-y divide-border">
                  {myAds.map((ad) => (
                    <div key={ad.id} className="flex items-center gap-4 px-6 py-4 hover:bg-muted/50 transition-colors">
                      <div className="w-20 h-14 rounded-xl overflow-hidden bg-muted shrink-0">
                        <ImageWithFallback src={resolveImage(ad.image)} fallbackSrc={PLACEHOLDER_LISTING_IMAGE} alt={ad.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{ad.title}</p>
                        <p className="text-sm font-bold mt-0.5" style={{ color: BLUE }}>{ad.price}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{ad.views} views</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{ad.date}</span>
                        </div>
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${ad.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                        {ad.status === "active" ? "Active" : "Sold"}
                      </span>
                      <div className="flex gap-1">
                        <button className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-muted transition-colors">
                          <Edit3 className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                        <button className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-red-50 hover:border-red-200 transition-colors">
                          <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-red-500" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab !== "ads" && (
              <div className="bg-card rounded-2xl border border-border p-12 text-center">
                <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                  {activeTab === "favorites" && <Heart className="w-6 h-6 text-muted-foreground" />}
                  {activeTab === "messages" && <MessageSquare className="w-6 h-6 text-muted-foreground" />}
                  {activeTab === "profile" && <User className="w-6 h-6 text-muted-foreground" />}
                  {activeTab === "settings" && <Settings className="w-6 h-6 text-muted-foreground" />}
                </div>
                <p className="font-semibold text-foreground capitalize">{activeTab} section</p>
                <p className="text-sm text-muted-foreground mt-1">This section is ready for content</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChatPage() {
  const [activeConv, setActiveConv] = useState(0);
  const [msg, setMsg] = useState("");
  const conversations = useConversations();
  const conv = conversations[activeConv];
  const [allMessages, setAllMessages] = useMessages(conv?.id);

  const sendMsg = () => {
    if (!msg.trim() || !conv) return;
    const text = msg.trim();
    setAllMessages((prev) => [...prev, { id: Date.now(), from: "me", text, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]);
    setMsg("");
    api.sendMessage(conv.id, text);
  };

  return (
    <div className="h-[calc(100vh-64px)] bg-background flex overflow-hidden">
      {/* Conversation list */}
      <div className="w-80 shrink-0 bg-card border-r border-border flex flex-col">
        <div className="p-4 border-b border-border">
          <h2 className="font-bold text-foreground mb-3">Messages</h2>
          <div className="flex items-center gap-2 h-9 px-3 rounded-xl bg-muted border border-border">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="Search conversations..." className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setActiveConv(i)}
              className={`w-full flex items-start gap-3 p-4 border-b border-border text-left transition-colors ${i === activeConv ? "bg-[#EFF6FF]" : "hover:bg-muted"}`}
            >
              <div className="relative shrink-0">
                <div className="w-11 h-11 rounded-full overflow-hidden bg-muted">
                  <ImageWithFallback src={resolveImage(c.avatar, PLACEHOLDER_AVATAR)} fallbackSrc={PLACEHOLDER_AVATAR} alt={c.name} className="w-full h-full object-cover" />
                </div>
                {c.online && <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-foreground truncate">{c.name}</p>
                  <p className="text-xs text-muted-foreground shrink-0 ml-1">{c.time}</p>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{c.lastMessage}</p>
                <p className="text-xs font-medium mt-0.5 truncate" style={{ color: BLUE }}>{c.product}</p>
              </div>
              {c.unread > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                  {c.unread}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat header */}
        <div className="h-16 bg-card border-b border-border flex items-center px-5 gap-3 shrink-0">
          <div className="relative">
            <div className="w-9 h-9 rounded-full overflow-hidden bg-muted">
              <ImageWithFallback src={resolveImage(conv.avatar, PLACEHOLDER_AVATAR)} fallbackSrc={PLACEHOLDER_AVATAR} alt={conv.name} className="w-full h-full object-cover" />
            </div>
            {conv.online && <div className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-card" />}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm text-foreground">{conv.name}</p>
            <p className="text-xs text-muted-foreground">{conv.online ? "Online" : "Offline"}</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-8 h-8 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors">
              <Phone className="w-4 h-4 text-muted-foreground" />
            </button>
            <button className="w-8 h-8 rounded-xl border border-border flex items-center justify-center hover:bg-muted transition-colors">
              <MoreVertical className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {allMessages.map((m) => (
            <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  m.from === "me"
                    ? "text-white rounded-br-md"
                    : "bg-card border border-border text-foreground rounded-bl-md"
                }`}
                style={m.from === "me" ? { background: BLUE } : {}}
              >
                {m.text}
                <p className={`text-[10px] mt-1 ${m.from === "me" ? "text-blue-200" : "text-muted-foreground"}`}>{m.time}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="shrink-0 bg-card border-t border-border p-4">
          <div className="flex items-end gap-2">
            <div className="flex-1 flex items-end gap-2 bg-muted rounded-2xl border border-border px-4 py-2.5 focus-within:border-[#2563EB] transition-colors">
              <textarea
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMsg(); } }}
                placeholder="Type a message..."
                rows={1}
                className="flex-1 bg-transparent text-sm outline-none resize-none placeholder:text-muted-foreground max-h-32"
              />
              <div className="flex items-center gap-1.5 shrink-0">
                <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-background text-muted-foreground hover:text-foreground transition-colors">
                  <Smile className="w-4 h-4" />
                </button>
                <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-background text-muted-foreground hover:text-foreground transition-colors">
                  <Paperclip className="w-4 h-4" />
                </button>
                <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-background text-muted-foreground hover:text-foreground transition-colors">
                  <ImageIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
            <button
              onClick={sendMsg}
              disabled={!msg.trim()}
              className="w-11 h-11 rounded-xl text-white flex items-center justify-center transition-all hover:opacity-90 hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              style={{ background: BLUE }}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Product preview */}
      <div className="w-72 shrink-0 bg-card border-l border-border flex flex-col">
        <div className="p-4 border-b border-border">
          <p className="font-semibold text-sm text-foreground">Listing Info</p>
        </div>
        <div className="p-4">
          <div className="rounded-xl overflow-hidden bg-muted mb-3 aspect-[16/10]">
            <ImageWithFallback src={resolveImage(conv.productImage)} fallbackSrc={PLACEHOLDER_LISTING_IMAGE} alt={conv.product} className="w-full h-full object-cover" />
          </div>
          <p className="font-semibold text-sm text-foreground">{conv.product}</p>
          <p className="text-base font-extrabold mt-0.5" style={{ color: BLUE }}>{conv.productPrice}</p>
          <div className="mt-3 space-y-2">
            <button
              className="w-full h-9 rounded-xl text-white text-xs font-semibold transition-all hover:opacity-90"
              style={{ background: BLUE }}
            >
              View Listing
            </button>
            <button className="w-full h-9 rounded-xl border border-border text-xs font-semibold text-muted-foreground hover:bg-muted transition-colors">
              Report Issue
            </button>
          </div>

          <div className="mt-5 pt-4 border-t border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Quick Actions</p>
            <div className="space-y-1">
              {["Block user", "Delete conversation", "Mark as spam"].map((a) => (
                <button key={a} className="w-full text-left text-xs text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-lg transition-colors">
                  {a}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Footer({ setPage }: { setPage?: (p: Page) => void }) {
  const categories = useCategories();
  return (
    <footer className="bg-[#0f172a] text-white mt-16">
      <div className="max-w-[1440px] mx-auto px-6 py-12">
        <div className="grid grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: BLUE }}>
                <Tag className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                OLX
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Uzbekistan's marketplace for buying and selling everything.
            </p>
            <div className="flex gap-2">
              {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
                <button key={i} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Icon className="w-4 h-4 text-slate-300" />
                </button>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <p className="font-semibold text-sm mb-4">Company</p>
            {["About Us", "Careers", "Press", "Blog", "Contact"].map((l) => (
              <p key={l} className="text-sm text-slate-400 hover:text-white cursor-pointer mb-2 transition-colors">{l}</p>
            ))}
          </div>

          {/* Help */}
          <div>
            <p className="font-semibold text-sm mb-4">Help Center</p>
            {["How It Works", "Safety Tips", "Fraud Prevention", "Community Rules", "Support"].map((l) => (
              <p key={l} className="text-sm text-slate-400 hover:text-white cursor-pointer mb-2 transition-colors">{l}</p>
            ))}
          </div>

          {/* Categories */}
          <div>
            <p className="font-semibold text-sm mb-4">Categories</p>
            {categories.map((c) => (
              <p key={c.name} className="text-sm text-slate-400 hover:text-white cursor-pointer mb-2 transition-colors">{c.name}</p>
            ))}
          </div>

          {/* App */}
          <div>
            <p className="font-semibold text-sm mb-4">Mobile App</p>
            <p className="text-sm text-slate-400 mb-3">Get the OLX app for the best experience</p>
            <div className="space-y-2">
              {["App Store", "Google Play"].map((s) => (
                <button key={s} className="w-full flex items-center gap-2.5 bg-white/10 hover:bg-white/20 rounded-xl px-3 py-2 transition-colors">
                  <Download className="w-4 h-4 text-slate-300" />
                  <div className="text-left">
                    <p className="text-[10px] text-slate-400">Download on the</p>
                    <p className="text-xs font-semibold">{s}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-500">
          <p>© 2026 BazarUZ. All rights reserved.</p>
          <div className="flex gap-5">
            {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((l) => (
              <span key={l} className="hover:text-white cursor-pointer transition-colors">{l}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

function AppInner() {
  const [page, setPageRaw] = useState<Page>("home");
  const [redirectAfterAuth, setRedirectAfterAuth] = useState<Page>("home");
  const { isAuthenticated, initializing } = useAuth();

  // Pages that require a logged-in user. Anonymous visitors get bounced to
  // /login and are sent back to where they wanted to go once they sign in.
  const PROTECTED_PAGES: Page[] = ["dashboard", "chat", "post-ad"];

  function setPage(next: Page) {
    if (PROTECTED_PAGES.includes(next) && !isAuthenticated && !initializing) {
      setRedirectAfterAuth(next);
      setPageRaw("login");
      return;
    }
    setPageRaw(next);
  }

  function handleAuthSuccess() {
    setPageRaw(redirectAfterAuth);
    setRedirectAfterAuth("home");
  }

  const showNavbarAndFooter = page !== "login" && page !== "register";

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: "'Inter', sans-serif" }}>
      {showNavbarAndFooter && page !== "chat" && <Navbar page={page} setPage={setPage} />}
      {showNavbarAndFooter && page === "chat" && (
        <div className="sticky top-0 z-50">
          <Navbar page={page} setPage={setPage} />
        </div>
      )}

      {page === "home" && <HomePage setPage={setPage} />}
      {page === "product" && (
        <div>
          <div className="max-w-[1440px] mx-auto px-6 pt-4">
            <button
              onClick={() => setPage("home")}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to listings
            </button>
          </div>
          <ProductPage setPage={setPage} />
          <Footer setPage={setPage} />
        </div>
      )}
      {page === "dashboard" && (
        <div>
          <DashboardPage setPage={setPage} />
          <Footer setPage={setPage} />
        </div>
      )}
      {page === "chat" && <ChatPage />}
      {page === "post-ad" && (
        <PostAdPage onPosted={() => setPageRaw("dashboard")} onCancel={() => setPageRaw("home")} />
      )}
      {page === "login" && (
        <LoginPage
          onSuccess={handleAuthSuccess}
          onNavigateRegister={() => setPageRaw("register")}
          onNavigateHome={() => setPageRaw("home")}
        />
      )}
      {page === "register" && (
        <RegisterPage
          onSuccess={handleAuthSuccess}
          onNavigateLogin={() => setPageRaw("login")}
          onNavigateHome={() => setPageRaw("home")}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
