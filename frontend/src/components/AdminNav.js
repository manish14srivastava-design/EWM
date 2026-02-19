import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Plus, CreditCard, LogOut, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import EWMLogo from "@/components/EWMLogo";
import { toast } from "sonner";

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
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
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
            variant="outline"
            className="w-full h-12 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#020617]/90 backdrop-blur-lg border-t border-white/5 flex justify-around items-center z-50 md:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                isActive ? "text-amber-500" : "text-muted-foreground hover:text-white"
              }`}
            >
              <Icon className={`w-5 h-5 mb-1 ${isActive ? "stroke-[2px]" : "stroke-[1.5px]"}`} />
              <span className="text-xs font-medium">{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
