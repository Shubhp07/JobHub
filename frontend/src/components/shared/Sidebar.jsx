import React, { useState, useEffect } from 'react';
import { Search, LogOut, ChevronUp, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';

const formatUserTypeLabel = (type) => {
  const normalized = (type || '').trim().toUpperCase();
  if (normalized === 'ADMIN') return 'Admin';
  if (normalized === 'EMPLOYER') return 'Employer';
  return 'Job Seeker';
};

const Sidebar = ({ menuItems, activeTab, setActiveTab, sidebarOpen = true, setSidebarOpen, onLogoutNavigate = '/login' }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    name: "User",
    email: "",
    userType: "",
    profilePicture: null
  });
  const [showUserDetails, setShowUserDetails] = useState(false);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Content-Type': 'application/json' };
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch('/api/users/profile', {
          credentials: "include", headers
        });

        if (response.ok) {
          const userData = await response.json();
          setUser({
            name: `${userData.firstName} ${userData.lastName}`,
            email: userData.email,
            userType: formatUserTypeLabel(userData.userType),
            profilePicture: userData.profilePicture
          });
          return;
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }

      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        setUser({
          name: `${parsed.firstName || ''} ${parsed.lastName || ''}`.trim() || parsed.fullName || "User",
          email: parsed.email || "",
          userType: formatUserTypeLabel(parsed.userType),
          profilePicture: parsed.profilePicture
        });
      }
    };

    fetchUserProfile();
  }, []);

  const getProfilePictureUrl = () => {
    if (user.profilePicture && user.profilePicture !== 'null' && user.profilePicture.trim() !== '') {
      if (user.profilePicture.startsWith('http')) return user.profilePicture;
      return `${API_BASE_URL}${user.profilePicture}`;
    }
    if (user.name && user.name !== "User") {
      const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase();
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=3b82f6&color=fff&size=100&font-size=0.5`;
    }
    return "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop";
  };

  const handleLogout = async () => {
    console.log("Logout clicked");
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include"
      });
    } catch (e) {
      console.error("Logout failed on backend", e);
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("refreshToken");
    
    navigate(onLogoutNavigate, { replace: true });
  };

  return (
    <aside className={`bg-white border-r border-stone-200/80 h-screen sticky top-0 flex flex-col pt-5 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
      {/* Logo as Toggle */}
      <div className={`hidden lg:flex items-center ${sidebarOpen ? 'px-6' : 'justify-center'} mb-8`}>
        <button 
          onClick={() => setSidebarOpen && setSidebarOpen(!sidebarOpen)}
          className="flex items-center gap-2.5 focus:outline-none group text-left"
          title="Toggle Sidebar"
        >
          <div className="w-8 h-8 rounded-xl bg-stone-100 flex items-center justify-center shrink-0 border border-stone-200/60 group-hover:border-stone-300 transition-all">
            <svg className="w-5 h-5 text-stone-900" viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 13l7-7 7 7" stroke="currentColor" />
              <path d="M5 19.5l7-7 7 7" className="stroke-indigo-600" />
            </svg>
          </div>
          {sidebarOpen && (
            <span className="text-xl font-medium tracking-tight leading-none text-stone-900 font-sans">
              JobHub
            </span>
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all text-sm font-medium ${
                isActive
                  ? 'bg-stone-900 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/80'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-stone-400'} ${!sidebarOpen && "mx-auto"}`} />
              {sidebarOpen && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <span className={`ml-auto text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-stone-800 text-stone-300' : (item.badgeColor || 'bg-emerald-50 text-emerald-700 border border-emerald-200')
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="p-3 border-t border-stone-200/80 bg-white">
        
        {/* User Profile toggle */}
        <div className="relative mb-1">
          {showUserDetails && sidebarOpen && (
            <div className="absolute bottom-full left-0 mb-2 w-full bg-white border border-stone-200 rounded-2xl shadow-xl p-3.5 z-50">
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-stone-900 truncate">{user.name}</p>
                <p className="text-xs text-stone-500 truncate">{user.email}</p>
                <span className="inline-block self-start font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200 mt-1">
                  {user.userType}
                </span>
              </div>
            </div>
          )}
          <button 
            onClick={() => setShowUserDetails(!showUserDetails)}
            className="w-full flex items-center gap-3 p-2 rounded-xl text-left text-stone-700 hover:bg-stone-100/80 transition-colors"
          >
            <div className="relative shrink-0">
              <img
                src={getProfilePictureUrl()}
                alt={`${user.name}'s profile`}
                className="h-8 w-8 rounded-full object-cover border border-stone-200"
                onError={(e) => {
                  e.target.src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(user.name) + "&background=3b82f6&color=fff&size=100";
                }}
              />
              <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white"></div>
            </div>
            {sidebarOpen && (
              <>
                <div className="flex-1 min-w-0">
                  <span className="font-medium truncate block text-sm text-stone-900">{user.name}</span>
                  <span className="text-[11px] text-stone-400 block truncate">{user.userType}</span>
                </div>
                {showUserDetails ? <ChevronDown className="w-4 h-4 shrink-0 text-stone-400" /> : <ChevronUp className="w-4 h-4 shrink-0 text-stone-400" />}
              </>
            )}
          </button>
        </div>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-xs font-medium text-stone-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
        >
          <LogOut className={`w-4 h-4 text-stone-400 hover:text-rose-600 transition-colors ${!sidebarOpen && "mx-auto"}`} />
          {sidebarOpen && <span>Log out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
