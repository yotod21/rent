import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Card } from '../components/UI';
import { User, ArrowLeft, Lock } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export const CustomerLogin: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Redirect to where they came from or home
  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // SMART LOGIN LOGIC
      // Check if the user entered 'admin' to redirect to admin dashboard
      if (identifier.toLowerCase() === 'admin') {
        await login('admin', { username: identifier, password });
        navigate('/admin/dashboard', { replace: true });
      } else {
        // Otherwise treat as customer
        await login('customer', { email: identifier, password });
        navigate(from === '/admin/login' ? '/' : from, { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="absolute top-8 left-8">
        <Link to="/" className="flex items-center text-slate-500 hover:text-slate-800 transition-colors">
            <ArrowLeft className="w-5 h-5 mr-2" /> Back to Home
        </Link>
      </div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
           <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-600 text-white mb-4">
             <User size={20} />
           </div>
           <h1 className="text-2xl font-bold text-slate-900">Welcome Back</h1>
           <p className="text-slate-500">Sign in to book your next stay or ride</p>
        </div>
        
        <Card className="p-8 shadow-lg border-slate-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input 
              label="Email or Username" 
              value={identifier} 
              onChange={e => setIdentifier(e.target.value)} 
              required
              placeholder="you@example.com"
            />
            <Input 
              label="Password" 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required
              placeholder="••••••"
            />
            
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500" isLoading={isLoading}>
              Sign In
            </Button>

            <div className="text-center text-sm text-slate-600 mt-4">
               Don't have an account? <Link to="/register" className="text-emerald-600 hover:underline font-medium">Sign up</Link>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
                 <div className="text-center text-xs text-slate-400 mb-2">Demo Credentials</div>
                 <div className="flex justify-between text-xs text-slate-500 px-4">
                    <span>Admin: <span className="font-mono">admin / 1234</span></span>
                    <span>User: <span className="font-mono">demo@customer.com / 1234</span></span>
                 </div>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};