import React, { useState, useEffect } from 'react';
import { Search, LogOut, ChevronUp, ChevronDown, Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import useTheme from '../../useTheme';

const formatUserTypeLabel = (type) => {
  const normalized = (type || '').trim().toUpperCase();
  if (normalized === 'ADMIN') return 'Admin';
  if (normalized === 'EMPLOYER') return 'Employer';
  return 'Job Seeker';
};

const Sidebar = ({ menuItems, activeTab, setActiveTab, sidebarOpen = true, setSidebarOpen, onLogoutNavigate = '/login' }) => {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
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
    <aside className={`bg-surface-bright border-r border-line h-screen sticky top-0 flex flex-col pt-5 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
      {/* Logo as Toggle */}
      <div className={`hidden lg:flex items-center ${sidebarOpen ? 'px-6' : 'justify-center'} mb-8`}>
        <button 
          onClick={() => setSidebarOpen && setSidebarOpen(!sidebarOpen)}
          className="flex items-center gap-2.5 focus:outline-none group text-left"
          title="Toggle Sidebar"
        >
          <div className="w-8 h-8 rounded-xl bg-surface-variant flex items-center justify-center shrink-0 border border-line group-hover:border-on-surface-variant/40 transition-all">
            <svg className="w-5 h-5 text-on-surface" viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 13l7-7 7 7" stroke="currentColor" />
              <path d="M5 19.5l7-7 7 7" className="stroke-indigo-600 dark:stroke-indigo-400" />
            </svg>
          </div>
          {sidebarOpen && (
            <span className="text-xl font-medium tracking-tight leading-none text-on-surface font-sans">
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
                  ? 'bg-stone-900 dark:bg-indigo-600 text-white shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-variant/70'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-on-surface-variant'} ${!sidebarOpen && "mx-auto"}`} />
              {sidebarOpen && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <span className={`ml-auto text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-stone-800 dark:bg-indigo-700 text-stone-200' : (item.badgeColor || 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800')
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
      <div className="p-3 border-t border-line bg-surface-bright">
        
        {/* User Profile toggle */}
        <div className="relative mb-1">
          {showUserDetails && sidebarOpen && (
            <div className="absolute bottom-full left-0 mb-2 w-full bg-surface-bright border border-line rounded-2xl shadow-xl p-3.5 z-50">
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-on-surface truncate">{user.name}</p>
                <p className="text-xs text-on-surface-variant truncate">{user.email}</p>
                <span className="inline-block self-start font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant border border-line mt-1">
                  {user.userType}
                </span>
              </div>
            </div>
          )}
          <button 
            onClick={() => setShowUserDetails(!showUserDetails)}
            className="w-full flex items-center gap-3 p-2 rounded-xl text-left text-on-surface hover:bg-surface-variant/70 transition-colors"
          >
            <div className="relative shrink-0">
              <img
                src={getProfilePictureUrl()}
                alt={`${user.name}'s profile`}
                className="h-8 w-8 rounded-full object-cover border border-line"
                onError={(e) => {
                  e.target.src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(user.name) + "&background=3b82f6&color=fff&size=100";
                }}
              />
              <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-surface-bright"></div>
            </div>
            {sidebarOpen && (
              <>
                <div className="flex-1 min-w-0">
                  <span className="font-medium truncate block text-sm text-on-surface">{user.name}</span>
                  <span className="text-[11px] text-on-surface-variant block truncate">{user.userType}</span>
                </div>
                {showUserDetails ? <ChevronDown className="w-4 h-4 shrink-0 text-on-surface-variant" /> : <ChevronUp className="w-4 h-4 shrink-0 text-on-surface-variant" />}
              </>
            )}
          </button>
        </div>

        <button
          onClick={toggle}
          aria-label="Toggle theme"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-xs font-medium text-on-surface-variant hover:bg-surface-variant/70 hover:text-on-surface transition-colors mb-1"
        >
          {theme === "dark" ? (
            <Sun size={20} className={`shrink-0 text-amber-400 ${!sidebarOpen && "mx-auto"}`} />
          ) : (
            <Moon size={20} className={`shrink-0 text-on-surface-variant ${!sidebarOpen && "mx-auto"}`} />
          )}
          {sidebarOpen && <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
        </button>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-xs font-medium text-on-surface-variant hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
        >
          <LogOut className={`w-4 h-4 text-on-surface-variant hover:text-rose-600 dark:hover:text-rose-400 transition-colors ${!sidebarOpen && "mx-auto"}`} />
          {sidebarOpen && <span>Log out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
