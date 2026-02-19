import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import EWMLogo from "@/components/EWMLogo";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Login({ setAuth, setIsAdmin }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/login`, { phone, password });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      setAuth(true);
      setIsAdmin(response.data.user.isAdmin);
      
      toast.success("Login successful!");
      
      setTimeout(() => {
        navigate(response.data.user.isAdmin ? "/admin/dashboard" : "/dashboard");
      }, 500);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Toaster position="top-center" />
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-yellow-600 mb-4 shadow-[0_0_30px_rgba(234,179,8,0.4)]">
            <Wallet className="w-8 h-8 text-black" />
          </div>
          <h1 className="text-3xl font-secondary font-bold text-white tracking-wide uppercase">Earn With Manish</h1>
          <p className="text-muted-foreground mt-2">Sign in to your account</p>
        </div>

        <div className="rounded-2xl border border-white/5 bg-card shadow-xl p-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="phone" className="text-sm font-medium text-muted-foreground mb-1.5 block">
                Mobile Number
              </Label>
              <Input
                id="phone"
                data-testid="login-phone-input"
                type="tel"
                placeholder="Enter mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="h-12 rounded-xl bg-black/20 border border-white/10 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 text-white"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-sm font-medium text-muted-foreground mb-1.5 block">
                Password
              </Label>
              <Input
                id="password"
                data-testid="login-password-input"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 rounded-xl bg-black/20 border border-white/10 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 text-white"
              />
            </div>

            <Button
              type="submit"
              data-testid="login-submit-btn"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold shadow-[0_4px_14px_0_rgba(234,179,8,0.39)] hover:shadow-[0_6px_20px_rgba(234,179,8,0.23)] hover:-translate-y-0.5 transition-all active:scale-95"
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/register" className="text-amber-500 hover:text-amber-400 font-medium" data-testid="goto-register-link">
                Register here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
