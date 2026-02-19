import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchUsers = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
      setFilteredUsers(response.data);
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

  useEffect(() => {
    if (!searchQuery) {
      setFilteredUsers(users);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = users.filter(user => 
      user.uid.toLowerCase().includes(query) ||
      user.name.toLowerCase().includes(query) ||
      user.phone.includes(query)
    );
    setFilteredUsers(filtered);
  }, [searchQuery, users]);

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"? This will also delete all their earnings.`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/admin/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("User deleted successfully");
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to delete user");
    }
  };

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

      {/* Search Bar */}
      <div className="px-4 md:px-8 mb-6">
        <div className="max-w-md rounded-xl border border-white/10 bg-black/20 flex items-center gap-3 px-4 h-12">
          <Search className="w-5 h-5 text-muted-foreground" />
          <Input
            data-testid="user-search-input"
            type="text"
            placeholder="Search by UID, Name, or Phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 border-0 bg-transparent focus:ring-0 text-white placeholder:text-muted-foreground/50 h-full p-0"
          />
        </div>
        {searchQuery && (
          <p className="text-sm text-muted-foreground mt-2">
            Found {filteredUsers.length} user(s)
          </p>
        )}
      </div>

      {/* Users List */}
      <div className="px-4 md:px-8">
        {loading ? (
          <div className="text-center text-muted-foreground py-8">Loading...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">No users found</div>
        ) : (
          <div className="rounded-2xl border border-white/5 bg-card shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="p-4 text-xs font-bold text-white uppercase tracking-wider">User</th>
                    <th className="p-4 text-xs font-bold text-white uppercase tracking-wider">Phone</th>
                    <th className="p-4 text-xs font-bold text-white uppercase tracking-wider">Telegram</th>
                    <th className="p-4 text-xs font-bold text-white uppercase tracking-wider text-right">Total Income</th>
                    <th className="p-4 text-xs font-bold text-white uppercase tracking-wider text-right">Pending</th>
                    <th className="p-4 text-xs font-bold text-white uppercase tracking-wider text-right">Paid</th>
                    <th className="p-4 text-xs font-bold text-white uppercase tracking-wider text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user, idx) => (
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
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleViewDetails(user.uid)}
                            data-testid={`view-user-btn-${idx}`}
                            className="p-2 rounded-lg hover:bg-white/10 text-amber-500 hover:text-amber-400 transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.uid, user.name)}
                            data-testid={`delete-user-btn-${idx}`}
                            className="p-2 rounded-lg hover:bg-red-500/10 text-red-500 hover:text-red-400 transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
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
