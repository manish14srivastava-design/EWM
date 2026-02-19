import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import CountUp from "react-countup";
import { motion } from "framer-motion";
import { Wallet, TrendingUp, Calendar, Clock, ArrowRight } from "lucide-react";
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
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="text-amber-500 text-xl font-secondary"
        >
          <Wallet className="w-12 h-12" />
        </motion.div>
      </div>
    );
  }

  const stats = [
    { label: "Lifetime Earning", value: dashboard?.lifetimeEarning || 0, icon: Wallet, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Today Income", value: dashboard?.todayIncome || 0, icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Yesterday Income", value: dashboard?.yesterdayIncome || 0, icon: Calendar, color: "text-blue-400", bg: "bg-blue-400/10" },
    { label: "Pending Income", value: dashboard?.pendingIncome || 0, icon: Clock, color: "text-orange-500", bg: "bg-orange-500/10" }
  ];

  return (
    <div className="min-h-screen bg-background pb-20" data-testid="user-dashboard">
      <Toaster position="top-center" />
      
      {/* Header with Logo on Left */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-4 p-4 border-b border-white/10 bg-card/50 backdrop-blur-sm sticky top-0 z-10"
      >
        <EWMLogo size="sm" />
        <div>
          <h1 className="text-lg font-secondary font-bold text-white uppercase tracking-wide">
            EWM – Earn With Manish
          </h1>
          <p className="text-xs text-amber-500 font-medium">Zero Investment Work</p>
        </div>
      </motion.div>

      {/* Profile Header */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="flex flex-col items-center justify-center py-8 relative"
      >
        <motion.div 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-24 h-24 rounded-full border-4 border-amber-500/30 shadow-[0_0_30px_rgba(234,179,8,0.3)] mb-4 overflow-hidden bg-secondary relative"
        >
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
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-amber-500"
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            style={{ clipPath: "polygon(0 0, 50% 0, 50% 100%, 0 100%)" }}
          />
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-xl font-bold text-white" 
          data-testid="user-name"
        >
          {user?.name}
        </motion.h2>
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="text-sm font-mono text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full mt-2 border border-amber-500/30" 
          data-testid="user-uid"
        >
          {user?.uid}
        </motion.div>
      </motion.div>

      {/* Income Summary Cards - SINGLE COLUMN */}
      <div className="px-4">
        <div className="flex flex-col gap-4 max-w-md mx-auto">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 * idx }}
                whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(234, 179, 8, 0.2)" }}
                whileTap={{ scale: 0.98 }}
                className="stat-card rounded-2xl border border-white/5 bg-card shadow-xl p-5 relative overflow-hidden group cursor-pointer"
                data-testid={`stat-card-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <motion.div 
                  className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl"
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.5, 0.3]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-xs uppercase tracking-widest text-muted-foreground font-primary mb-2">
                      {stat.label}
                    </div>
                    <motion.div 
                      className="text-3xl font-secondary font-bold text-white tabular-nums" 
                      data-testid={`stat-value-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 * idx }}
                    >
                      ₹<CountUp end={stat.value} duration={2} separator="," />
                    </motion.div>
                  </div>
                  <motion.div 
                    className={`w-16 h-16 rounded-xl ${stat.bg} flex items-center justify-center`}
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Icon className={`w-8 h-8 ${stat.color}`} />
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mt-8 max-w-md mx-auto">
        <motion.h3 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-lg font-secondary font-bold text-white mb-4 uppercase tracking-wide"
        >
          Quick Access
        </motion.h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Earnings", desc: "Work-wise breakdown", path: "/earnings", testId: "goto-earnings-btn" },
            { label: "Reports", desc: "Advanced filtering", path: "/reports", testId: "goto-reports-btn" }
          ].map((action, idx) => (
            <motion.button
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + (idx * 0.1) }}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(action.path)}
              data-testid={action.testId}
              className="rounded-xl bg-secondary border border-white/5 p-5 text-left hover:border-amber-500/30 transition-all group relative overflow-hidden"
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/10 to-amber-500/0"
                initial={{ x: "-100%" }}
                whileHover={{ x: "100%" }}
                transition={{ duration: 0.5 }}
              />
              <div className="text-amber-500 font-secondary font-bold text-lg mb-1 flex items-center justify-between">
                {action.label}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </div>
              <div className="text-xs text-muted-foreground">{action.desc}</div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
