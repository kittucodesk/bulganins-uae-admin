import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Button, Field, Input } from "../components/ui";

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@bulganins.com");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success("Welcome back to Bulganins UAE CMS.");
      navigate("/");
    } catch (err: any) {
      setError(err?.message ?? "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071D3A] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-[#4B0C19] px-8 py-7 text-white text-center space-y-1">
          <div className="font-display text-3xl font-bold tracking-wider">BULGANINS</div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-white/80">
            UAE Real Estate CMS Admin Console
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#071D3A]">Sign In</h1>
            <p className="text-xs text-[#69717A] mt-0.5">
              Authorized administrators and advisors only.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <Field label="Email Address" required>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#69717A] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@bulganins.com"
                className="pl-9 py-2.5"
              />
            </div>
          </Field>

          <Field label="Password" required>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#69717A] absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="pl-9 py-2.5"
              />
            </div>
          </Field>

          <Button type="submit" disabled={submitting} className="w-full py-3 uppercase tracking-wider">
            {submitting ? "Signing in..." : "Sign In to Console"}
          </Button>

          <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-[#69717A]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Role-based access enforced by backend API</span>
          </div>
        </form>
      </div>
    </div>
  );
}
