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

export default function Register({ setAuth, setIsAdmin }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    telegram: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/register`, formData);
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      setAuth(true);
      setIsAdmin(response.data.user.isAdmin);
      
      toast.success(`Registration successful! Your UID: ${response.data.user.uid}`);
      
      setTimeout(() => {
        navigate(response.data.user.isAdmin ? "/admin/dashboard" : "/dashboard");
      }, 1000);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <Toaster position="top-center" />
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-yellow-600 mb-4 shadow-[0_0_30px_rgba(234,179,8,0.4)]">
            <Wallet className="w-8 h-8 text-black" />
          </div>
          <h1 className="text-3xl font-secondary font-bold text-white tracking-wide uppercase">Earn With Manish</h1>
          <p className="text-muted-foreground mt-2">Create your account</p>
        </div>

        <div className="rounded-2xl border border-white/5 bg-card shadow-xl p-6">
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-sm font-medium text-muted-foreground mb-1.5 block">
                Full Name
              </Label>
              <Input
                id="name"
                name="name"
                data-testid="register-name-input"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
                className="h-12 rounded-xl bg-black/20 border border-white/10 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 text-white"
              />
            </div>

            <div>
              <Label htmlFor="phone" className="text-sm font-medium text-muted-foreground mb-1.5 block">
                Mobile Number
              </Label>
              <Input
                id="phone"
                name="phone"
                data-testid="register-phone-input"
                type="tel"
                placeholder="Enter mobile number"
                value={formData.phone}
                onChange={handleChange}
                required
                className="h-12 rounded-xl bg-black/20 border border-white/10 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 text-white"
              />
            </div>

            <div>
              <Label htmlFor="telegram" className="text-sm font-medium text-muted-foreground mb-1.5 block">
                Telegram Username
              </Label>
              <Input
                id="telegram"
                name="telegram"
                data-testid="register-telegram-input"
                type="text"
                placeholder="@username"
                value={formData.telegram}
                onChange={handleChange}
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
                name="password"
                data-testid="register-password-input"
                type="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
                className="h-12 rounded-xl bg-black/20 border border-white/10 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 text-white"
              />
            </div>

            <Button
              type="submit"
              data-testid="register-submit-btn"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold shadow-[0_4px_14px_0_rgba(234,179,8,0.39)] hover:shadow-[0_6px_20px_rgba(234,179,8,0.23)] hover:-translate-y-0.5 transition-all active:scale-95"
            >
              {loading ? "Creating Account..." : "Register"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="text-amber-500 hover:text-amber-400 font-medium" data-testid="goto-login-link">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
