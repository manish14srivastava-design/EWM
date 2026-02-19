import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Plus, CreditCard, LogOut, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import EWMLogo from "@/components/EWMLogo";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export default function AdminNav({ setAuth, setIsAdmin }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    setAuth(false);
    setIsAdmin(false);
    toast.success("Logged out successfully");
    setTimeout(() => {
      navigate('/login', { replace: true });
    }, 100);
  };

  const navItems = [
    { path: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/admin/users", icon: Users, label: "Users" },
    { path: "/admin/add-earning", icon: Plus, label: "Add Earning" },
    { path: "/admin/payments", icon: CreditCard, label: "Payments" },
    { path: "/admin/notifications", icon: Bell, label: "Notify" }
  ];

  return (
    <>
      <Toaster position="top-center" />
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 border-r border-white/5 bg-card h-screen sticky top-0" data-testid="admin-sidebar">
        <div className="p-6 border-b border-white/5 flex items-center gap-3">
          <EWMLogo size="sm" />
          <div>
            <h2 className="text-lg font-secondary font-bold text-white uppercase tracking-wide">EWM Admin</h2>
            <p className="text-xs text-amber-500">Dashboard</p>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-amber-500 text-black font-bold"
                    : "text-white hover:bg-white/5 hover:text-amber-500"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/5">
          <Button
            onClick={handleLogout}
            data-testid="admin-logout-btn"
            className="w-full h-12 rounded-xl bg-red-500/20 border border-red-500/30 text-red-500 hover:bg-red-500/30 hover:text-white transition-all"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#1a1a1a]/95 backdrop-blur-lg border-t border-white/10 z-50 md:hidden">
        <div className="flex h-full">
          {navItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                  isActive ? "text-amber-500" : "text-white/70 hover:text-white"
                }`}
              >
                <Icon className={`w-5 h-5 mb-1 ${isActive ? "stroke-[2.5px]" : "stroke-[1.5px]"}`} />
                <span className="text-xs font-medium">{item.label.split(' ')[0]}</span>
              </Link>
            );
          })}
          <button
            onClick={handleLogout}
            data-testid="admin-logout-mobile-btn"
            className="flex flex-col items-center justify-center flex-1 h-full transition-colors text-red-500 hover:text-red-400 active:scale-95"
          >
            <LogOut className="w-5 h-5 mb-1 stroke-[1.5px]" />
            <span className="text-xs font-medium">Logout</span>
          </button>
        </div>
      </nav>
    </>
  );
}
