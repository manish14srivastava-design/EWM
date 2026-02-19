import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FileText, Mail, MessageSquare } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const workTypeConfig = {
  gmail: { label: "Gmail Work", icon: Mail, color: "bg-blue-500" },
  post: { label: "Post Work", icon: MessageSquare, color: "bg-green-500" },
  file: { label: "File Work", icon: FileText, color: "bg-purple-500" }
};

export default function Earnings() {
  const [earnings, setEarnings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchEarnings = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const url = filter === "all" ? `${API}/user/earnings` : `${API}/user/earnings?work_type=${filter}`;
      const response = await axios.get(url, config);

      setEarnings(response.data);
    } catch (error) {
      console.error(error);
      if (error.response?.status === 401) {
        localStorage.clear();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [filter, navigate]);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  const totalAmount = earnings.reduce((sum, e) => sum + e.amount, 0);

  const filters = [
    { id: "all", label: "All" },
    { id: "gmail", label: "Gmail" },
    { id: "post", label: "Post" },
    { id: "file", label: "File" }
  ];

  return (
    <div className="min-h-screen bg-background pb-20" data-testid="earnings-page">
      <Toaster position="top-center" />
      
      {/* Header */}
      <div className="px-4 py-6">
        <h1 className="text-2xl font-secondary font-bold text-white uppercase tracking-wide">Work-Wise Earnings</h1>
        <p className="text-sm text-muted-foreground mt-1">View your earnings breakdown</p>
      </div>

      {/* Filter Chips */}
      <div className="px-4 mb-6">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              data-testid={`filter-chip-${f.id}`}
              className={`${
                filter === f.id
                  ? "bg-amber-500 text-black font-bold shadow-[0_0_10px_rgba(234,179,8,0.3)]"
                  : "bg-white/5 text-muted-foreground border border-white/10 hover:bg-white/10"
              } rounded-full px-4 py-1.5 text-sm transition-all whitespace-nowrap`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Total Amount */}
      <div className="px-4 mb-6">
        <div className="rounded-2xl border border-white/5 bg-card shadow-xl p-5">
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Total ({filter === "all" ? "All" : filters.find(f => f.id === filter)?.label})</div>
          <div className="text-3xl font-secondary font-bold text-white">
            ₹{totalAmount.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Earnings List */}
      <div className="px-4">
        {loading ? (
          <div className="text-center text-muted-foreground py-8">Loading...</div>
        ) : earnings.length === 0 ? (
          <div className="text-center text-muted-foreground py-8" data-testid="no-earnings-message">
            No earnings found
          </div>
        ) : (
          <div className="space-y-3">
            {earnings.map((earning, idx) => {
              const config = workTypeConfig[earning.type] || workTypeConfig.file;
              const Icon = config.icon;
              return (
                <div
                  key={earning.id}
                  data-testid={`earning-item-${idx}`}
                  className="flex items-center justify-between p-4 bg-card/50 border border-white/5 rounded-xl hover:bg-card/80 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 ${config.color} rounded-lg flex items-center justify-center`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{config.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(earning.date).toLocaleDateString('en-IN')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-secondary font-bold text-white">₹{earning.amount}</div>
                    <div className={`text-xs ${
                      earning.status === 'paid' ? 'text-green-500' : 'text-orange-500'
                    }`}>
                      {earning.status === 'paid' ? 'Paid' : 'Pending'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
