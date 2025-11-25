
export interface House {
  id: string;
  title: string;
  location: string;
  price: number;
  imageUrl: string;
  status: 'available' | 'rented' | 'maintenance';
  bedrooms?: number;
  bathrooms?: number;
  size?: number; // sq ft
  description?: string;
  amenities?: string[];
  rating?: number;
  reviewCount?: number;
}

export interface Car {
  id: string;
  brand: string;
  model: string;
  price: number;
  imageUrl: string;
  status: 'available' | 'rented' | 'maintenance';
  year?: number;
  transmission?: 'Automatic' | 'Manual';
  fuelType?: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  seats?: number;
  description?: string;
  rating?: number;
  reviewCount?: number;
}

export interface Tenant {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'prospect';
}

export interface Booking {
  id: string;
  tenantId: string;
  tenantName: string;
  itemType: 'house' | 'car';
  itemId: string;
  itemName: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
}

export interface Payment {
  id: string;
  bookingId: string;
  tenantName: string;
  amount: number;
  date: string;
  status: 'paid' | 'pending';
  method: 'Credit Card' | 'Bank Transfer' | 'Cash';
}

export interface Review {
  id: string;
  bookingId: string;
  itemId: string;
  itemType: 'house' | 'car';
  reviewerName: string;
  rating: number; // 1-5
  comment: string;
  date: string;
}

export interface DashboardStats {
  totalHouses: number;
  totalCars: number;
  activeTenants: number;
  totalRevenue: number;
}
