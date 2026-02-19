import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, Mail, MessageSquare } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const workTypeConfig = {
  gmail: { label: "Gmail Work", icon: Mail, color: "bg-blue-500" },
  post: { label: "Post Work", icon: MessageSquare, color: "bg-green-500" },
  file: { label: "File Work", icon: FileText, color: "bg-purple-500" }
};

export default function Reports() {
  const [filterType, setFilterType] = useState("all");
  const [workType, setWorkType] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      let url = `${API}/user/reports?filter_type=${filterType}`;
      if (workType !== "all") url += `&work_type=${workType}`;
      if (filterType === "custom" && startDate) url += `&start_date=${startDate}`;
      if (filterType === "custom" && endDate) url += `&end_date=${endDate}`;

      const response = await axios.get(url, config);
      setReport(response.data);
    } catch (error) {
      console.error(error);
      if (error.response?.status === 401) {
        localStorage.clear();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [filterType, workType, startDate, endDate, navigate]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleCustomFilter = () => {
    fetchReport();
  };

  return (
    <div className="min-h-screen bg-background pb-20" data-testid="reports-page">
      <Toaster position="top-center" />
      
      {/* Header */}
      <div className="px-4 py-6">
        <h1 className="text-2xl font-secondary font-bold text-white uppercase tracking-wide">Reports</h1>
        <p className="text-sm text-muted-foreground mt-1">Advanced earnings analysis</p>
      </div>

      {/* Filters */}
      <div className="px-4 mb-6 space-y-4">
        <div className="rounded-2xl border border-white/5 bg-card shadow-xl p-5 space-y-4">
          <div>
            <Label className="text-sm font-medium text-muted-foreground mb-2 block">Time Period</Label>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger data-testid="filter-type-select" className="h-12 rounded-xl bg-black/20 border border-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-white/10">
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="daily">Today</SelectItem>
                <SelectItem value="monthly">This Month</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filterType === "custom" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium text-muted-foreground mb-2 block">Start Date</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-12 rounded-xl bg-black/20 border border-white/10 text-white"
                />
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground mb-2 block">End Date</Label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-12 rounded-xl bg-black/20 border border-white/10 text-white"
                />
              </div>
            </div>
          )}

          <div>
            <Label className="text-sm font-medium text-muted-foreground mb-2 block">Work Type</Label>
            <Select value={workType} onValueChange={setWorkType}>
              <SelectTrigger data-testid="work-type-select" className="h-12 rounded-xl bg-black/20 border border-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-white/10">
                <SelectItem value="all">All Work Types</SelectItem>
                <SelectItem value="gmail">Gmail Work</SelectItem>
                <SelectItem value="post">Post Work</SelectItem>
                <SelectItem value="file">File Work</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filterType === "custom" && (
            <Button
              onClick={handleCustomFilter}
              data-testid="apply-filter-btn"
              className="w-full h-12 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold"
            >
              Apply Filter
            </Button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      {report && (
        <div className="px-4 mb-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/5 bg-card shadow-xl p-4" data-testid="total-earnings-card">
              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Total</div>
              <div className="text-xl font-secondary font-bold text-white">₹{report.totalEarnings}</div>
            </div>
            <div className="rounded-xl border border-white/5 bg-card shadow-xl p-4" data-testid="total-paid-card">
              <div className="text-xs uppercase tracking-widest text-green-500 mb-2">Paid</div>
              <div className="text-xl font-secondary font-bold text-white">₹{report.totalPaid}</div>
            </div>
            <div className="rounded-xl border border-white/5 bg-card shadow-xl p-4" data-testid="total-pending-card">
              <div className="text-xs uppercase tracking-widest text-orange-500 mb-2">Pending</div>
              <div className="text-xl font-secondary font-bold text-white">₹{report.totalPending}</div>
            </div>
          </div>
        </div>
      )}

      {/* Earnings List */}
      <div className="px-4">
        {loading ? (
          <div className="text-center text-muted-foreground py-8">Loading...</div>
        ) : report && report.earnings.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">No earnings found for the selected filters</div>
        ) : (
          report && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">
                Earnings List ({report.earnings.length})
              </h3>
              {report.earnings.map((earning, idx) => {
                const config = workTypeConfig[earning.type] || workTypeConfig.file;
                const Icon = config.icon;
                return (
                  <div
                    key={earning.id}
                    className="flex items-center justify-between p-4 bg-card/50 border border-white/5 rounded-xl"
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
          )
        )}
      </div>
    </div>
  );
}
