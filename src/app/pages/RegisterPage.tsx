import { useState, type FormEvent } from "react";
import { Tag, Mail, Lock, User, Phone, Eye, EyeOff, AlertCircle, Check } from "lucide-react";
import { useAuth } from "../lib/auth";

const BLUE = "#2563EB";

interface RegisterPageProps {
  onSuccess: () => void;
  onNavigateLogin: () => void;
  onNavigateHome: () => void;
}

export default function RegisterPage({ onSuccess, onNavigateLogin, onNavigateHome }: RegisterPageProps) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function validate(): string | null {
    if (!name.trim()) return "Ismingizni kiriting";
    if (!email.trim()) return "Email manzilingizni kiriting";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Email manzil noto'g'ri formatda";
    if (phone && !/^[+\d][\d\s-]{6,}$/.test(phone)) return "Telefon raqami noto'g'ri formatda";
    if (!password) return "Parolni kiriting";
    if (password.length < 6) return "Parol kamida 6 ta belgidan iborat bo'lishi kerak";
    if (password !== confirmPassword) return "Parollar bir-biriga mos emas";
    if (!agreed) return "Davom etish uchun foydalanish shartlariga rozilik bering";
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setSubmitting(true);
    const result = await register(name.trim(), email.trim(), password);
    setSubmitting(false);
    if (result.ok) {
      onSuccess();
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-muted/40 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <button onClick={onNavigateHome} className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: BLUE }}>
            <Tag className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="text-2xl font-bold text-foreground tracking-tight">OLX</span>
        </button>

        <div className="bg-card rounded-2xl border border-border shadow-sm p-8">
          <h1 className="text-xl font-bold text-foreground mb-1">Hisob yarating</h1>
          <p className="text-sm text-muted-foreground mb-6">Bepul ro'yxatdan o'ting va e'lonlar joylashni boshlang</p>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 px-3.5 py-2.5 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                To'liq ism
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ism Familiya"
                  autoComplete="name"
                  className="w-full h-11 pl-10 pr-3 text-sm rounded-xl border border-border bg-muted outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="siz@misol.com"
                  autoComplete="email"
                  className="w-full h-11 pl-10 pr-3 text-sm rounded-xl border border-border bg-muted outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                Telefon raqam <span className="normal-case text-muted-foreground/70">(ixtiyoriy)</span>
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  autoComplete="tel"
                  className="w-full h-11 pl-10 pr-3 text-sm rounded-xl border border-border bg-muted outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Parol
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full h-11 pl-10 pr-3 text-sm rounded-xl border border-border bg-muted outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Tasdiqlang
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full h-11 pl-10 pr-3 text-sm rounded-xl border border-border bg-muted outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors -mt-2"
            >
              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showPassword ? "Parolni yashirish" : "Parolni ko'rsatish"}
            </button>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <button
                type="button"
                onClick={() => setAgreed((a) => !a)}
                className={`w-4.5 h-4.5 mt-0.5 shrink-0 rounded-md border flex items-center justify-center transition-colors ${
                  agreed ? "border-transparent" : "border-border bg-muted"
                }`}
                style={agreed ? { background: BLUE } : {}}
              >
                {agreed && <Check className="w-3 h-3 text-white" />}
              </button>
              <span className="text-xs text-muted-foreground leading-relaxed">
                Men <span className="text-foreground font-medium cursor-pointer hover:underline">Foydalanish shartlari</span> va{" "}
                <span className="text-foreground font-medium cursor-pointer hover:underline">Maxfiylik siyosati</span>ga roziman
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: BLUE }}
            >
              {submitting ? "Yaratilmoqda..." : "Ro'yxatdan o'tish"}
            </button>
          </form>

          <p className="text-sm text-center text-muted-foreground mt-6">
            Hisobingiz bormi?{" "}
            <button onClick={onNavigateLogin} className="font-semibold hover:underline" style={{ color: BLUE }}>
              Kirish
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
