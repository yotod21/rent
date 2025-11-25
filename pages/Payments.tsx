
import React, { useState, useEffect } from 'react';
import { api } from '../services/mockApi';
import { Payment, Booking } from '../types';
import { Card, Badge, Button, Modal, Select, Input } from '../components/UI';
import { Download, Plus, DollarSign, User } from 'lucide-react';

export const Payments: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
      bookingId: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      method: 'Cash',
      status: 'paid'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [paymentsData, bookingsData] = await Promise.all([
          api.getPayments(),
          api.getBookings()
      ]);
      setPayments(paymentsData);
      setBookings(bookingsData);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordClick = (e: React.FormEvent) => {
    e.preventDefault();
    if(formData.bookingId && formData.amount && formData.date) {
        setShowConfirm(true);
    } else {
        alert("Please fill in all required fields.");
    }
  };

  const confirmPayment = async () => {
    setIsSaving(true);
    try {
        const booking = bookings.find(b => b.id === formData.bookingId);
        
        await api.addPayment({
            bookingId: formData.bookingId,
            tenantName: booking?.tenantName || 'Unknown',
            amount: Number(formData.amount),
            date: formData.date,
            method: formData.method as any,
            status: formData.status as any
        });

        const updatedPayments = await api.getPayments();
        setPayments(updatedPayments);
        
        setShowConfirm(false);
        setIsModalOpen(false);
        setFormData({
            bookingId: '',
            amount: '',
            date: new Date().toISOString().split('T')[0],
            method: 'Cash',
            status: 'paid'
        });
    } catch (e) {
        console.error(e);
    } finally {
        setIsSaving(false);
    }
  };

  const getPaymentSummary = () => {
      const booking = bookings.find(b => b.id === formData.bookingId);
      return {
          tenant: booking?.tenantName || 'Unknown',
          item: booking?.itemName || 'Unknown Item',
          amount: formData.amount,
          date: formData.date,
          method: formData.method
      };
  };

  const handleExportCSV = () => {
      if (payments.length === 0) {
          alert("No data to export");
          return;
      }

      const headers = ['Transaction ID', 'Tenant', 'Amount', 'Date', 'Method', 'Status'];
      const rows = payments.map(p => [
          p.id, 
          `"${p.tenantName}"`, 
          p.amount, 
          p.date, 
          p.method, 
          p.status
      ]);

      const csvContent = "data:text/csv;charset=utf-8," 
          + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `payments_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
          <p className="text-slate-500">Financial records and transaction history.</p>
        </div>
        <div className="flex gap-2">
            <Button onClick={() => { setIsModalOpen(true); setShowConfirm(false); }}>
                <Plus className="w-4 h-4 mr-2" /> Record Payment
            </Button>
            <Button variant="outline" onClick={handleExportCSV}>
                <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Transaction ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Tenant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Method</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-xs font-mono text-slate-500">
                    {payment.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                    {payment.tenantName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-600">
                    +${payment.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {payment.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {payment.method}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge status={payment.status} />
                  </td>
                </tr>
              ))}
              {payments.length === 0 && !loading && (
                 <tr>
                   <td colSpan={6} className="px-6 py-8 text-center text-slate-500">No payment history found</td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Payment Form Modal */}
      <Modal 
        isOpen={isModalOpen && !showConfirm} 
        onClose={() => setIsModalOpen(false)} 
        title="Record New Payment"
      >
        <form onSubmit={handleRecordClick} className="space-y-4">
            <Select 
                label="Booking Reference" 
                required
                options={[
                    { value: '', label: 'Select Booking' },
                    ...bookings.map(b => ({ value: b.id, label: `${b.tenantName} - ${b.itemName}` }))
                ]}
                value={formData.bookingId}
                onChange={e => setFormData({...formData, bookingId: e.target.value})}
            />
            
            <Input 
                label="Amount" 
                type="number"
                required
                placeholder="0.00"
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: e.target.value})}
            />

            <div className="grid grid-cols-2 gap-4">
                <Input 
                    label="Date" 
                    type="date"
                    required
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                />
                <Select 
                    label="Payment Method" 
                    options={[
                        { value: 'Cash', label: 'Cash' },
                        { value: 'Bank Transfer', label: 'Bank Transfer' },
                        { value: 'Credit Card', label: 'Credit Card' }
                    ]}
                    value={formData.method}
                    onChange={e => setFormData({...formData, method: e.target.value})}
                />
            </div>

            <Select 
                label="Status" 
                options={[
                    { value: 'paid', label: 'Paid' },
                    { value: 'pending', label: 'Pending' }
                ]}
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value})}
            />

            <div className="pt-4 flex justify-end space-x-3">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit">Proceed</Button>
            </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <Modal isOpen={showConfirm} onClose={() => setShowConfirm(false)} title="Verify Payment">
        <div className="space-y-5">
            <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
                <div className="text-center mb-4">
                    <div className="text-slate-500 text-sm uppercase tracking-wider font-semibold">Total Amount</div>
                    <div className="text-4xl font-bold text-emerald-600 my-1">${Number(formData.amount).toLocaleString()}</div>
                    <Badge status={formData.status} className="mt-1" />
                </div>
                
                <div className="space-y-3 pt-3 border-t border-slate-200">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500 flex items-center"><User className="w-4 h-4 mr-2" /> Tenant</span>
                        <span className="font-medium text-slate-900">{getPaymentSummary().tenant}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500 flex items-center"><DollarSign className="w-4 h-4 mr-2" /> Method</span>
                        <span className="font-medium text-slate-900">{getPaymentSummary().method}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Date</span>
                        <span className="font-medium text-slate-900">{getPaymentSummary().date}</span>
                    </div>
                     <div className="flex justify-between text-sm">
                        <span className="text-slate-500">For</span>
                        <span className="font-medium text-slate-900 max-w-[150px] truncate">{getPaymentSummary().item}</span>
                    </div>
                </div>
            </div>

            <div className="pt-2 flex justify-end space-x-3">
                <Button variant="secondary" onClick={() => setShowConfirm(false)}>Edit</Button>
                <Button onClick={confirmPayment} isLoading={isSaving}>Confirm Payment</Button>
            </div>
        </div>
      </Modal>
    </div>
  );
};
