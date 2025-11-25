import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/mockApi';
import { Button, Input, Card } from '../components/UI';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const CustomerRegister: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
        setError("Passwords don't match");
        return;
    }

    setIsLoading(true);

    try {
      await api.registerCustomer(formData);
      // Auto login after register
      await login('customer', { email: formData.email, password: formData.password });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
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
             <UserPlus size={20} />
           </div>
           <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
           <p className="text-slate-500">Join RentMaster today</p>
        </div>
        
        <Card className="p-8 shadow-lg border-slate-100">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input 
              label="Full Name" 
              value={formData.fullName} 
              onChange={e => setFormData({...formData, fullName: e.target.value})} 
              required
            />
            <Input 
              label="Email Address" 
              type="email"
              value={formData.email} 
              onChange={e => setFormData({...formData, email: e.target.value})} 
              required
            />
            <Input 
              label="Phone Number" 
              type="tel"
              value={formData.phone} 
              onChange={e => setFormData({...formData, phone: e.target.value})} 
              required
            />
            <Input 
              label="Password" 
              type="password" 
              value={formData.password} 
              onChange={e => setFormData({...formData, password: e.target.value})} 
              required
            />
            <Input 
              label="Confirm Password" 
              type="password" 
              value={formData.confirmPassword} 
              onChange={e => setFormData({...formData, confirmPassword: e.target.value})} 
              required
            />
            
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 mt-2" isLoading={isLoading}>
              Create Account
            </Button>

            <div className="text-center text-sm text-slate-600 mt-4">
               Already have an account? <Link to="/login" className="text-emerald-600 hover:underline font-medium">Sign In</Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};