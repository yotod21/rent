
import React from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, User as UserIcon, LayoutDashboard, CreditCard } from 'lucide-react';
import { Button } from './UI';
import { useAuth } from '../context/AuthContext';

export const PublicLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
      logout();
      navigate('/');
      setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold tracking-tighter text-indigo-600">
                RentMaster
              </Link>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <NavLink 
                to="/" 
                className={({isActive}) => `text-sm font-medium transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Home
              </NavLink>
              <NavLink 
                to="/rentals/houses" 
                className={({isActive}) => `text-sm font-medium transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Rent a House
              </NavLink>
              <NavLink 
                to="/rentals/cars" 
                className={({isActive}) => `text-sm font-medium transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Rent a Car
              </NavLink>
              {user && user.role === 'customer' && (
                  <NavLink 
                    to="/my-rentals" 
                    className={({isActive}) => `text-sm font-medium transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    My Rentals
                  </NavLink>
              )}
            </div>

            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                  <div className="flex items-center gap-4">
                      {user.role === 'admin' && (
                          <Link to="/admin/dashboard">
                              <Button variant="secondary" className="text-xs bg-slate-100 border-slate-200 hover:bg-slate-200">
                                  <LayoutDashboard className="w-3 h-3 mr-1" /> Dashboard
                              </Button>
                          </Link>
                      )}
                      
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${user.role === 'admin' ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'}`}>
                              {user.name.charAt(0)}
                          </div>
                          <span>{user.name}</span>
                      </div>
                      <Button variant="outline" onClick={handleLogout} className="text-xs border-slate-200 hover:bg-slate-50">
                          <LogOut className="w-3 h-3 mr-1" /> Sign Out
                      </Button>
                  </div>
              ) : (
                <>
                    <Link to="/login">
                        <Button variant="outline" className="text-xs">Log In</Button>
                    </Link>
                    <Link to="/register">
                        <Button className="text-xs">Register</Button>
                    </Link>
                </>
              )}
            </div>

            <div className="flex items-center md:hidden">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-500 hover:text-slate-700"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-100">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link 
                to="/" 
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link 
                to="/rentals/houses" 
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Houses
              </Link>
              <Link 
                to="/rentals/cars" 
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Cars
              </Link>
              
              <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
                {user ? (
                    <>
                        <div className="px-3 py-2 flex items-center text-slate-700 font-medium">
                            <UserIcon className="w-4 h-4 mr-2" /> {user.name} ({user.role})
                        </div>
                        {user.role === 'customer' && (
                             <Link to="/my-rentals" onClick={() => setIsMobileMenuOpen(false)}>
                                <Button variant="secondary" className="w-full justify-start mb-2">
                                    <CreditCard className="w-4 h-4 mr-2" /> My Rentals
                                </Button>
                             </Link>
                        )}
                        {user.role === 'admin' && (
                             <Link to="/admin/dashboard" onClick={() => setIsMobileMenuOpen(false)}>
                                <Button className="w-full justify-start mb-2">
                                    <LayoutDashboard className="w-4 h-4 mr-2" /> Admin Dashboard
                                </Button>
                             </Link>
                        )}
                        <Button onClick={handleLogout} variant="outline" className="w-full justify-start">
                            <LogOut className="w-4 h-4 mr-2" /> Sign Out
                        </Button>
                    </>
                ) : (
                    <>
                        <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                            <Button variant="outline" className="w-full">Log In</Button>
                        </Link>
                        <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                            <Button className="w-full">Register</Button>
                        </Link>
                        <Link to="/admin/login" onClick={() => setIsMobileMenuOpen(false)}>
                            <p className="text-center text-xs text-slate-400 mt-2">Admin Portal</p>
                        </Link>
                    </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-white text-lg font-bold mb-4">RentMaster</h3>
              <p className="text-sm leading-relaxed max-w-xs">
                Premium property and vehicle rentals for short-term and long-term stays. Experience luxury and comfort.
              </p>
            </div>
            <div>
              <h3 className="text-white text-lg font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/rentals/houses" className="hover:text-white transition-colors">Find a House</Link></li>
                <li><Link to="/rentals/cars" className="hover:text-white transition-colors">Find a Car</Link></li>
                <li><Link to="/admin/login" className="hover:text-white transition-colors">Staff Login</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white text-lg font-bold mb-4">Contact</h3>
              <ul className="space-y-2 text-sm">
                <li>Addis Ababa, Ethiopia</li>
                <li>+251 911 000 000</li>
                <li>info@rentmaster.com</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-slate-800 text-sm text-center">
            &copy; {new Date().getFullYear()} RentMaster. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
