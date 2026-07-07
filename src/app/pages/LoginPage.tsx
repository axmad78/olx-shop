import { useState, type FormEvent } from "react";
import { Tag, Mail, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useAuth } from "../lib/auth";

const BLUE = "#2563EB";

interface LoginPageProps {
  onSuccess: () => void;
  onNavigateRegister: () => void;
  onNavigateHome: () => void;
}

export default function LoginPage({ onSuccess, onNavigateRegister, onNavigateHome }: LoginPageProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function validate(): string | null {
    if (!email.trim()) return "Email manzilingizni kiriting";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Email manzil noto'g'ri formatda";
    if (!password) return "Parolni kiriting";
    if (password.length < 6) return "Parol kamida 6 ta belgidan iborat bo'lishi kerak";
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
    const result = await login(email.trim(), password);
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
          <h1 className="text-xl font-bold text-foreground mb-1">Xush kelibsiz!</h1>
          <p className="text-sm text-muted-foreground mb-6">Hisobingizga kirish uchun ma'lumotlaringizni kiriting</p>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 px-3.5 py-2.5 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  Parol
                </label>
                <button type="button" className="text-xs font-medium hover:underline" style={{ color: BLUE }}>
                  Parolni unutdingizmi?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full h-11 pl-10 pr-10 text-sm rounded-xl border border-border bg-muted outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: BLUE }}
            >
              {submitting ? "Kirilmoqda..." : "Kirish"}
            </button>
          </form>

          <p className="text-sm text-center text-muted-foreground mt-6">
            Hisobingiz yo'qmi?{" "}
            <button onClick={onNavigateRegister} className="font-semibold hover:underline" style={{ color: BLUE }}>
              Ro'yxatdan o'ting
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
