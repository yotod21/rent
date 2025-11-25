
import React, { useState, useEffect } from 'react';
import { Plus, MapPin, DollarSign, Edit, Trash2, AlertTriangle, Image as ImageIcon, Check, Bed, Bath, Move } from 'lucide-react';
import { api } from '../services/mockApi';
import { House } from '../types';
import { Card, Badge, Button, Modal, Input, Select } from '../components/UI';

export const Houses: React.FC = () => {
  const [houses, setHouses] = useState<House[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Expanded form state
  const [formData, setFormData] = useState({ 
    title: '', 
    location: '', 
    price: '', 
    status: 'available',
    bedrooms: '',
    bathrooms: '',
    size: '',
    description: '',
    amenities: '' 
  });
  
  // Image upload state
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Delete confirmation state
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    fetchHouses();
  }, []);

  const fetchHouses = async () => {
    try {
      const data = await api.getHouses();
      setHouses(data);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (house: House) => {
    setEditingId(house.id);
    setFormData({
      title: house.title,
      location: house.location,
      price: house.price.toString(),
      status: house.status,
      bedrooms: house.bedrooms?.toString() || '',
      bathrooms: house.bathrooms?.toString() || '',
      size: house.size?.toString() || '',
      description: house.description || '',
      amenities: house.amenities?.join(', ') || ''
    });
    setImagePreview(house.imageUrl);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setIsLoading(true);
    try {
      await api.deleteHouse(deleteId);
      await fetchHouses();
    } finally {
      setIsLoading(false);
      setDeleteId(null);
    }
  };

  const openNewModal = () => {
    setEditingId(null);
    setFormData({ 
        title: '', 
        location: '', 
        price: '', 
        status: 'available',
        bedrooms: '',
        bathrooms: '',
        size: '',
        description: '',
        amenities: ''
    });
    setImagePreview(null);
    setIsModalOpen(true);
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
      const finalImageUrl = imagePreview || `https://placehold.co/800x600/e2e8f0/475569?text=${encodeURIComponent(formData.title || 'New House')}`;

      // Process amenities from comma-separated string to array
      const amenitiesList = formData.amenities
        .split(',')
        .map(item => item.trim())
        .filter(item => item.length > 0);

      const houseData = {
          title: formData.title,
          location: formData.location,
          price: Number(formData.price),
          status: formData.status as any,
          imageUrl: finalImageUrl,
          bedrooms: formData.bedrooms ? Number(formData.bedrooms) : undefined,
          bathrooms: formData.bathrooms ? Number(formData.bathrooms) : undefined,
          size: formData.size ? Number(formData.size) : undefined,
          description: formData.description,
          amenities: amenitiesList
      };

      if (editingId) {
        await api.updateHouse(editingId, houseData);
      } else {
        await api.addHouse(houseData);
      }
      await fetchHouses();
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
          <h1 className="text-2xl font-bold text-slate-900">Houses</h1>
          <p className="text-slate-500">Manage your property listings.</p>
        </div>
        <Button onClick={openNewModal}>
          <Plus className="w-4 h-4 mr-2" /> Add House
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {houses.map((house) => (
          <Card key={house.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <div className="relative h-48">
              <img src={house.imageUrl} alt={house.title} className="w-full h-full object-cover" />
              <div className="absolute top-4 right-4">
                <Badge status={house.status} className="shadow-sm border border-white/20 backdrop-blur-sm" />
              </div>
            </div>
            <div className="p-5">
              <h3 className="text-lg font-bold text-slate-900 mb-2 truncate">{house.title}</h3>
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                  <span className="truncate">{house.location}</span>
                </div>
                <div className="flex items-center">
                  <DollarSign className="w-4 h-4 mr-2 text-slate-400" />
                  ${house.price.toLocaleString()} / month
                </div>
                {/* Details Summary */}
                <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
                    {house.bedrooms && (
                        <span className="flex items-center"><Bed className="w-3 h-3 mr-1" /> {house.bedrooms} Beds</span>
                    )}
                    {house.bathrooms && (
                        <span className="flex items-center"><Bath className="w-3 h-3 mr-1" /> {house.bathrooms} Baths</span>
                    )}
                    {house.size && (
                        <span className="flex items-center"><Move className="w-3 h-3 mr-1" /> {house.size} sqft</span>
                    )}
                </div>
                {/* Amenities Preview */}
                {house.amenities && house.amenities.length > 0 && (
                    <div className="pt-2 flex flex-wrap gap-1">
                        {house.amenities.slice(0, 3).map((am, i) => (
                            <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px]">{am}</span>
                        ))}
                        {house.amenities.length > 3 && (
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-400 rounded text-[10px]">{`+${house.amenities.length - 3}`}</span>
                        )}
                    </div>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end space-x-2">
                <Button variant="outline" className="text-xs px-3 py-1" onClick={() => handleEdit(house)}>
                    <Edit className="w-3 h-3 mr-1" /> Edit
                </Button>
                <Button 
                    variant="danger" 
                    className="text-xs px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border-none"
                    onClick={() => handleDeleteClick(house.id)}
                >
                    <Trash2 className="w-3 h-3 mr-1" /> Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit House Details" : "Add New House"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Image Upload Field */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Property Image</label>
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
                            <p className="text-xs text-slate-500">PNG, JPG up to 10MB</p>
                        </>
                    )}
                </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <Input 
                label="Property Title" 
                placeholder="e.g. Luxury Villa" 
                required 
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
             />
             <Input 
                label="Price (Monthly)" 
                type="number" 
                placeholder="0.00" 
                required 
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
             />
          </div>

          <Input 
            label="Location" 
            placeholder="e.g. Addis Ababa, Bole" 
            required 
            value={formData.location}
            onChange={e => setFormData({...formData, location: e.target.value})}
          />

          <div className="grid grid-cols-3 gap-3">
             <Input 
                label="Bedrooms" 
                type="number" 
                placeholder="e.g. 3" 
                value={formData.bedrooms}
                onChange={e => setFormData({...formData, bedrooms: e.target.value})}
             />
             <Input 
                label="Bathrooms" 
                type="number" 
                placeholder="e.g. 2" 
                value={formData.bathrooms}
                onChange={e => setFormData({...formData, bathrooms: e.target.value})}
             />
             <Input 
                label="Size (sqft)" 
                type="number" 
                placeholder="e.g. 1500" 
                value={formData.size}
                onChange={e => setFormData({...formData, size: e.target.value})}
             />
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Features (Amenities)</label>
             <p className="text-xs text-slate-500 mb-2">Separate features with commas (e.g. Pool, Gym, WiFi)</p>
             <textarea
                className="block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                rows={2}
                placeholder="Pool, Gym, WiFi, Parking..."
                value={formData.amenities}
                onChange={e => setFormData({...formData, amenities: e.target.value})}
             />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
                className="block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                rows={3}
                placeholder="Describe the property highlights..."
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
            <Button type="submit" isLoading={isSaving}>{editingId ? 'Update' : 'Save'} House</Button>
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
            Are you sure you want to delete this house? This action cannot be undone and will remove the property from your listings.
          </p>
          <div className="pt-4 flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete} isLoading={isLoading}>Delete House</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
