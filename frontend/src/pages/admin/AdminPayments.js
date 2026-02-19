import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ExternalLink, CheckCircle, Edit2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminPayments() {
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(searchParams.get('userId') || "");
  const [userDetails, setUserDetails] = useState(null);
  const [earnings, setEarnings] = useState([]);
  const [selectedEarnings, setSelectedEarnings] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editAmount, setEditAmount] = useState("");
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

  const fetchUserEarnings = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/admin/user/${selectedUserId}/earnings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserDetails(response.data.user);
      setEarnings(response.data.earnings);
      const pendingIds = response.data.earnings.filter(e => e.status === 'pending').map(e => e.id);
      setSelectedEarnings(pendingIds);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch user earnings");
    } finally {
      setLoading(false);
    }
  }, [selectedUserId, navigate]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (selectedUserId) {
      fetchUserEarnings();
    }
  }, [selectedUserId, fetchUserEarnings]);

  const handleToggleEarning = (earningId) => {
    setSelectedEarnings(prev => 
      prev.includes(earningId) 
        ? prev.filter(id => id !== earningId)
        : [...prev, earningId]
    );
  };

  const handleProcessPayment = async () => {
    if (selectedEarnings.length === 0) {
      toast.error("Please select earnings to pay");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/admin/pay`, {
        userId: selectedUserId,
        earningIds: selectedEarnings
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success("Payment processed successfully!");
      fetchUserEarnings();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to process payment");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPay = () => {
    if (!userDetails?.upiId) {
      toast.error("User has not set UPI ID");
      return;
    }

    const totalAmount = earnings
      .filter(e => selectedEarnings.includes(e.id))
      .reduce((sum, e) => sum + e.amount, 0);

    const upiUrl = `upi://pay?pa=${userDetails.upiId}&pn=${encodeURIComponent(userDetails.upiName || userDetails.name)}&am=${totalAmount}`;
    window.location.href = upiUrl;
  };

  const handleStartEdit = (earning) => {
    setEditingId(earning.id);
    setEditAmount(earning.amount.toString());
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditAmount("");
  };

  const handleSaveEdit = async (earningId) => {
    if (!editAmount || parseFloat(editAmount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API}/admin/earning/${earningId}`, {
        amount: parseFloat(editAmount)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success("Earning updated successfully!");
      setEditingId(null);
      setEditAmount("");
      fetchUserEarnings();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to update earning");
    }
  };

  const totalPayable = earnings.filter(e => selectedEarnings.includes(e.id)).reduce((sum, e) => sum + e.amount, 0);
  const pendingEarnings = earnings.filter(e => e.status === 'pending');

  return (
    <div className="flex-1 min-h-screen bg-background pb-20 md:pb-8" data-testid="admin-payments-page">
      <Toaster position="top-center" />
      
      {/* Header */}
      <div className="px-4 md:px-8 py-6">
        <h1 className="text-2xl md:text-3xl font-secondary font-bold text-white uppercase tracking-wide">Process Payments</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage and process user payments</p>
      </div>

      {/* User Selection */}
      <div className="px-4 md:px-8 mb-6">
        <div className="max-w-2xl rounded-2xl border border-white/5 bg-card shadow-xl p-6">
          <Label className="text-sm font-medium text-muted-foreground mb-2 block">Select User</Label>
          <Select value={selectedUserId} onValueChange={setSelectedUserId}>
            <SelectTrigger data-testid="select-user-payment" className="h-12 rounded-xl bg-black/20 border border-white/10 text-white">
              <SelectValue placeholder="Choose a user" />
            </SelectTrigger>
            <SelectContent className="bg-card border-white/10">
              {users.map((user) => (
                <SelectItem key={user.uid} value={user.uid}>
                  {user.name} ({user.uid}) - Pending: ₹{user.totalPending}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* User Details & Earnings */}
      {selectedUserId && userDetails && (
        <>
          {/* User Info Card */}
          <div className="px-4 md:px-8 mb-6">
            <div className="rounded-2xl border border-white/5 bg-card shadow-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-secondary font-bold text-white">{userDetails.name}</h3>
                  <p className="text-sm text-muted-foreground font-mono">{userDetails.uid}</p>
                  {userDetails.upiId && (
                    <p className="text-sm text-amber-500 mt-1">UPI: {userDetails.upiId}</p>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-xs uppercase tracking-widest text-orange-500 mb-1">Total Payable</div>
                  <div className="text-3xl font-secondary font-bold text-white" data-testid="total-payable-amount">
                    ₹{userDetails.totalPending}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Selected Amount & Actions */}
          {pendingEarnings.length > 0 && (
            <div className="px-4 md:px-8 mb-6">
              <div className="rounded-2xl border border-white/5 bg-card shadow-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Selected Amount</div>
                    <div className="text-2xl font-secondary font-bold text-amber-500" data-testid="selected-payment-amount">
                      ₹{totalPayable}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    {userDetails.upiId && (
                      <Button
                        onClick={handleQuickPay}
                        data-testid="quick-pay-btn"
                        variant="outline"
                        className="h-12 rounded-xl border border-amber-500/30 text-amber-500 hover:bg-amber-500/10"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Quick Pay
                      </Button>
                    )}
                    <Button
                      onClick={handleProcessPayment}
                      data-testid="process-payment-btn"
                      disabled={loading || selectedEarnings.length === 0}
                      className="h-12 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Paid
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Earnings List */}
          <div className="px-4 md:px-8">
            {loading ? (
              <div className="text-center text-muted-foreground py-8">Loading...</div>
            ) : earnings.length === 0 ? (
              <div className="text-center text-muted-foreground py-8 rounded-xl border border-white/5 bg-card">
                No earnings found for this user
              </div>
            ) : (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">
                  Earnings List ({earnings.length})
                </h3>
                {earnings.map((earning, idx) => (
                  <div
                    key={earning.id}
                    data-testid={`earning-payment-item-${idx}`}
                    className={`flex items-center justify-between p-4 border rounded-xl transition-all ${
                      earning.status === 'pending'
                        ? selectedEarnings.includes(earning.id)
                          ? 'bg-amber-500/10 border-amber-500/30'
                          : 'bg-card/50 border-white/5 hover:bg-card/80'
                        : 'bg-green-500/10 border-green-500/30 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {earning.status === 'pending' && (
                        <input
                          type="checkbox"
                          checked={selectedEarnings.includes(earning.id)}
                          onChange={() => handleToggleEarning(earning.id)}
                          data-testid={`earning-checkbox-${idx}`}
                          className="w-5 h-5 rounded border-white/10 bg-black/20 checked:bg-amber-500"
                        />
                      )}
                      <div>
                        <div className="text-sm font-medium text-white capitalize">{earning.type} Work</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(earning.date).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {editingId === earning.id ? (
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            className="w-24 h-9 rounded-lg bg-black/20 border border-white/10 text-white"
                            data-testid={`edit-amount-input-${idx}`}
                          />
                          <button
                            onClick={() => handleSaveEdit(earning.id)}
                            data-testid={`save-edit-btn-${idx}`}
                            className="p-2 rounded-lg bg-green-500/20 text-green-500 hover:bg-green-500/30 transition-colors"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            data-testid={`cancel-edit-btn-${idx}`}
                            className="p-2 rounded-lg bg-red-500/20 text-red-500 hover:bg-red-500/30 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <div className="text-lg font-secondary font-bold text-white">₹{earning.amount}</div>
                            <div className={`text-xs ${
                              earning.status === 'paid' ? 'text-green-500' : 'text-orange-500'
                            }`}>
                              {earning.status === 'paid' ? 'Paid' : 'Pending'}
                            </div>
                          </div>
                          {earning.status === 'pending' && (
                            <button
                              onClick={() => handleStartEdit(earning)}
                              data-testid={`edit-earning-btn-${idx}`}
                              className="p-2 rounded-lg hover:bg-amber-500/10 text-amber-500 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Label({ children, className }) {
  return <label className={className}>{children}</label>;
}
