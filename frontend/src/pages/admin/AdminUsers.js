import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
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
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleViewDetails = (userId) => {
    navigate(`/admin/payments?userId=${userId}`);
  };

  return (
    <div className="flex-1 min-h-screen bg-background pb-20 md:pb-8" data-testid="admin-users-page">
      <Toaster position="top-center" />
      
      {/* Header */}
      <div className="px-4 md:px-8 py-6">
        <h1 className="text-2xl md:text-3xl font-secondary font-bold text-white uppercase tracking-wide">Users</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage all registered users</p>
      </div>

      {/* Users List */}
      <div className="px-4 md:px-8">
        {loading ? (
          <div className="text-center text-muted-foreground py-8">Loading...</div>
        ) : users.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">No users found</div>
        ) : (
          <div className="rounded-2xl border border-white/5 bg-card shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">User</th>
                    <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Phone</th>
                    <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Telegram</th>
                    <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider text-right">Total Income</th>
                    <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider text-right">Pending</th>
                    <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider text-right">Paid</th>
                    <th className="p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, idx) => (
                    <tr key={user.uid} className="border-b border-white/5 hover:bg-white/5 transition-colors" data-testid={`user-row-${idx}`}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-bold text-amber-500">
                            {user.name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-white">{user.name}</div>
                            <div className="text-xs text-muted-foreground font-mono">{user.uid}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-white">{user.phone}</td>
                      <td className="p-4 text-sm text-white">{user.telegram}</td>
                      <td className="p-4 text-sm text-white text-right font-secondary">₹{user.totalIncome}</td>
                      <td className="p-4 text-sm text-orange-500 text-right font-secondary">₹{user.totalPending}</td>
                      <td className="p-4 text-sm text-green-500 text-right font-secondary">₹{user.totalPaid}</td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleViewDetails(user.uid)}
                          data-testid={`view-user-btn-${idx}`}
                          className="p-2 rounded-lg hover:bg-white/10 text-amber-500 hover:text-amber-400 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
