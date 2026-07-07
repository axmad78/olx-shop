import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, X, AlertCircle, CheckCircle2, ChevronDown } from "lucide-react";
import { useCategories } from "../lib/hooks";
import * as api from "../lib/api";

const BLUE = "#2563EB";

interface PostAdPageProps {
  onPosted: () => void;
  onCancel: () => void;
}

// A locally-picked file, plus a browser-side preview URL for it. The actual
// upload happens as multipart/form-data in api.createListing - previewUrl
// is only ever used in this component, never sent to the backend.
interface ImageDraft {
  file: File;
  previewUrl: string;
}

export default function PostAdPage({ onPosted, onCancel }: PostAdPageProps) {
  const categories = useCategories();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("Tashkent");
  const [condition, setCondition] = useState<"new" | "used">("used");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<ImageDraft[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleFilesPicked(e: ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const drafts = Array.from(fileList).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...drafts]);
    // Allow picking the exact same file again later (e.g. after removing it).
    e.target.value = "";
  }

  function removeImage(idx: number) {
    setImages((prev) => {
      URL.revokeObjectURL(prev[idx].previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  }

  function resetForm() {
    images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    setTitle("");
    setCategory("");
    setPrice("");
    setLocation("Tashkent");
    setCondition("used");
    setDescription("");
    setImages([]);
  }

  function validate(): string | null {
    if (!title.trim() || title.trim().length < 5) return "Sarlavha kamida 5 ta belgidan iborat bo'lishi kerak";
    if (!category) return "Kategoriyani tanlang";
    if (!price.trim() || Number.isNaN(Number(price.replace(/[^\d.]/g, "")))) return "Narxni to'g'ri kiriting";
    if (!location.trim()) return "Manzilni kiriting";
    if (!description.trim() || description.trim().length < 20)
      return "Tavsif kamida 20 ta belgidan iborat bo'lishi kerak";
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      setSuccess(false);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      // createListing has no mock fallback (it always hits the network), so
      // this requires VITE_API_URL to be set and the backend to be running.
      await api.createListing({
        title: title.trim(),
        category,
        price: price.trim(),
        location: location.trim(),
        description: description.trim(),
        condition,
        images: images.map((img) => img.file),
      });
      setSuccess(true);
      resetForm();
      setTimeout(onPosted, 900);
    } catch (err) {
      console.error(err);
      setError("E'lonni joylashda xatolik yuz berdi. Qaytadan urinib ko'ring.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background py-8 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">E'lon joylashtirish</h1>
          <p className="text-sm text-muted-foreground mt-1">Mahsulotingiz haqida to'liq va aniq ma'lumot bering</p>
        </div>

        <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 px-3.5 py-2.5 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-100 px-3.5 py-2.5 text-sm text-emerald-700">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>E'lon muvaffaqiyatli joylashtirildi!</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Sarlavha
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masalan: iPhone 15 Pro Max 256GB"
                className="w-full h-11 px-3.5 text-sm rounded-xl border border-border bg-muted outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Kategoriya
                </label>
                <div className="relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-11 px-3.5 pr-8 text-sm rounded-xl border border-border bg-muted outline-none appearance-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                  >
                    <option value="">Tanlang...</option>
                    {categories.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Narx (USD)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Masalan: 500"
                  className="w-full h-11 px-3.5 text-sm rounded-xl border border-border bg-muted outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Manzil
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Shahar, tuman"
                  className="w-full h-11 px-3.5 text-sm rounded-xl border border-border bg-muted outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Holati
                </label>
                <div className="flex gap-2 h-11 items-center">
                  {(["new", "used"] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCondition(c)}
                      className={`flex-1 h-11 rounded-xl text-sm font-medium border transition-colors ${
                        condition === c
                          ? "text-white border-transparent"
                          : "border-border text-muted-foreground hover:bg-muted"
                      }`}
                      style={condition === c ? { background: BLUE } : {}}
                    >
                      {c === "new" ? "Yangi" : "Ishlatilgan"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Tavsif
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mahsulot haqida batafsil yozing: holati, xususiyatlari va h.k."
                rows={5}
                className="w-full px-3.5 py-3 text-sm rounded-xl border border-border bg-muted outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all resize-none"
              />
              <p className="text-xs text-muted-foreground mt-1">{description.trim().length}/20 belgi (kamida)</p>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Rasmlar <span className="normal-case text-muted-foreground/70">(ixtiyoriy)</span>
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesPicked}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-24 rounded-xl border-2 border-dashed border-border hover:border-[#2563EB] hover:bg-[#2563EB]/5 transition-colors flex flex-col items-center justify-center gap-1.5 text-muted-foreground mb-2"
              >
                <ImagePlus className="w-5 h-5" />
                <span className="text-xs font-medium">Rasmlarni tanlash uchun bosing</span>
              </button>

              {images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {images.map((img, i) => (
                    <div key={img.previewUrl} className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted border border-border">
                      <img src={img.previewUrl} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 flex items-center justify-center"
                      >
                        <X className="w-3 h-3 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {images.length === 0 && (
                <p className="text-xs text-muted-foreground">Rasm qo'shilmasa, standart rasm ishlatiladi.</p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 h-11 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-muted transition-colors"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 h-11 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: BLUE }}
              >
                {submitting ? "Joylanmoqda..." : "E'lonni joylash"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
