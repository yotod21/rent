import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Card } from '../components/UI';
import { Lock, ArrowLeft, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('admin'); // prefilled for demo
  const [password, setPassword] = useState('1234'); // prefilled for demo
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // SMART LOGIN LOGIC
      // If user enters 'admin', try admin login
      if (identifier.toLowerCase() === 'admin') {
        await login('admin', { username: identifier, password });
        navigate('/admin/dashboard', { replace: true });
      } else {
        // Otherwise, assume it's a customer trying to log in
        await login('customer', { email: identifier, password });
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError('Invalid username or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="absolute top-8 left-8">
        <Link to="/" className="flex items-center text-slate-500 hover:text-slate-800 transition-colors">
            <ArrowLeft className="w-5 h-5 mr-2" /> Back to Home
        </Link>
      </div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
           <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-600 text-white mb-4">
             <Lock size={20} />
           </div>
           <h1 className="text-2xl font-bold text-slate-900">Admin Portal</h1>
           <p className="text-slate-500">Sign in to manage rentals</p>
        </div>
        
        <Card className="p-8 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input 
              label="Username or Email" 
              value={identifier} 
              onChange={e => setIdentifier(e.target.value)} 
              required
            />
            <Input 
              label="Password" 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required
            />
            
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Sign In
            </Button>

            <div className="text-center text-xs text-slate-400 mt-4">
               Demo: 'admin' (Admin) or 'demo@customer.com' (Customer)
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
                <Link to="/login" className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center justify-center">
                    <User className="w-4 h-4 mr-1" /> Not an admin? Go to Customer Login
                </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};