import React, { useState, useEffect } from 'react';
import { api } from '../services/mockApi';
import { Booking, House, Car, Tenant } from '../types';
import { Card, Badge, Button, Modal, Select, Input } from '../components/UI';
import { Plus, CheckCircle, Calendar, Check, X } from 'lucide-react';

export const Bookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  // Data for form
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [houses, setHouses] = useState<House[]>([]);
  const [cars, setCars] = useState<Car[]>([]);

  const [formData, setFormData] = useState({
    tenantId: '',
    itemType: 'house',
    itemId: '',
    startDate: '',
    endDate: '',
    status: 'confirmed'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bookingsData, tenantsData, housesData, carsData] = await Promise.all([
        api.getBookings(),
        api.getTenants(),
        api.getHouses(),
        api.getCars()
      ]);
      setBookings(bookingsData);
      setTenants(tenantsData);
      setHouses(housesData);
      setCars(carsData);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBookingClick = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate form or just switch to confirmation view
    if(formData.tenantId && formData.itemId && formData.startDate && formData.endDate) {
        setShowConfirm(true);
    } else {
        alert("Please fill in all fields.");
    }
  };

  const confirmBooking = async () => {
    setIsSaving(true);
    try {
      const summary = getBookingSummary();
      if (!summary) return;

      await api.addBooking({
        tenantId: formData.tenantId,
        tenantName: summary.tenantName,
        itemType: formData.itemType as 'house' | 'car',
        itemId: formData.itemId,
        itemName: summary.itemName,
        startDate: formData.startDate,
        endDate: formData.endDate,
        totalPrice: summary.estimatedPrice,
        status: formData.status as any
      });

      const updatedBookings = await api.getBookings();
      setBookings(updatedBookings);
      
      // Reset and close
      setShowConfirm(false);
      setIsModalOpen(false);
      setFormData({
        tenantId: '',
        itemType: 'house',
        itemId: '',
        startDate: '',
        endDate: '',
        status: 'confirmed'
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: 'confirmed' | 'cancelled') => {
    setProcessingId(id);
    try {
        await api.updateBooking(id, { status: newStatus });
        const updatedBookings = await api.getBookings();
        setBookings(updatedBookings);
    } catch (e) {
        console.error(e);
    } finally {
        setProcessingId(null);
    }
  };

  const getItemOptions = () => {
    if (formData.itemType === 'house') {
      return houses.map(h => ({ value: h.id, label: `${h.title} ($${h.price}/mo)` }));
    }
    return cars.map(c => ({ value: c.id, label: `${c.brand} ${c.model} ($${c.price}/day)` }));
  };

  const getBookingSummary = () => {
    const tenant = tenants.find(t => t.id === formData.tenantId);
    let itemName = '';
    let price = 0;

    if (formData.itemType === 'house') {
      const house = houses.find(h => h.id === formData.itemId);
      itemName = house?.title || 'Unknown House';
      price = house?.price || 0;
    } else {
      const car = cars.find(c => c.id === formData.itemId);
      itemName = car ? `${car.brand} ${car.model}` : 'Unknown Car';
      price = car?.price || 0;
    }
    
    return {
        tenantName: tenant?.fullName || 'Unknown',
        itemName,
        estimatedPrice: price // Simply using base price for demo
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
          <p className="text-slate-500">Track current and past reservations.</p>
        </div>
        <Button onClick={() => { setIsModalOpen(true); setShowConfirm(false); }}>
            <Plus className="w-4 h-4 mr-2" /> New Booking
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Tenant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Dates</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {bookings.map((booking) => (
                <tr key={booking.id} className={booking.status === 'pending' ? 'bg-amber-50' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-900">{booking.tenantName}</div>
                    <div className="text-xs text-slate-500">ID: {booking.tenantId}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900">{booking.itemName}</div>
                    <Badge 
                        status={booking.itemType} 
                        type={booking.itemType === 'house' ? 'info' : 'warning'} 
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900">
                       {booking.startDate} <span className="text-slate-400">to</span>
                    </div>
                    <div className="text-sm text-slate-900">{booking.endDate}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                    ${booking.totalPrice.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge status={booking.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    {booking.status === 'pending' ? (
                        <div className="flex justify-end space-x-2">
                            <Button 
                                onClick={() => handleStatusChange(booking.id, 'confirmed')}
                                disabled={!!processingId}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3 py-1 h-8"
                            >
                                {processingId === booking.id ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                      <Check size={14} className="mr-1" /> Approve
                                    </>
                                )}
                            </Button>
                            <Button 
                                variant="danger"
                                onClick={() => handleStatusChange(booking.id, 'cancelled')}
                                disabled={!!processingId}
                                className="text-xs px-3 py-1 h-8"
                            >
                                <X size={14} className="mr-1" /> Reject
                            </Button>
                        </div>
                    ) : (
                        <span className="text-xs text-slate-400">Completed</span>
                    )}
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && !loading && (
                 <tr>
                   <td colSpan={6} className="px-6 py-8 text-center text-slate-500">No bookings found</td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Main Booking Form Modal */}
      <Modal 
        isOpen={isModalOpen && !showConfirm} 
        onClose={() => setIsModalOpen(false)} 
        title="Create New Booking"
      >
        <form onSubmit={handleCreateBookingClick} className="space-y-4">
            <Select 
                label="Tenant" 
                required
                options={[
                    { value: '', label: 'Select Tenant' },
                    ...tenants.map(t => ({ value: t.id, label: t.fullName }))
                ]}
                value={formData.tenantId}
                onChange={e => setFormData({...formData, tenantId: e.target.value})}
            />
            
            <div className="grid grid-cols-2 gap-4">
                <Select 
                    label="Booking Type" 
                    options={[
                        { value: 'house', label: 'House' },
                        { value: 'car', label: 'Car' }
                    ]}
                    value={formData.itemType}
                    onChange={e => setFormData({...formData, itemType: e.target.value, itemId: ''})}
                />
                <Select 
                    label="Item" 
                    required
                    options={[
                        { value: '', label: 'Select Item' },
                        ...getItemOptions()
                    ]}
                    value={formData.itemId}
                    onChange={e => setFormData({...formData, itemId: e.target.value})}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Input 
                    label="Start Date" 
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={e => setFormData({...formData, startDate: e.target.value})}
                />
                <Input 
                    label="End Date" 
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={e => setFormData({...formData, endDate: e.target.value})}
                />
            </div>

            <Select 
                label="Status" 
                options={[
                    { value: 'confirmed', label: 'Confirmed' },
                    { value: 'pending', label: 'Pending' }
                ]}
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value})}
            />

            <div className="pt-4 flex justify-end space-x-3">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit">Review Booking</Button>
            </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <Modal isOpen={showConfirm} onClose={() => setShowConfirm(false)} title="Confirm Booking Details">
        <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-lg space-y-3">
                <div className="flex items-center text-slate-700">
                    <CheckCircle className="w-5 h-5 mr-3 text-indigo-600" />
                    <span className="font-semibold w-24">Tenant:</span>
                    <span>{getBookingSummary()?.tenantName}</span>
                </div>
                <div className="flex items-center text-slate-700">
                    <CheckCircle className="w-5 h-5 mr-3 text-indigo-600" />
                    <span className="font-semibold w-24">Item:</span>
                    <span>{getBookingSummary()?.itemName}</span>
                </div>
                <div className="flex items-center text-slate-700">
                    <Calendar className="w-5 h-5 mr-3 text-indigo-600" />
                    <span className="font-semibold w-24">Dates:</span>
                    <span className="text-sm">{formData.startDate} to {formData.endDate}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 mt-2 flex items-center justify-between">
                    <span className="font-bold text-slate-900">Estimated Total:</span>
                    <span className="font-bold text-xl text-indigo-600">${getBookingSummary()?.estimatedPrice.toLocaleString()}</span>
                </div>
            </div>
            
            <p className="text-sm text-slate-500 text-center">
                Please review the details above. This will create a new booking record.
            </p>

            <div className="pt-4 flex justify-end space-x-3">
                <Button variant="secondary" onClick={() => setShowConfirm(false)}>Back to Edit</Button>
                <Button onClick={confirmBooking} isLoading={isSaving}>Confirm & Create</Button>
            </div>
        </div>
      </Modal>
    </div>
  );
};