import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import CountUp from "react-countup";
import { Users, DollarSign, Clock, CheckCircle, TrendingUp } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDashboard = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboard(response.data);
    } catch (error) {
      console.error(error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.clear();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-amber-500 text-xl font-secondary">Loading...</div>
      </div>
    );
  }

  const stats = [
    { label: "Total Users", value: dashboard?.totalUsers || 0, icon: Users, color: "text-blue-500" },
    { label: "Total Earnings Added", value: dashboard?.totalEarningsAdded || 0, icon: DollarSign, color: "text-amber-500", prefix: "₹" },
    { label: "Total Pending Payment", value: dashboard?.totalPendingPayment || 0, icon: Clock, color: "text-orange-500", prefix: "₹" },
    { label: "Total Paid Amount", value: dashboard?.totalPaidAmount || 0, icon: CheckCircle, color: "text-green-500", prefix: "₹" },
    { label: "Today Total Payable", value: dashboard?.todayTotalPayable || 0, icon: TrendingUp, color: "text-purple-500", prefix: "₹" }
  ];

  return (
    <div className="flex-1 min-h-screen bg-background pb-20 md:pb-8" data-testid="admin-dashboard">
      <Toaster position="top-center" />
      
      {/* Header */}
      <div className="px-4 md:px-8 py-6">
        <h1 className="text-2xl md:text-3xl font-secondary font-bold text-white uppercase tracking-wide">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Overview of earnings and payments</p>
      </div>

      {/* Stats Grid */}
      <div className="px-4 md:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div 
                key={idx}
                className="stat-card rounded-2xl border border-white/5 bg-card shadow-xl p-6 relative overflow-hidden group hover:border-amber-500/30 transition-all duration-300"
                data-testid={`admin-stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl" />
                <Icon className={`w-6 h-6 ${stat.color} mb-4`} />
                <div className="text-xs uppercase tracking-widest text-muted-foreground font-primary mb-2">
                  {stat.label}
                </div>
                <div className="text-3xl font-secondary font-bold text-white tabular-nums">
                  {stat.prefix}
                  <CountUp end={stat.value} duration={1.5} separator="," />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 md:px-8 mt-8">
        <h3 className="text-lg font-secondary font-bold text-white mb-4 uppercase tracking-wide">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/admin/users')}
            data-testid="goto-users-btn"
            className="rounded-xl bg-secondary border border-white/5 p-6 text-left hover:bg-secondary/80 transition-all active:scale-95"
          >
            <div className="text-amber-500 font-secondary font-bold text-xl mb-2">Manage Users</div>
            <div className="text-sm text-muted-foreground">View and manage all users</div>
          </button>
          <button
            onClick={() => navigate('/admin/add-earning')}
            data-testid="goto-add-earning-btn"
            className="rounded-xl bg-secondary border border-white/5 p-6 text-left hover:bg-secondary/80 transition-all active:scale-95"
          >
            <div className="text-amber-500 font-secondary font-bold text-xl mb-2">Add Earning</div>
            <div className="text-sm text-muted-foreground">Add earnings for users</div>
          </button>
          <button
            onClick={() => navigate('/admin/payments')}
            data-testid="goto-payments-btn"
            className="rounded-xl bg-secondary border border-white/5 p-6 text-left hover:bg-secondary/80 transition-all active:scale-95"
          >
            <div className="text-amber-500 font-secondary font-bold text-xl mb-2">Process Payments</div>
            <div className="text-sm text-muted-foreground">Manage pending payments</div>
          </button>
        </div>
      </div>
    </div>
  );
}
