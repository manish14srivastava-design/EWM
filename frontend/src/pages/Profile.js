import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Camera, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Profile({ setAuth, setIsAdmin }) {
  const [user, setUser] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    telegram: "",
    upiId: "",
    upiName: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [profileRes, historyRes] = await Promise.all([
        axios.get(`${API}/user/profile`, config),
        axios.get(`${API}/user/payment-history`, config)
      ]);

      setUser(profileRes.data);
      setFormData({
        name: profileRes.data.name || "",
        telegram: profileRes.data.telegram || "",
        upiId: profileRes.data.upiId || "",
        upiName: profileRes.data.upiName || ""
      });
      setPaymentHistory(historyRes.data);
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

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API}/user/upload-photo`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setUser({ ...user, photoUrl: response.data.photoUrl });
      toast.success("Profile photo updated!");
    } catch (error) {
      toast.error("Failed to upload photo");
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(`${API}/user/profile`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setAuth(false);
    setIsAdmin(false);
    toast.success("Logged out successfully");
    setTimeout(() => {
      navigate('/login', { replace: true });
    }, 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-amber-500 text-xl font-secondary">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20" data-testid="profile-page">
      <Toaster position="top-center" />
      
      {/* Header */}
      <div className="px-4 py-6">
        <h1 className="text-2xl font-secondary font-bold text-white uppercase tracking-wide">Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your account settings</p>
      </div>

      {/* Profile Photo */}
      <div className="px-4 mb-6">
        <div className="rounded-2xl border border-white/5 bg-card shadow-xl p-6">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full border-4 border-amber-500/20 shadow-[0_0_30px_rgba(234,179,8,0.2)] overflow-hidden bg-secondary">
                {user?.photoUrl ? (
                  <img 
                    src={user.photoUrl} 
                    alt={user.name} 
                    className="w-full h-full object-cover"
                    data-testid="profile-avatar"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-amber-500">
                    {user?.name?.charAt(0)}
                  </div>
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                data-testid="change-photo-btn"
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center shadow-lg hover:bg-amber-600 transition-colors"
              >
                <Camera className="w-4 h-4 text-black" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>
            <div className="text-sm font-mono text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full mt-4">
              {user?.uid}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="px-4 mb-6">
        <div className="rounded-2xl border border-white/5 bg-card shadow-xl p-6 space-y-4">
          <div>
            <Label className="text-sm font-medium text-muted-foreground mb-1.5 block">Full Name</Label>
            <Input
              data-testid="profile-name-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="h-12 rounded-xl bg-black/20 border border-white/10 text-white"
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-muted-foreground mb-1.5 block">Telegram Username</Label>
            <Input
              data-testid="profile-telegram-input"
              value={formData.telegram}
              onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
              className="h-12 rounded-xl bg-black/20 border border-white/10 text-white"
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-muted-foreground mb-1.5 block">UPI ID</Label>
            <Input
              data-testid="profile-upi-input"
              placeholder="yourname@upi"
              value={formData.upiId}
              onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
              className="h-12 rounded-xl bg-black/20 border border-white/10 text-white"
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-muted-foreground mb-1.5 block">Account Holder Name</Label>
            <Input
              data-testid="profile-upi-name-input"
              value={formData.upiName}
              onChange={(e) => setFormData({ ...formData, upiName: e.target.value })}
              className="h-12 rounded-xl bg-black/20 border border-white/10 text-white"
            />
          </div>

          <Button
            onClick={handleSaveProfile}
            data-testid="save-profile-btn"
            disabled={saving}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold"
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Payment Summary */}
      <div className="px-4 mb-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/5 bg-card shadow-xl p-4" data-testid="total-paid-summary">
            <div className="text-xs uppercase tracking-widest text-green-500 mb-2">Total Paid</div>
            <div className="text-2xl font-secondary font-bold text-white">₹{user?.totalPaid || 0}</div>
          </div>
          <div className="rounded-xl border border-white/5 bg-card shadow-xl p-4" data-testid="total-pending-summary">
            <div className="text-xs uppercase tracking-widest text-orange-500 mb-2">Total Pending</div>
            <div className="text-2xl font-secondary font-bold text-white">₹{user?.totalPending || 0}</div>
          </div>
        </div>
      </div>

      {/* Payment History */}
      <div className="px-4 mb-6">
        <h3 className="text-lg font-secondary font-bold text-white mb-4 uppercase tracking-wide">Payment History</h3>
        {paymentHistory.length === 0 ? (
          <div className="text-center text-muted-foreground py-8 rounded-xl border border-white/5 bg-card" data-testid="no-payment-history">
            No payment history yet
          </div>
        ) : (
          <div className="space-y-3">
            {paymentHistory.map((payment, idx) => (
              <div
                key={payment.id}
                data-testid={`payment-item-${idx}`}
                className="flex items-center justify-between p-4 bg-card/50 border border-white/5 rounded-xl"
              >
                <div>
                  <div className="text-sm font-medium text-white">{payment.type} Work</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(payment.date).toLocaleDateString('en-IN')}
                  </div>
                </div>
                <div className="text-lg font-secondary font-bold text-green-500">₹{payment.amount}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Logout Button */}
      <div className="px-4">
        <Button
          onClick={handleLogout}
          data-testid="logout-btn"
          variant="outline"
          className="w-full h-12 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
}
