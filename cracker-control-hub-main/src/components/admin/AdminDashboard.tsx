
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Dashboard } from './Dashboard';
import { Profile } from './Profile';
import { NewOrders } from './NewOrders';
import { Suppliers } from './Suppliers';
import { ProductsNew } from './ProductsNew';
import { Transport } from './Transport';
import { Coupons } from './Coupons';
import { Enquiries } from './Enquiries';
import { Customers } from './Customers';

interface AdminDashboardProps {
  onLogout: () => void;
  userRole: 'admin' | 'vendor';
}

export const AdminDashboard = ({ onLogout, userRole }: AdminDashboardProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // State for highlighting specific items
  const [highlightId, setHighlightId] = useState<string | number | undefined>(undefined);
  
  // Get active section from URL
  const getActiveSectionFromPath = useCallback((pathname: string) => {
    const path = pathname.substring(1); // Remove leading slash
    if (path === '' || path === 'login') return 'dashboard';
    return path;
  }, []);

  const [activeSection, setActiveSection] = useState(() => 
    getActiveSectionFromPath(location.pathname)
  );

  // Centralized state for suppliers
  const [suppliers, setSuppliers] = useState([
    {
      id: 1,
      name: 'Rajesh Fireworks',
      shopName: 'Sparkle Fireworks',
      contact: '+91 98765 43210',
      email: 'rajesh@sparkle.com',
      location: 'Mumbai, Maharashtra',
      experience: '15 years',
      categories: ['Sparklers', 'Flower Pots', 'Rockets']
    },
    {
      id: 2,
      name: 'Priya Crackers',
      shopName: 'Diwali Delights',
      contact: '+91 87654 32109',
      email: 'priya@diwali.com',
      location: 'Delhi, NCR',
      experience: '10 years',
      categories: ['Chakri', 'Anar', 'Serpent']
    }
  ]);

  const [products, setProducts] = useState([
    {
      id: 1,
      name: 'Premium Sparkler Pack',
      category: 'Sparklers',
      description: 'High-quality sparklers that burn bright for 2-3 minutes. Perfect for celebrations and special occasions.',
      image: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=300&h=200&fit=crop',
      video: '',
      salePrice: 150,
      originalPrice: 200
    },
    {
      id: 2,
      name: 'Flower Pot Deluxe',
      category: 'Ground Crackers',
      description: 'Beautiful flower pot crackers with colorful sparks and safe burning. Great for family celebrations.',
      image: 'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=300&h=200&fit=crop',
      video: '',
      salePrice: 80,
      originalPrice: 100
    }
  ]);

  // Update active section when URL changes
  useEffect(() => {
    const newSection = getActiveSectionFromPath(location.pathname);
    if (newSection !== activeSection) {
      setActiveSection(newSection);
    }
  }, [location.pathname, activeSection, getActiveSectionFromPath]);

  // Enhanced section change handler to support highlighting
  const handleSectionChange = useCallback((section: string, highlightItemId?: string | number) => {
    setActiveSection(section);
    setHighlightId(highlightItemId);
    navigate(`/${section}`, { replace: true });
    
    // Clear highlight after a short delay to allow the component to process it
    if (highlightItemId) {
      setTimeout(() => setHighlightId(undefined), 3000);
    }
  }, [navigate]);

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard suppliers={suppliers} products={products} onSectionChange={handleSectionChange} />;
      case 'profile':
        return <Profile />;
      case 'orders':
        return <NewOrders highlightId={highlightId} />;
      case 'suppliers':
        return <Suppliers suppliers={suppliers} setSuppliers={setSuppliers} highlightId={highlightId} />;
      case 'products':
        return <ProductsNew products={products} setProducts={setProducts} highlightId={highlightId} userRole={userRole} />;
      case 'transport':
        return <Transport />;
      case 'coupons':
        return <Coupons />;
      case 'enquiries':
        return <Enquiries />;
      case 'customers':
        return <Customers />;
      default:
        return <Dashboard suppliers={suppliers} products={products} onSectionChange={handleSectionChange} />;
    }
  };

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      
      {/* Sidebar - Fixed height, fits page height */}
      <div className={`${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out fixed lg:relative z-50 lg:z-auto h-full flex-shrink-0`}>
        <Sidebar 
          activeSection={activeSection} 
          onSectionChange={(section) => {
            handleSectionChange(section);
            setIsMobileMenuOpen(false);
          }}
          onToggleMobile={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          isMobileMenuOpen={isMobileMenuOpen}
          onLogout={onLogout}
        />
      </div>
      
      {/* Main content - Full height container, no overflow */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* Mobile header */}
        <div className="lg:hidden bg-white shadow-sm border-b px-4 py-3 flex items-center justify-between flex-shrink-0">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center space-x-2">
            <img 
              src="/lovable-upload/logo.png" 
              alt="COD Crackers" 
              className="w-6 h-6"
            />
            <h1 className="text-lg font-semibold text-gray-800">COD Crackers</h1>
          </div>
          <div className="w-10"></div>
        </div>
        
        {/* Main content area - Each component handles its own scrolling */}
        <div className="flex-1 overflow-hidden">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};
