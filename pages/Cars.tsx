import React, { useState, useEffect } from 'react';
import { Plus, Zap, DollarSign, Edit, Trash2, AlertTriangle, Image as ImageIcon, Settings, Fuel, Users, CheckCircle, Wrench } from 'lucide-react';
import { api } from '../services/mockApi';
import { Car } from '../types';
import { Card, Badge, Button, Modal, Input, Select } from '../components/UI';

export const Cars: React.FC = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({ 
    brand: '', 
    model: '', 
    price: '', 
    status: 'available',
    year: new Date().getFullYear().toString(),
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: '4',
    description: ''
  });

  // Image upload state
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Delete confirmation state
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const data = await api.getCars();
      setCars(data);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (car: Car) => {
    setEditingId(car.id);
    setFormData({
      brand: car.brand,
      model: car.model,
      price: car.price.toString(),
      status: car.status,
      year: car.year?.toString() || new Date().getFullYear().toString(),
      transmission: car.transmission || 'Automatic',
      fuelType: car.fuelType || 'Petrol',
      seats: car.seats?.toString() || '4',
      description: car.description || ''
    });
    setImagePreview(car.imageUrl);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setIsLoading(true);
    try {
      await api.deleteCar(deleteId);
      await fetchCars();
    } finally {
      setIsLoading(false);
      setDeleteId(null);
    }
  };

  const openNewModal = () => {
    setEditingId(null);
    setFormData({ 
        brand: '', 
        model: '', 
        price: '', 
        status: 'available',
        year: new Date().getFullYear().toString(),
        transmission: 'Automatic',
        fuelType: 'Petrol',
        seats: '4',
        description: ''
    });
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const handleQuickStatusChange = async (id: string, newStatus: 'available' | 'rented' | 'maintenance') => {
    setProcessingId(id);
    try {
        await api.updateCar(id, { status: newStatus });
        await fetchCars();
    } catch (e) {
        console.error("Status update failed", e);
    } finally {
        setProcessingId(null);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      // Use uploaded image or fallback to placeholder
      const finalImageUrl = imagePreview || `https://placehold.co/800x600/e2e8f0/475569?text=${encodeURIComponent(formData.model || 'New Car')}`;

      const carData = {
          brand: formData.brand,
          model: formData.model,
          price: Number(formData.price),
          status: formData.status as any,
          imageUrl: finalImageUrl,
          year: Number(formData.year),
          transmission: formData.transmission as any,
          fuelType: formData.fuelType as any,
          seats: Number(formData.seats),
          description: formData.description
      };

      if (editingId) {
        await api.updateCar(editingId, carData);
      } else {
        await api.addCar(carData);
      }
      await fetchCars();
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cars</h1>
          <p className="text-slate-500">Manage your vehicle fleet.</p>
        </div>
        <Button onClick={openNewModal}>
          <Plus className="w-4 h-4 mr-2" /> Add Car
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {cars.map((car) => (
          <Card key={car.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <div className="relative h-48">
              <img src={car.imageUrl} alt={`${car.brand} ${car.model}`} className="w-full h-full object-cover" />
              <div className="absolute top-4 right-4">
                <Badge status={car.status} className="shadow-sm border border-white/20 backdrop-blur-sm" />
              </div>
            </div>
            <div className="p-5">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-slate-900">{car.brand} {car.model}</h3>
              </div>
              
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <Zap className="w-4 h-4 mr-2 text-slate-400" />
                        {car.transmission || 'Automatic'}
                    </div>
                     <div className="flex items-center">
                        <Fuel className="w-4 h-4 mr-2 text-slate-400" />
                        {car.fuelType || 'Petrol'}
                    </div>
                </div>
                <div className="flex items-center">
                  <DollarSign className="w-4 h-4 mr-2 text-slate-400" />
                  ${car.price.toLocaleString()} / day
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end items-center gap-2">
                {/* Quick Actions */}
                {car.status === 'rented' && (
                    <Button 
                        variant="secondary"
                        className="text-xs px-3 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 border-emerald-200 mr-auto"
                        onClick={() => handleQuickStatusChange(car.id, 'available')}
                        isLoading={processingId === car.id}
                        disabled={!!processingId}
                        title="Mark as Returned"
                    >
                       <CheckCircle className="w-3 h-3 mr-1" /> Return
                    </Button>
                )}
                
                {car.status === 'maintenance' && (
                    <Button 
                        variant="secondary"
                        className="text-xs px-3 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 border-emerald-200 mr-auto"
                        onClick={() => handleQuickStatusChange(car.id, 'available')}
                        isLoading={processingId === car.id}
                        disabled={!!processingId}
                        title="Finish Maintenance"
                    >
                       <CheckCircle className="w-3 h-3 mr-1" /> Active
                    </Button>
                )}

                {car.status === 'available' && (
                     <Button 
                        variant="secondary"
                        className="text-xs px-3 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200 mr-auto"
                        onClick={() => handleQuickStatusChange(car.id, 'maintenance')}
                        isLoading={processingId === car.id}
                        disabled={!!processingId}
                        title="Send to Maintenance"
                    >
                       <Wrench className="w-3 h-3 mr-1" /> Maint.
                    </Button>
                )}

                <Button variant="outline" className="text-xs px-3 py-1" onClick={() => handleEdit(car)} disabled={!!processingId}>
                    <Edit className="w-3 h-3 mr-1" /> Edit
                </Button>
                <Button 
                    variant="danger" 
                    className="text-xs px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border-none"
                    onClick={() => handleDeleteClick(car.id)}
                    disabled={!!processingId}
                >
                    <Trash2 className="w-3 h-3 mr-1" /> Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Car Details" : "Add New Vehicle"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Image Upload Field */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Vehicle Image</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-md hover:bg-slate-50 transition-colors cursor-pointer relative group">
                <input 
                    type="file" 
                    accept="image/*" 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    onChange={handleImageChange}
                />
                <div className="space-y-1 text-center">
                    {imagePreview ? (
                        <div className="relative">
                            <img src={imagePreview} alt="Preview" className="mx-auto h-40 w-full object-cover rounded-md" />
                            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
                                <p className="text-white font-medium flex items-center">
                                    <Edit className="w-4 h-4 mr-2" /> Change Image
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="mx-auto h-12 w-12 text-slate-400 flex items-center justify-center rounded-full bg-slate-100 mb-3">
                                <ImageIcon className="h-6 w-6" />
                            </div>
                            <div className="flex text-sm text-slate-600 justify-center">
                                <span className="font-medium text-indigo-600 hover:text-indigo-500">Upload a photo</span>
                                <p className="pl-1">or drag and drop</p>
                            </div>
                            <p className="text-xs text-slate-500">PNG, JPG up to 5MB</p>
                        </>
                    )}
                </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Brand" 
              placeholder="e.g. Tesla" 
              required 
              value={formData.brand}
              onChange={e => setFormData({...formData, brand: e.target.value})}
            />
            <Input 
              label="Model" 
              placeholder="e.g. Model 3" 
              required 
              value={formData.model}
              onChange={e => setFormData({...formData, model: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <Input 
              label="Year" 
              type="number"
              placeholder="e.g. 2023" 
              value={formData.year}
              onChange={e => setFormData({...formData, year: e.target.value})}
            />
            <Input 
                label="Daily Rate ($)" 
                type="number" 
                placeholder="0.00" 
                required 
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
             <Select 
                label="Transmission" 
                options={[
                    { value: 'Automatic', label: 'Automatic' },
                    { value: 'Manual', label: 'Manual' }
                ]}
                value={formData.transmission}
                onChange={e => setFormData({...formData, transmission: e.target.value})}
             />
             <Select 
                label="Fuel Type" 
                options={[
                    { value: 'Petrol', label: 'Petrol' },
                    { value: 'Diesel', label: 'Diesel' },
                    { value: 'Electric', label: 'Electric' },
                    { value: 'Hybrid', label: 'Hybrid' }
                ]}
                value={formData.fuelType}
                onChange={e => setFormData({...formData, fuelType: e.target.value})}
             />
             <Input 
                label="Seats" 
                type="number"
                value={formData.seats}
                onChange={e => setFormData({...formData, seats: e.target.value})}
             />
          </div>

           <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
                className="block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                rows={3}
                placeholder="Vehicle features and details..."
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <Select 
            label="Status" 
            options={[
              { value: 'available', label: 'Available' },
              { value: 'rented', label: 'Rented' },
              { value: 'maintenance', label: 'Maintenance' }
            ]}
            value={formData.status}
            onChange={e => setFormData({...formData, status: e.target.value})}
          />

          <div className="pt-4 flex justify-end space-x-3">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSaving}>{editingId ? 'Update' : 'Save'} Car</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Deletion">
        <div className="space-y-4 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start text-red-600 mb-2">
            <AlertTriangle className="w-6 h-6 mr-2" />
            <span className="font-bold">Warning</span>
          </div>
          <p className="text-slate-600">
            Are you sure you want to delete this car? This will permanently remove the vehicle from your fleet.
          </p>
          <div className="pt-4 flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete} isLoading={isLoading}>Delete Car</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};