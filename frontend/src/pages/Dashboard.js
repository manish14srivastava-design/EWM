import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import CountUp from "react-countup";
import { Wallet, TrendingUp, Calendar, Clock } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import EWMLogo from "@/components/EWMLogo";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [profileRes, dashboardRes] = await Promise.all([
        axios.get(`${API}/user/profile`, config),
        axios.get(`${API}/user/dashboard`, config)
      ]);

      setUser(profileRes.data);
      setDashboard(dashboardRes.data);
    } catch (error) {
      console.error(error);
      if (error.response?.status === 401) {
        localStorage.clear();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-amber-500 text-xl font-secondary">Loading...</div>
      </div>
    );
  }

  const stats = [
    { label: "Lifetime Earning", value: dashboard?.lifetimeEarning || 0, icon: Wallet, color: "text-amber-500" },
    { label: "Today Income", value: dashboard?.todayIncome || 0, icon: TrendingUp, color: "text-green-500" },
    { label: "Yesterday Income", value: dashboard?.yesterdayIncome || 0, icon: Calendar, color: "text-blue-400" },
    { label: "Pending Income", value: dashboard?.pendingIncome || 0, icon: Clock, color: "text-orange-500" }
  ];

  return (
    <div className="min-h-screen bg-background pb-20" data-testid="user-dashboard">
      <Toaster position="top-center" />
      
      {/* Branding Header */}
      <div className="flex flex-col items-center py-6 px-4">
        <EWMLogo size="md" className="mb-3" />
        <h1 className="text-2xl font-secondary font-bold text-white uppercase tracking-wide mb-1">
          EWM – Earn With Manish
        </h1>
        <p className="text-sm text-amber-500 font-medium">Zero Investment Work</p>
      </div>

      {/* Profile Header */}
      <div className="flex flex-col items-center justify-center py-6 relative">
        <div className="w-24 h-24 rounded-full border-4 border-amber-500/20 shadow-[0_0_30px_rgba(234,179,8,0.2)] mb-4 overflow-hidden bg-secondary">
          {user?.photoUrl ? (
            <img 
              src={user.photoUrl} 
              alt={user.name} 
              className="w-full h-full object-cover"
              data-testid="user-avatar"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-amber-500">
              {user?.name?.charAt(0)}
            </div>
          )}
        </div>
        <h2 className="text-xl font-bold text-white" data-testid="user-name">{user?.name}</h2>
        <div className="text-sm font-mono text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full mt-2" data-testid="user-uid">
          {user?.uid}
        </div>
      </div>

      {/* Income Summary Cards - SINGLE COLUMN */}
      <div className="px-4">
        <div className="flex flex-col gap-4 max-w-md mx-auto">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div 
                key={idx}
                className="stat-card rounded-2xl border border-white/5 bg-card shadow-xl p-5 relative overflow-hidden group hover:border-amber-500/30 transition-all duration-300"
                data-testid={`stat-card-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl" />
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-muted-foreground font-primary mb-2">
                      {stat.label}
                    </div>
                    <div className="text-3xl font-secondary font-bold text-white tabular-nums" data-testid={`stat-value-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
                      ₹<CountUp end={stat.value} duration={1.5} separator="," />
                    </div>
                  </div>
                  <Icon className={`w-10 h-10 ${stat.color}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mt-8 max-w-md mx-auto">
        <h3 className="text-lg font-secondary font-bold text-white mb-4 uppercase tracking-wide">Quick Access</h3>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/earnings')}
            data-testid="goto-earnings-btn"
            className="rounded-xl bg-secondary border border-white/5 p-5 text-left hover:bg-secondary/80 transition-all active:scale-95"
          >
            <div className="text-amber-500 font-secondary font-bold text-lg mb-1">Earnings</div>
            <div className="text-xs text-muted-foreground">View work-wise breakdown</div>
          </button>
          <button
            onClick={() => navigate('/reports')}
            data-testid="goto-reports-btn"
            className="rounded-xl bg-secondary border border-white/5 p-5 text-left hover:bg-secondary/80 transition-all active:scale-95"
          >
            <div className="text-amber-500 font-secondary font-bold text-lg mb-1">Reports</div>
            <div className="text-xs text-muted-foreground">Advanced filtering</div>
          </button>
        </div>
      </div>
    </div>
  );
}
