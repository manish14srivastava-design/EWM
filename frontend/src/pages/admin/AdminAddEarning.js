import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminAddEarning() {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    userId: "",
    type: "",
    amount: "",
    date: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchUsers = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (error) {
      console.error(error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.clear();
        navigate('/login');
      }
    }
  }, [navigate]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.userId || !formData.type || !formData.amount) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/admin/earnings`, {
        userId: formData.userId,
        type: formData.type,
        amount: parseFloat(formData.amount),
        date: new Date(formData.date).toISOString()
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success("Earning added successfully!");
      setFormData({
        userId: "",
        type: "",
        amount: "",
        date: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to add earning");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-background pb-20 md:pb-8" data-testid="admin-add-earning-page">
      <Toaster position="top-center" />
      
      {/* Header */}
      <div className="px-4 md:px-8 py-6">
        <h1 className="text-2xl md:text-3xl font-secondary font-bold text-white uppercase tracking-wide">Add Earning</h1>
        <p className="text-sm text-muted-foreground mt-1">Add earnings for users by work type</p>
      </div>

      {/* Form */}
      <div className="px-4 md:px-8">
        <div className="max-w-2xl rounded-2xl border border-white/5 bg-card shadow-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-muted-foreground mb-2 block">Select User</Label>
              <Select value={formData.userId} onValueChange={(value) => setFormData({ ...formData, userId: value })}>
                <SelectTrigger data-testid="select-user" className="h-12 rounded-xl bg-black/20 border border-white/10 text-white">
                  <SelectValue placeholder="Choose a user" />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  {users.map((user) => (
                    <SelectItem key={user.uid} value={user.uid}>
                      {user.name} ({user.uid})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-muted-foreground mb-2 block">Work Type</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                <SelectTrigger data-testid="select-work-type" className="h-12 rounded-xl bg-black/20 border border-white/10 text-white">
                  <SelectValue placeholder="Select work type" />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  <SelectItem value="gmail">Gmail Work</SelectItem>
                  <SelectItem value="post">Post Work</SelectItem>
                  <SelectItem value="file">File Work</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-muted-foreground mb-2 block">Amount (₹)</Label>
              <Input
                data-testid="earning-amount-input"
                type="number"
                placeholder="Enter amount"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
                min="0"
                step="0.01"
                className="h-12 rounded-xl bg-black/20 border border-white/10 text-white"
              />
            </div>

            <div>
              <Label className="text-sm font-medium text-muted-foreground mb-2 block">Date</Label>
              <Input
                data-testid="earning-date-input"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                className="h-12 rounded-xl bg-black/20 border border-white/10 text-white"
              />
            </div>

            <Button
              type="submit"
              data-testid="add-earning-submit-btn"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold"
            >
              {loading ? "Adding Earning..." : "Add Earning"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
