import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "@/App.css";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Earnings from "@/pages/Earnings";
import Reports from "@/pages/Reports";
import Profile from "@/pages/Profile";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminAddEarning from "@/pages/admin/AdminAddEarning";
import AdminPayments from "@/pages/admin/AdminPayments";
import AdminNotifications from "@/pages/admin/AdminNotifications";
import BottomNav from "@/components/BottomNav";
import AdminNav from "@/components/AdminNav";
import InstallPrompt from "@/components/InstallPrompt";
import NotificationPermission from "@/components/NotificationPermission";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      try {
        const userData = JSON.parse(user);
        setIsAuthenticated(true);
        setIsAdmin(userData.isAdmin || false);
      } catch (e) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);

    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
          .then(registration => {
            console.log('SW registered:', registration);
          })
          .catch(error => {
            console.log('SW registration failed:', error);
          });
      });
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-amber-500 text-xl font-secondary">Loading...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <div className="noise-texture" />
      <InstallPrompt />
      <NotificationPermission />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={
            isAuthenticated ? <Navigate to={isAdmin ? "/admin/dashboard" : "/dashboard"} /> : <Login setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} />
          } />
          <Route path="/register" element={
            isAuthenticated ? <Navigate to={isAdmin ? "/admin/dashboard" : "/dashboard"} /> : <Register setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} />
          } />
          
          {/* User Routes */}
          <Route path="/dashboard" element={
            isAuthenticated && !isAdmin ? <><Dashboard setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} /><BottomNav /></> : <Navigate to="/login" />
          } />
          <Route path="/earnings" element={
            isAuthenticated && !isAdmin ? <><Earnings setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} /><BottomNav /></> : <Navigate to="/login" />
          } />
          <Route path="/reports" element={
            isAuthenticated && !isAdmin ? <><Reports setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} /><BottomNav /></> : <Navigate to="/login" />
          } />
          <Route path="/profile" element={
            isAuthenticated && !isAdmin ? <><Profile setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} /><BottomNav /></> : <Navigate to="/login" />
          } />
          
          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={
            isAuthenticated && isAdmin ? <><AdminNav setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} /><AdminDashboard /></> : <Navigate to="/login" />
          } />
          <Route path="/admin/users" element={
            isAuthenticated && isAdmin ? <><AdminNav setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} /><AdminUsers /></> : <Navigate to="/login" />
          } />
          <Route path="/admin/add-earning" element={
            isAuthenticated && isAdmin ? <><AdminNav setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} /><AdminAddEarning /></> : <Navigate to="/login" />
          } />
          <Route path="/admin/payments" element={
            isAuthenticated && isAdmin ? <><AdminNav setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} /><AdminPayments /></> : <Navigate to="/login" />
          } />
          <Route path="/admin/notifications" element={
            isAuthenticated && isAdmin ? <><AdminNav setAuth={setIsAuthenticated} setIsAdmin={setIsAdmin} /><AdminNotifications /></> : <Navigate to="/login" />
          } />
          
          <Route path="/" element={
            <Navigate to={isAuthenticated ? (isAdmin ? "/admin/dashboard" : "/dashboard") : "/login"} />
          } />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
