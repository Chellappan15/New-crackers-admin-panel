
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LoginPage } from '@/components/admin/LoginPage';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

const Index = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<'admin' | 'vendor'>('admin');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = (role: 'admin' | 'vendor') => {
    setIsLoggedIn(true);
    setUserRole(role);
    localStorage.setItem('crackers_craze_logged_in', 'true');
    localStorage.setItem('crackers_craze_role', role);
    navigate('/dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole('admin');
    localStorage.removeItem('crackers_craze_logged_in');
    localStorage.removeItem('crackers_craze_role');
    navigate('/login');
  };

  useEffect(() => {
    const storedAuth = localStorage.getItem('crackers_craze_logged_in') === 'true';
    const storedRole = (localStorage.getItem('crackers_craze_role') as 'admin' | 'vendor') || 'admin';
    setIsLoggedIn(storedAuth);
    setUserRole(storedRole);
    
    setTimeout(() => {
      setIsLoading(false);
    }, 100);
    
    if (!storedAuth && location.pathname !== '/login') {
      navigate('/login', { replace: true });
    } else if (storedAuth && location.pathname === '/login') {
      navigate('/dashboard', { replace: true });
    } else if (storedAuth && location.pathname === '/') {
      navigate('/dashboard', { replace: true });
    } else if (!storedAuth && location.pathname === '/') {
      navigate('/login', { replace: true });
    }
  }, [location.pathname, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return <AdminDashboard onLogout={handleLogout} userRole={userRole} />;
};

export default Index;
