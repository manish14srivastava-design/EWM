import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminNotifications() {
  const [formData, setFormData] = useState({
    title: "",
    message: ""
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendNotification = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.message) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API}/admin/broadcast-notification`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success(`Notification sent to ${response.data.usersNotified} users!`);
      setFormData({ title: "", message: "" });
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.clear();
        navigate('/login');
      }
      toast.error(error.response?.data?.detail || "Failed to send notification");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-background pb-20 md:pb-8" data-testid="admin-notifications-page">
      <Toaster position="top-center" />
      
      {/* Header */}
      <div className="px-4 md:px-8 py-6">
        <h1 className="text-2xl md:text-3xl font-secondary font-bold text-white uppercase tracking-wide">Broadcast Notification</h1>
        <p className="text-sm text-muted-foreground mt-1">Send notifications to all users instantly</p>
      </div>

      {/* Form */}
      <div className="px-4 md:px-8">
        <div className="max-w-2xl rounded-2xl border border-white/5 bg-card shadow-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center">
              <Bell className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h3 className="text-lg font-secondary font-bold text-white">Send to All Users</h3>
              <p className="text-xs text-muted-foreground">Instant notification delivery</p>
            </div>
          </div>

          <form onSubmit={handleSendNotification} className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-white mb-2 block">Notification Title</Label>
              <Input
                data-testid="notification-title-input"
                type="text"
                placeholder="Enter title (e.g., New Payment Processed)"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="h-12 rounded-xl bg-black/20 border border-white/10 text-white"
              />
            </div>

            <div>
              <Label className="text-sm font-medium text-white mb-2 block">Message</Label>
              <Textarea
                data-testid="notification-message-input"
                placeholder="Enter your message..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
                rows={6}
                className="rounded-xl bg-black/20 border border-white/10 text-white resize-none"
              />
            </div>

            <Button
              type="submit"
              data-testid="send-notification-btn"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold"
            >
              {loading ? "Sending..." : "Send to All Users"}
            </Button>
          </form>

          <div className="mt-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <p className="text-sm text-amber-500">
              <strong>Note:</strong> This notification will be sent to all registered users immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
