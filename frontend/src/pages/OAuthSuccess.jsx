// src/pages/OAuthSuccess.jsx
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';

const OAuthSuccess = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    // The JWT is now securely stored in an HttpOnly cookie, so we don't
    // need to extract it from the URL. The browser will automatically 
    // send it with the fetch request below thanks to credentials: "include".

    fetch(`${API_BASE_URL}/api/users/profile`, {
      credentials: "include", 
      headers: { "Content-Type": "application/json" },
    })
      .then(res => {
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        return res.json();
      })
      .then(user => {
        // Store access token from URL params if present
        // NOTE: token is also set via HttpOnly cookie by the backend
        const accessToken = params.get('access_token');
        if (accessToken) {
          localStorage.setItem('token', accessToken);
        }

        // Store user details for UI state
        localStorage.setItem('user', JSON.stringify(user));

        // ✅ FIX #3: Update AuthContext so isAuthenticated becomes true immediately
        login(user);

        // Clean URL params (remove token from browser history)
        window.history.replaceState({}, document.title, window.location.pathname);

        const userRole = (user.userType || '').trim().toUpperCase();

        if (userRole === 'ADMIN') {
          navigate('/dashboard/admin', { replace: true });
        } else if (userRole === 'EMPLOYER') {
          navigate('/dashboard/employer', { replace: true });
        } else if (userRole === 'JOBSEEKER') {
          navigate('/dashboard/jobseeker', { replace: true });
        } else {
          console.error(`Redirection failed: Unknown role "${user.userType}".`);
          navigate('/', { replace: true });
        }
      })
      .catch(err => {
        console.error("OAuth process failed:", err);
        localStorage.clear(); // Clear all auth data
        navigate('/login', { replace: true });
      });

  }, [navigate, params]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <h1 className="text-xl font-semibold">Finalizing login...</h1>
    </div>
  );
};

export default OAuthSuccess;
