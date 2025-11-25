import React, { useState, useEffect } from 'react';
import { Plus, Mail, Phone, Search, Edit, Home, Car } from 'lucide-react';
import { api } from '../services/mockApi';
import { Tenant, Booking } from '../types';
import { Card, Badge, Button, Modal, Input } from '../components/UI';

export const Tenants: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tenantsData, bookingsData] = await Promise.all([
          api.getTenants(),
          api.getBookings()
      ]);
      setTenants(tenantsData);
      setBookings(bookingsData);
    } finally {
      setIsLoading(false);
    }
  };

  const openNewModal = () => {
    setEditingId(null);
    setFormData({ fullName: '', email: '', phone: '' });
    setIsModalOpen(true);
  };

  const handleEdit = (tenant: Tenant) => {
    setEditingId(tenant.id);
    setFormData({
      fullName: tenant.fullName,
      email: tenant.email,
      phone: tenant.phone
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (editingId) {
        await api.updateTenant(editingId, {
          ...formData
        });
      } else {
        await api.addTenant({
          ...formData,
          status: 'active'
        });
      }
      await fetchData(); // Refresh data
      setIsModalOpen(false);
      setFormData({ fullName: '', email: '', phone: '' });
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const filteredTenants = tenants.filter(t => 
    (t.fullName || '').toLowerCase().includes((searchTerm || '').toLowerCase()) || 
    (t.email || '').toLowerCase().includes((searchTerm || '').toLowerCase())
  );

  const getActiveRental = (tenantId: string) => {
      // Find the most recent confirmed booking
      return bookings.find(b => b.tenantId === tenantId && (b.status === 'confirmed' || b.status === 'pending'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tenants</h1>
          <p className="text-slate-500">Manage your customers and tenants.</p>
        </div>
        <Button onClick={openNewModal}>
          <Plus className="w-4 h-4 mr-2" /> Add Tenant
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search tenants..." 
              className="pl-9 w-full rounded-md border-slate-300 sm:text-sm py-2 border focus:ring-indigo-500 focus:border-indigo-500"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Current Rental</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Contact Info</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredTenants.map((tenant) => {
                const activeRental = getActiveRental(tenant.id);
                return (
                  <tr key={tenant.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                            {tenant.fullName.charAt(0)}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900">{tenant.fullName}</div>
                          <div className="text-sm text-slate-500">ID: {tenant.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        {activeRental ? (
                            <div className="flex items-center">
                                <div className={`p-1.5 rounded-full mr-3 ${activeRental.itemType === 'house' ? 'bg-indigo-50 text-indigo-600' : 'bg-orange-50 text-orange-600'}`}>
                                    {activeRental.itemType === 'house' ? <Home size={16} /> : <Car size={16} />}
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{activeRental.itemName}</div>
                                    <div className="text-xs text-slate-500 capitalize">{activeRental.status}</div>
                                </div>
                            </div>
                        ) : (
                            <span className="text-xs text-slate-400 italic">No active rental</span>
                        )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-900 flex items-center gap-2">
                        <Mail className="w-3 h-3 text-slate-400" /> {tenant.email}
                      </div>
                      <div className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                        <Phone className="w-3 h-3 text-slate-400" /> {tenant.phone}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge status={tenant.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button 
                        className="text-indigo-600 hover:text-indigo-900 flex items-center ml-auto"
                        onClick={() => handleEdit(tenant)}
                      >
                        <Edit className="w-4 h-4 mr-1" /> Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Tenant" : "Add New Tenant"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="Full Name" 
            placeholder="e.g. John Doe" 
            required 
            value={formData.fullName}
            onChange={e => setFormData({...formData, fullName: e.target.value})}
          />
          <Input 
            label="Email" 
            type="email" 
            placeholder="john@example.com" 
            required 
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})}
          />
          <Input 
            label="Phone Number" 
            placeholder="+251 900 0000" 
            required 
            value={formData.phone}
            onChange={e => setFormData({...formData, phone: e.target.value})}
          />
          <div className="pt-4 flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSaving}>{editingId ? 'Update' : 'Save'} Tenant</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};