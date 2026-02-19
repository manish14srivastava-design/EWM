import { Link, useLocation } from "react-router-dom";
import { Home, DollarSign, BarChart3, User } from "lucide-react";

export default function BottomNav() {
  const location = useLocation();

  const navItems = [
    { path: "/dashboard", icon: Home, label: "Home" },
    { path: "/earnings", icon: DollarSign, label: "Earnings" },
    { path: "/reports", icon: BarChart3, label: "Reports" },
    { path: "/profile", icon: User, label: "Profile" }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#020617]/90 backdrop-blur-lg border-t border-white/5 flex justify-around items-center z-50 md:hidden" data-testid="bottom-nav">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            data-testid={`nav-${item.label.toLowerCase()}`}
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
              isActive ? "text-amber-500" : "text-muted-foreground hover:text-white"
            }`}
          >
            <Icon className={`w-5 h-5 mb-1 ${isActive ? "stroke-[2px]" : "stroke-[1.5px]"}`} />
            <span className="text-xs font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
